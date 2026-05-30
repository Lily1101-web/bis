# 心屿 Xinyu — 技术实现说明

## 1. 项目结构

### 1.1 文件清单

| 文件 | 职责 |
|------|------|
| `login.html` | 登录 / 注册页，包含表单验证、Tab 切换、密码哈希 |
| `welcome.html` | 欢迎引导页，品牌展示 + 姓名输入 + 进入心屿 |
| `index.html` | 首页（潮汐书简），每日推荐文章 + 文章列表 + 笔记 |
| `mood.html` | 情绪潮汐（心情日记），情绪选择 + 日记输入 + Canvas 折线图 + 天气 |
| `treehole.html` | 回声树洞，匿名倾诉 + AI/本地回复 + 抱抱/共鸣互动 |
| `quiz.html` | 心岛测度，5 道情景题 + 6 种心屿原型匹配 + 结果保存 |
| `bottle.html` | 漂流瓶，抛掷 / 拾取 / 记忆三个 Tab + AI 生成信件 |
| `profile.html` | 我的港湾，统计数据 + 测验历史 + 修改密码 + 退出登录 |
| `auth.js` | 认证模块：注册、登录、登出、用户状态管理、数据迁移 |
| `api.js` | API 封装：请求函数、Loading 指示器、Toast 提示、鉴权头注入 |
| `articles.js` | 文章数据（8 篇心理学文章）+ 每日推荐算法 + 文章卡片渲染 + 模态框 |
| `notes.js` | 私人笔记模块：按文章 ID 存储、防抖自动保存、清除笔记 |
| `database.js` | SQLite 数据库定义（服务端），表结构 + CRUD API |
| `server.js` | Node.js 服务端入口，提供 REST API + 静态文件服务 |
| `styles.css` | 旧版样式文件（兼容保留） |

### 1.2 架构特点

- **纯前端优先**：所有核心功能可在无服务端环境下运行（localStorage 模式）
- **渐进增强**：服务端可用时，数据同步到 SQLite；不可用时，自动降级到本地存储
- **单页模块化**：每个功能模块一个独立 HTML 文件，通过导航栏链接切换

---

## 2. 数据存储

### 2.1 localStorage Key 命名规则

所有用户数据 key 遵循 `{baseKey}_{userId}` 的命名规范，通过 `XinyuAuth.userKey(baseKey)` 动态生成：

| Key 模式 | 数据结构 | 说明 |
|----------|----------|------|
| `xinyu_users` | `Array<{qq, nickname, password, userId}>` | 全局用户列表 |
| `xinyu_current_user` | `{qq, nickname, userId}` | 当前登录用户（sessionStorage + localStorage 双写） |
| `xinyu_jwt_token` | `string` | JWT 令牌（sessionStorage + localStorage 双写） |
| `xinyu_migration_done` | `'1'` | 旧数据迁移标记 |
| `moodEntries_{userId}` | `Array<{date, emotion, content, savedAt}>` | 心情日记条目 |
| `treehole_messages_{userId}` | `Array<{id, message, reply, timestamp}>` | 树洞留言 |
| `treehole_reactions_{userId}` | `{[msgId]: {hugs: number, resonates: number}}` | 留言互动计数 |
| `treehole_reactions_daily_{userId}` | `{[msgId_type_date]: true}` | 每日互动限制 |
| `quiz_history_{userId}` | `Array<{date, resultType, resultLabel, resultDescription, totalScore}>` | 测验历史 |
| `mood_compass_history_{userId}` | `Array<{...}>` | 心镜罗盘历史（兼容旧 key） |
| `bottle_records_{userId}` | `Array<{content, reply, created_at}>` | 漂流瓶记录 |
| `weather_cache_{userId}` | `{temp, weatherCode, _ts}` | 天气缓存（TTL 30 分钟） |
| `xinyu_bottle_cache_{userId}` | `{ts, data: Array}` | 漂流瓶列表缓存（TTL 5 分钟） |
| `xinyu_note_{userId}_{articleId}` | `{userId, articleId, note, updatedAt}` | 文章私人笔记 |

### 2.2 数据结构示例

**心情日记条目**：
```json
{
  "date": "2026-05-30",
  "emotion": 4,
  "content": "今天阳光很好，心情不错",
  "savedAt": "2026-05-30T14:30:00.000Z"
}
```

