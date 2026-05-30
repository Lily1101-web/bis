const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const morgan = require('morgan');
const { API } = require('./database');

/* ═══════════════════════════════════════════════════════════════
   基础配置
   ═══════════════════════════════════════════════════════════════ */

const PORT = 8080;
const HOST = '127.0.0.1';
const JWT_SECRET = process.env.JWT_SECRET || require('crypto').randomBytes(48).toString('hex');
const JWT_EXPIRES_IN = '7d';
const AI_API_KEY = process.env.AI_API_KEY || 'sk-d7ee9bcac57840b49f8319f2c08046f0';
const AI_API_ENDPOINT = 'https://api.deepseek.com';
const AI_API_MODEL = 'deepseek-chat';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.db': 'application/octet-stream',
};

/* ═══════════════════════════════════════════════════════════════
   工具函数
   ═══════════════════════════════════════════════════════════════ */

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function jsonResponse(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': CORS_ORIGIN || ('http://' + HOST + ':' + PORT),
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
  });
  res.end(JSON.stringify(data));
}

/* ═══════════════════════════════════════════════════════════════
   JWT 鉴权中间件
   ═══════════════════════════════════════════════════════════════ */

function signToken(payload) {
  return jwt.sign(
    { userId: payload.userId, qq: payload.qq, nickname: payload.nickname },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function requireAuth(req) {
  const authHeader = req.headers['authorization'] || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded && decoded.userId) return decoded;
  } catch (e) {}
  return null;
}

/* ═══════════════════════════════════════════════════════════════
   请求日志中间件（morgan 自定义格式）
   ═══════════════════════════════════════════════════════════════ */

morgan.token('method-color', (req) => req.method);
const logger = morgan(function (tokens, req, res) {
  const method = tokens.method(req, res);
  const url = tokens.url(req, res);
  const status = tokens.status(req, res);
  const rt = tokens['response-time'](req, res);
  return '[' + method + '] ' + url + ' - ' + status + ' ' + (status < 400 ? 'OK' : 'ERR') + ' - ' + Math.round(rt) + 'ms';
}, { stream: { write: (msg) => process.stdout.write(msg) } });

function wrapMorgan(req, res) {
  return new Promise((resolve) => {
    logger(req, res, (err) => { resolve(); });
  });
}

/* ═══════════════════════════════════════════════════════════════
   API 路由处理
   ═══════════════════════════════════════════════════════════════ */