**树洞留言**：
```json
{
  "id": 1748600000000,
  "message": "最近总是失眠到凌晨三点",
  "reply": "深夜的清醒并不代表孤独...",
  "timestamp": "2026-05-30 03:00"
}
```

**测验结果**：
```json
{
  "date": "2026-05-30",
  "resultType": "潮汐诗人",
  "resultLabel": "潮汐诗人",
  "resultDescription": "你敏感而有深度...",
  "totalScore": 0
}
```

---

## 3. 多用户机制

### 3.1 用户注册与登录

```
注册流程：QQ号 → 检查唯一性 → 生成 userId = 'user_' + qq → 密码哈希 → 存入 xinyu_users
登录流程：QQ号 + 密码 → 哈希比对 → 写入 sessionStorage + localStorage → 跳转
```

### 3.2 密码哈希

客户端使用简化哈希算法（比赛演示用途）：

```javascript
function simpleHash(str) {
  var h = 0;
  for (var i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return 'h_' + Math.abs(h).toString(36);
}
```

服务端使用加盐哈希：

```javascript
function simpleHash(str) {
  const salt = 'xinyu_salt_2026';
  const salted = salt + str + salt;
  // ... 双重混合运算
  return 'h2_' + Math.abs(h).toString(36);
}
```

> 服务端支持从 `h_` 前缀的旧哈希自动迁移到 `h2_` 前缀的新哈希。

### 3.3 登录守卫

每个功能页面在脚本开头调用：

```javascript
if (!XinyuAuth.checkLogin()) return;
```

`checkLogin()` 的实现：

```javascript
function checkLogin() {
  if (!isLoggedIn()) {
    var current = location.pathname.split('/').pop() || 'index.html';
    location.href = 'login.html?redirect=' + encodeURIComponent(current);
    return false;
  }
  return true;
}
```

未登录时自动跳转到登录页，并通过 `redirect` 参数在登录成功后返回原页面。

### 3.4 数据隔离

通过 `XinyuAuth.userKey(baseKey)` 函数实现：

```javascript
function userKey(baseKey) {
  var user = getCurrentUser();
  if (!user) return baseKey + '_anonymous';
  return baseKey + '_' + user.userId;
}
```

所有模块在读写 localStorage 时，都使用 `XinyuAuth.userKey('moodEntries')` 等方式获取带用户 ID 后缀的 key，确保不同用户的数据完全隔离。

### 3.5 旧数据迁移

首次加载 `auth.js` 时，自动执行 `migrateDefaultData()`，将无后缀的旧 key（如 `moodEntries`）迁移为带 `_user_default` 后缀的新 key，并删除旧 key。迁移完成后写入 `xinyu_migration_done` 标记，避免重复迁移。

---

## 4. API 集成

### 4.1 DeepSeek AI API 调用

树洞和漂流瓶模块预留了 AI API 调用接口：

**树洞 AI 回复**：
```javascript
async function fetchAIReply(message) {
  var response = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + (XinyuAuth.getToken() || '')
    },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: TREEHOLE_SYSTEM_PROMPT },
        { role: 'user', content: message }
      ]
    })
  });
  // ...
}
```

**漂流瓶 AI 信件生成**：
```javascript
async function fetchAIBottle() {
  var prompts = [
    '请写一封漂流瓶信件，给远方未知的陌生人',
    '生成一段漂流瓶里的话，关于海、远方或思念',
    // ...
  ];
  var randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
  // 调用 /api/ai/chat
}
```

### 4.2 本地降级回复库

当 API 不可用时，自动降级到本地关键词匹配回复：

```javascript
var KEYWORD_REPLIES = {
  '失眠': '深夜的清醒并不代表孤独...',
  '焦虑': '焦虑是大脑在试图保护你...',
  '孤独': '孤独和独处不同...',
  '拖延': '拖延不是懒...',
  '压力': '压力像一根绷紧的弦...',
  '失恋': '失去一段关系的感觉...',
  '迷茫': '迷茫不是迷路...',
  '愤怒': '愤怒是一团火...',
  '自卑': '你看到的"不如别人"...',
  '内耗': '你的大脑像一台开了太多标签页的电脑...',
  '疲惫': '这种疲惫可能不只是身体上的...',
  '委屈': '委屈是一种没有被看见的难过...'
};

var GENERIC_REPLY = '听到你的声音了。也许可以试试深呼吸...';
```