async function handleAPI(req, res, pathname) {

  /* ────── CORS 预检 ────── */
  if (req.method === 'OPTIONS') {
    jsonResponse(res, 200, {});
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     认证模块 /api/auth
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/auth/register' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = API.register(body.qq, body.nickname, body.password);
    if (result.ok) {
      const token = signToken(result.user);
      jsonResponse(res, 200, { ok: true, user: result.user, token });
    } else {
      jsonResponse(res, 400, result);
    }
    return true;
  }

  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = API.login(body.qq, body.password);
    if (result.ok) {
      const token = signToken(result.user);
      jsonResponse(res, 200, { ok: true, user: result.user, token });
    } else {
      jsonResponse(res, 401, result);
    }
    return true;
  }

  /* ────── 鉴权校验（以下路由均需登录） ────── */
  const user = requireAuth(req);
  if (!user) {
    jsonResponse(res, 401, { ok: false, msg: '未登录' });
    return true;
  }
  const uid = user.userId;

  /* ════════════════════════════════════════════════════════════
     心情日记模块 /api/mood
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/mood' && req.method === 'GET') {
    const entries = API.getMoodEntries(uid);
    jsonResponse(res, 200, { ok: true, data: entries });
    return true;
  }
  if (pathname === '/api/mood' && req.method === 'POST') {
    const body = await parseBody(req);
    const id = API.saveMoodEntry(uid, body);
    jsonResponse(res, 200, { ok: true, id });
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     心理测验模块 /api/quiz
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/quiz/results' && req.method === 'GET') {
    const limit = parseInt(new URL(req.url, 'http://localhost').searchParams.get('limit') || '10', 10);
    const results = API.getQuizResults(uid, limit);
    jsonResponse(res, 200, { ok: true, data: results });
    return true;
  }
  if (pathname === '/api/quiz/results' && req.method === 'POST') {
    const body = await parseBody(req);
    const id = API.saveQuizResult(uid, body);
    jsonResponse(res, 200, { ok: true, id });
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     树洞模块 /api/treehole
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/treehole' && req.method === 'GET') {
    const msgs = API.getTreeholeMessages(uid);
    jsonResponse(res, 200, { ok: true, data: msgs });
    return true;
  }
  if (pathname === '/api/treehole' && req.method === 'POST') {
    const body = await parseBody(req);
    const id = API.saveTreeholeMessage(uid, body.content, body.aiReply);
    jsonResponse(res, 200, { ok: true, id });
    return true;
  }

  /* ────── 树洞互动点赞 ────── */
  if (pathname === '/api/treehole/react' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = API.addReaction(uid, body.messageId, body.type);
    jsonResponse(res, result.ok ? 200 : 400, result);
    return true;
  }
  if (pathname === '/api/treehole/reactions' && req.method === 'GET') {
    const reactions = API.getReactions(uid);
    jsonResponse(res, 200, { ok: true, data: reactions });
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     漂流瓶模块 /api/bottle
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/bottle' && req.method === 'GET') {
    const records = API.getBottleRecords(uid);
    jsonResponse(res, 200, { ok: true, data: records });
    return true;
  }
  if (pathname === '/api/bottle' && req.method === 'POST') {
    const body = await parseBody(req);
    const id = API.saveBottleRecord(uid, body.content, body.reply);
    jsonResponse(res, 200, { ok: true, id });
    return true;
  }
  if (pathname === '/api/bottle/pick' && req.method === 'GET') {
    const letter = API.pickBottle(uid);
    if (letter) {
      jsonResponse(res, 200, { ok: true, data: letter });
    } else {
      jsonResponse(res, 200, { ok: true, data: null });
    }
    return true;
  }
  if (pathname === '/api/bottle/reply' && req.method === 'POST') {
    const body = await parseBody(req);
    if (!body.bottleId || !body.reply) {
      jsonResponse(res, 400, { ok: false, msg: '参数不完整' });
      return true;
    }
    const result = API.replyBottle(uid, body.bottleId, body.reply);
    if (result) {
      jsonResponse(res, 200, { ok: true });
    } else {
      jsonResponse(res, 404, { ok: false, msg: '瓶子已漂走' });
    }
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     日记模块 /api/diary
     ════════════════════════════════════════════════════════════ */

  if (pathname.startsWith('/api/diary/') && req.method === 'GET') {
    const dateKey = pathname.slice('/api/diary/'.length);
    const entry = API.getDiaryEntry(uid, dateKey);
    jsonResponse(res, 200, { ok: true, data: entry });
    return true;
  }
  if (pathname === '/api/diary' && req.method === 'POST') {
    const body = await parseBody(req);
    const id = API.saveDiaryEntry(uid, body.dateKey, body.emotion, body.content);
    jsonResponse(res, 200, { ok: true, id });
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     文章笔记模块 /api/notes
     ════════════════════════════════════════════════════════════ */

  if (pathname.startsWith('/api/notes/') && req.method === 'GET') {
    const articleId = parseInt(pathname.slice('/api/notes/'.length), 10);
    const note = API.getNote(uid, articleId);
    jsonResponse(res, 200, { ok: true, data: note });
    return true;
  }
  if (pathname === '/api/notes' && req.method === 'POST') {
    const body = await parseBody(req);
    const id = API.saveNote(uid, body.articleId, body.content);
    jsonResponse(res, 200, { ok: true, id });
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     统计模块 /api/stats
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/stats' && req.method === 'GET') {
    const stats = API.getStats(uid);
    jsonResponse(res, 200, { ok: true, data: stats });
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     数据迁移模块 /api/migrate
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/migrate' && req.method === 'POST') {
    const body = await parseBody(req);
    API.migrateFromLocalStorage(uid, body);
    jsonResponse(res, 200, { ok: true });
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     AI 代理模块 /api/ai/chat（密钥安全存储在服务端）
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/ai/chat' && req.method === 'POST') {
    const body = await parseBody(req);
    if (!body.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      jsonResponse(res, 400, { ok: false, msg: 'messages 参数无效' });
      return true;
    }
    if (body.messages.length > 20) {
      jsonResponse(res, 400, { ok: false, msg: '消息数量超出限制' });
      return true;
    }
    try {
      const aiBody = JSON.stringify({
        model: body.model || AI_API_MODEL,
        messages: body.messages
      });
      const aiRes = await new Promise((resolve, reject) => {
        const aiUrl = new URL(AI_API_ENDPOINT + '/chat/completions');
        const isHttps = aiUrl.protocol === 'https:';
        const transport = isHttps ? https : http;
        const aiReq = transport.request({
          hostname: aiUrl.hostname,
          port: aiUrl.port || 443,
          path: aiUrl.pathname,
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + AI_API_KEY,
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(aiBody)
          }
        }, (aiResp) => {
          let data = '';
          aiResp.on('data', chunk => { data += chunk; });
          aiResp.on('end', () => {
            try { resolve(JSON.parse(data)); }
            catch (e) { reject(new Error('AI response parse error')); }
          });
        });
        aiReq.on('error', reject);
        aiReq.setTimeout(15000, () => { aiReq.destroy(); reject(new Error('AI request timeout')); });
        aiReq.write(aiBody);
        aiReq.end();
      });
      if (aiRes.choices && aiRes.choices[0] && aiRes.choices[0].message) {
        jsonResponse(res, 200, { ok: true, data: { content: aiRes.choices[0].message.content } });
      } else {
        jsonResponse(res, 502, { ok: false, msg: 'AI 服务返回异常' });
      }
    } catch (e) {
      jsonResponse(res, 502, { ok: false, msg: 'AI 服务暂时不可用' });
    }
    return true;
  }

  /* ════════════════════════════════════════════════════════════
     修改密码 /api/auth/password
     ════════════════════════════════════════════════════════════ */

  if (pathname === '/api/auth/password' && req.method === 'POST') {
    const body = await parseBody(req);
    if (!body.oldPassword || !body.newPassword || body.newPassword.length < 6) {
      jsonResponse(res, 400, { ok: false, msg: '参数不完整或新密码过短' });
      return true;
    }
    const result = API.changePassword(uid, body.oldPassword, body.newPassword);
    jsonResponse(res, result.ok ? 200 : 400, result);
    return true;
  }

  return false;
}

/* ═══════════════════════════════════════════════════════════════
   HTTP 服务器 & 全局错误处理
   ═══════════════════════════════════════════════════════════════ */

const server = http.createServer(async (req, res) => {
  const startTime = Date.now();

  try {
    await wrapMorgan(req, res);
  } catch (e) {}

  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  const pathname = url.pathname;

  /* ────── API 路由 ────── */
  if (pathname.startsWith('/api/')) {
    try {
      const handled = await handleAPI(req, res, pathname);
      if (!handled) {
        jsonResponse(res, 404, { ok: false, msg: 'API not found' });
      }
    } catch (e) {
      console.error('[API Error]', e);
      if (!res.headersSent) {
        jsonResponse(res, 500, { ok: false, msg: '服务器内部异常' });
      }
    }
    return;
  }

  /* ────── 静态文件服务 ────── */
  let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);
  const ext = path.extname(filePath);

  if (ext === '.db') {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (pathname === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    });
    res.end(data);
  });
});

/* ────── 全局未捕获异常处理，防止进程崩溃 ────── */
process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Unhandled Rejection]', reason);
});

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}/`);
  console.log(`Database: SQLite (${path.join(__dirname, 'xinyu.db')})`);
  console.log(`Auth: JWT (expires: ${JWT_EXPIRES_IN})`);
});