降级逻辑：

```javascript
try {
  reply = await fetchAIReply(message);
} catch (err) {
  reply = fallbackAIReply(message);  // 关键词匹配 → 通用回复
  isFallback = true;
}
```

### 4.3 API 请求封装

`api.js` 提供统一的请求函数，包含：

- **鉴权头注入**：自动从 `XinyuAuth.getToken()` 获取 JWT 令牌
- **Loading 指示器**：请求超过 300ms 显示顶部进度条
- **错误 Toast**：服务端错误自动弹出提示
- **防重复提交**：提交按钮在请求期间禁用
- **401 处理**：未授权自动清除用户状态并跳转登录页
- **网络中断处理**：`AbortError` / `Failed to fetch` 显示友好提示

---

## 5. 交互动效

### 5.1 CSS 过渡

| 元素 | 过渡属性 | 时长 | 缓动函数 |
|------|----------|------|----------|
| 导航项 hover | `opacity`, `color` | 0.25s | `ease-out` |
| 导航下划线 | `transform: scaleX` | 0.35s | `cubic-bezier(0.16, 1, 0.3, 1)` |
| 情绪按钮选中 | `transform: scale` | 0.15s | — |
| 输入框聚焦 | `border-color` | 0.2s–0.5s | `ease` |
| Toast 显隐 | `opacity`, `transform` | 0.3s–0.4s | `ease` |
| Tab 面板切换 | `opacity`, `transform` | 0.55s | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` |

### 5.2 关键帧动画

| 动画名 | 效果 | 应用场景 |
|--------|------|----------|
| `pageEntry` | 整页淡入 | 所有页面 body |
| `fadeInUp` | 上移淡入 | 卡片、导航、内容区块 |
| `waveFlow` / `waveShimmer` | 波浪线明暗交替 | 装饰性波浪线 |
| `dotPulse` | 圆点呼吸 | Loading 指示器、装饰点 |
| `leafDrift` | 叶片轻飘 | 心岛测度结果图标 |
| `sparkle` | 星光闪烁 | 结果页 ✦ ✧ 装饰 |
| `resultReveal` | 结果从中心放大展开 | 心岛测度结果 |
| `oceanBreathe` | 海洋渐变流动 | 漂流瓶背景 |
| `bgBreath` | 背景色微变 | 树洞页面背景 |
| `msgRise` | 留言上浮出现 | 树洞新留言 |

### 5.3 Canvas 折线图绘制

心情日记的折线图使用原生 Canvas API 绘制：

- 横轴为日期，纵轴为情绪值（1–5）
- 使用贝塞尔曲线平滑连接数据点
- 数据点使用圆形标记，当前日期高亮
- 网格线使用极低透明度（`rgba(44, 54, 63, 0.06)`）
- 支持点击数据点查看当日日记内容

### 5.4 滑动阻尼实现

```css
html {
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
}
```

`overscroll-behavior-y: contain` 阻止滚动链传播，防止页面在顶部/底部过度弹跳。`-webkit-overflow-scrolling: touch` 在 iOS 上启用惯性滚动。

---

## 6. 性能优化

### 6.1 事件委托

树洞留言的互动按钮使用事件委托，避免为每条留言的按钮单独绑定事件：

```javascript
messagesContainer.addEventListener('click', function (e) {
  var btn = e.target.closest('.msg__reaction-btn');
  if (!btn) return;
  var msgId = btn.getAttribute('data-reaction-msg');
  var type = btn.getAttribute('data-reaction-type');
  handleReaction(Number(msgId), type);
});
```

### 6.2 CSS 动画代替 JS

所有动画效果均使用 CSS `transition` 和 `@keyframes` 实现，利用 GPU 加速（`transform`、`opacity`），避免 JavaScript 定时器驱动的动画。

### 6.3 避免全局重绘

- 使用 `position: fixed` + `z-index` 分层，动画元素独立于文档流
- Toast、Loading 指示器等全局组件使用 `pointer-events: none` 避免影响布局
- 心情日记数据使用内存缓存（`_entriesCache`），减少 localStorage 读取

### 6.4 字体加载优化

```html
<link href="https://fonts.googleapis.com/css2?family=..." rel="stylesheet" media="print" onload="this.media='all'">
```

- 使用 `media="print"` 阻塞策略，字体加载不阻塞页面渲染
- 通过 `@font-face` 声明本地字体回退链，确保离线可用
- `font-display: optional` 确保字体加载失败时不影响布局

### 6.5 图片懒加载

文章封面图使用 `loading="lazy"` 属性：

```javascript
img.loading = 'lazy';
```

### 6.6 防抖与节流

- 笔记自动保存：3 秒防抖（`DEBOUNCE_DELAY = 3000`）
- 漂流瓶输入框自动调整高度：300ms 防抖
- 天气 API 缓存：30 分钟 TTL
- 漂流瓶列表缓存：5 分钟 TTL

---

## 7. 服务端架构（可选）

### 7.1 SQLite 数据库

`database.js` 定义了以下数据表：

| 表名 | 字段 | 说明 |
|------|------|------|
| `users` | id, user_id, qq, nickname, password_hash, created_at, last_login_at | 用户表 |
| `mood_entries` | id, user_id, emotion, content, weather, date, created_at | 心情日记 |
| `treehole_messages` | id, user_id, content, ai_reply, created_at | 树洞留言 |
| `treehole_reactions` | id, message_id, user_id, type, created_at | 留言互动 |
| `quiz_questions` | id, text, sort_order | 测验题目 |
| `quiz_options` | id, question_id, label, text, tags, sort_order | 测验选项 |
| `quiz_archetypes` | archetype_key, name, emoji, description | 心屿原型 |
| `quiz_results` | id, user_id, archetype_key, result_name, result_desc, total_score, answers_json, completed_at | 测验结果 |
| `bottle_records` | id, user_id, content, reply, created_at | 漂流瓶记录 |
| `diary_entries` | id, user_id, date_key, emotion, content, created_at | 日记条目 |
| `notes` | id, user_id, article_id, content, updated_at | 文章笔记 |

### 7.2 REST API 路由

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| POST | `/api/auth/password` | 修改密码 |
| POST | `/api/ai/chat` | AI 对话（DeepSeek） |
| GET | `/api/mood` | 获取心情列表 |
| POST | `/api/mood` | 保存心情记录 |
| GET | `/api/quiz/results` | 获取测验历史 |
| POST | `/api/quiz/results` | 保存测验结果 |
| GET | `/api/treehole` | 获取树洞留言 |
| POST | `/api/treehole` | 保存树洞留言 |
| POST | `/api/treehole/react` | 留言互动 |
| GET | `/api/treehole/reactions` | 获取互动数据 |
| GET | `/api/bottle` | 获取漂流瓶列表 |
| POST | `/api/bottle` | 保存漂流瓶 |
| POST | `/api/bottle/pick` | 拾取漂流瓶 |
| POST | `/api/bottle/reply` | 回复漂流瓶 |

---

## 8. 已知问题与后续方向

### 8.1 已知问题

| 问题 | 说明 |
|------|------|
| AI 回复多样性不足 | 本地回复库仅 12 个关键词场景 + 1 条通用回复，重复率较高 |
| API 需有效 Key | DeepSeek API 需要有效的 API Key，当前未强制使用 |
| localStorage 容量限制 | 浏览器 localStorage 通常限制 5–10MB，长期使用可能溢出 |
| 密码安全性 | 客户端哈希为简化版本，仅适用于比赛演示 |

### 8.2 后续方向

| 方向 | 说明 |
|------|------|
| **离线数据备份** | 支持导出 / 导入 JSON 格式的用户数据备份 |
| **PWA 改造** | 添加 Service Worker + manifest.json，支持离线访问和桌面安装 |
| **API Key 配置** | 提供设置页面让用户自行填入 DeepSeek API Key |
| **数据同步** | 实现客户端与服务端的双向数据同步，支持多设备 |
| **密码找回** | 当前未实现密码找回功能，可通过服务端邮箱验证实现 |
| **更多测验题目** | 扩充心岛测度题库，支持随机抽题 |
| **漂流瓶真实社交** | 当前漂流瓶拾取依赖 AI 生成，未来可接入真实用户信件池 |
