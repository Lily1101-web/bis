const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const DB_PATH = path.join(__dirname, 'xinyu.db');

const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       TEXT    NOT NULL UNIQUE,
    qq            TEXT    NOT NULL UNIQUE,
    nickname      TEXT    NOT NULL,
    password_hash TEXT    NOT NULL,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    last_login_at TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_users_user_id ON users(user_id);
  CREATE INDEX IF NOT EXISTS idx_users_qq       ON users(qq);

  CREATE TABLE IF NOT EXISTS mood_entries (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    TEXT    NOT NULL,
    emotion    INTEGER NOT NULL,
    content    TEXT    DEFAULT '',
    weather    TEXT    DEFAULT '',
    date       TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_mood_user_date ON mood_entries(user_id, date);
  CREATE INDEX IF NOT EXISTS idx_mood_user_id   ON mood_entries(user_id);

  CREATE TABLE IF NOT EXISTS quiz_questions (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    text     TEXT    NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS quiz_options (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    question_id INTEGER NOT NULL,
    label       TEXT    NOT NULL,
    text        TEXT    NOT NULL,
    tags        TEXT    DEFAULT '',
    sort_order  INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (question_id) REFERENCES quiz_questions(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_opts_qid ON quiz_options(question_id);

  CREATE TABLE IF NOT EXISTS quiz_archetypes (
    archetype_key TEXT    PRIMARY KEY,
    name          TEXT    NOT NULL,
    emoji         TEXT    DEFAULT '',
    description   TEXT    DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS quiz_results (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         TEXT    NOT NULL,
    archetype_key   TEXT    NOT NULL,
    result_name     TEXT    NOT NULL,
    result_desc     TEXT    DEFAULT '',
    total_score     INTEGER DEFAULT 0,
    answers_json    TEXT    DEFAULT '',
    completed_at    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id)       REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (archetype_key) REFERENCES quiz_archetypes(archetype_key)
  );

  CREATE INDEX IF NOT EXISTS idx_quiz_res_uid   ON quiz_results(user_id);
  CREATE INDEX IF NOT EXISTS idx_quiz_res_date  ON quiz_results(user_id, completed_at);

  CREATE TABLE IF NOT EXISTS treehole_messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    TEXT    NOT NULL,
    content    TEXT    NOT NULL,
    ai_reply   TEXT    DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS treehole_reactions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    message_id INTEGER NOT NULL,
    user_id    TEXT    NOT NULL,
    type       TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (message_id) REFERENCES treehole_messages(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)    REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE(message_id, user_id, type)
  );

  CREATE TABLE IF NOT EXISTS bottle_records (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    TEXT    NOT NULL,
    content    TEXT    NOT NULL,
    reply      TEXT    DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS diary_entries (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    TEXT    NOT NULL,
    date_key   TEXT    NOT NULL,
    emotion    INTEGER DEFAULT 0,
    content    TEXT    DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE(user_id, date_key)
  );

  CREATE INDEX IF NOT EXISTS idx_diary_uid_date ON diary_entries(user_id, date_key);

  CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    TEXT    NOT NULL,
    article_id INTEGER NOT NULL,
    content    TEXT    DEFAULT '',
    updated_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE(user_id, article_id)
  );

  CREATE INDEX IF NOT EXISTS idx_notes_uid ON notes(user_id);
`);

/* 为比赛演示简化了加盐哈希算法 */
function simpleHash(str) {
  let h = 0;
  const salt = 'xinyu_salt_2026';
  const salted = salt + str + salt;
  for (let i = 0; i < salted.length; i++) {
    h = ((h << 5) - h + salted.charCodeAt(i)) | 0;
    h = (h * 31 + salted.charCodeAt(i % salt.length)) | 0;
  }
  return 'h2_' + Math.abs(h).toString(36);
}

function migrateHash(oldHash, password) {
  if (oldHash.startsWith('h2_')) return oldHash;
  return simpleHash(password);
}

const stmtDefaultUser = db.prepare(
  "SELECT COUNT(*) AS cnt FROM users WHERE user_id = 'user_default'"
);
if (stmtDefaultUser.get().cnt === 0) {
  db.prepare(
    `INSERT INTO users (user_id, qq, nickname, password_hash) VALUES ('user_default', '1234567890', '默认用户', ?)`
  ).run(simpleHash('123456'));
} else {
  const existing = db.prepare("SELECT password_hash FROM users WHERE user_id = 'user_default'").get();
  if (existing && existing.password_hash.startsWith('h_')) {
    db.prepare("UPDATE users SET password_hash = ? WHERE user_id = 'user_default'").run(simpleHash('123456'));
  }
}

const API = {
  register(qq, nickname, password) {
    const userId = 'user_' + qq;
    const hash = simpleHash(password);
    try {
      db.prepare(
        'INSERT INTO users (user_id, qq, nickname, password_hash) VALUES (?, ?, ?, ?)'
      ).run(userId, qq, nickname, hash);
      return { ok: true, user: { userId, qq, nickname } };
    } catch (e) {
      if (e.message && e.message.indexOf('UNIQUE') !== -1) {
        return { ok: false, msg: '该QQ号已注册' };
      }
      return { ok: false, msg: '注册失败' };
    }
  },

  login(qq, password) {
    const row = db.prepare(
      'SELECT user_id, qq, nickname, password_hash FROM users WHERE qq = ?'
    ).get(qq);
    if (!row) return { ok: false, msg: 'QQ号或密码错误' };
    const newHash = simpleHash(password);
    if (row.password_hash === newHash) {
      db.prepare("UPDATE users SET last_login_at = datetime('now','localtime') WHERE user_id = ?")
        .run(row.user_id);
      return { ok: true, user: { userId: row.user_id, qq: row.qq, nickname: row.nickname } };
    }
    if (row.password_hash.startsWith('h_')) {
      const migrated = migrateHash(row.password_hash, password);
      const oldStyle = 'h_' + Math.abs([...password].reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 0)).toString(36);
      if (row.password_hash === oldStyle) {
        db.prepare('UPDATE users SET password_hash = ? WHERE user_id = ?').run(migrated, row.user_id);
        db.prepare("UPDATE users SET last_login_at = datetime('now','localtime') WHERE user_id = ?")
          .run(row.user_id);
        return { ok: true, user: { userId: row.user_id, qq: row.qq, nickname: row.nickname } };
      }
    }
    return { ok: false, msg: 'QQ号或密码错误' };
  },

  changePassword(userId, oldPassword, newPassword) {
    const row = db.prepare('SELECT password_hash FROM users WHERE user_id = ?').get(userId);
    if (!row) return { ok: false, msg: '用户不存在' };
    const oldHash = simpleHash(oldPassword);
    if (row.password_hash !== oldHash) {
      if (row.password_hash.startsWith('h_')) {
        const oldStyle = 'h_' + Math.abs([...oldPassword].reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 0)).toString(36);
        if (row.password_hash !== oldStyle) return { ok: false, msg: '原密码错误' };
      } else {
        return { ok: false, msg: '原密码错误' };
      }
    }
    const newHash = simpleHash(newPassword);
    db.prepare('UPDATE users SET password_hash = ? WHERE user_id = ?').run(newHash, userId);
    return { ok: true };
  },

  getMoodEntries(userId) {
    return db.prepare(
      'SELECT * FROM mood_entries WHERE user_id = ? ORDER BY date DESC'
    ).all(userId);
  },

  saveMoodEntry(userId, entry) {
    const existing = db.prepare(
      'SELECT id FROM mood_entries WHERE user_id = ? AND date = ?'
    ).get(userId, entry.date);
    if (existing) {
      db.prepare(
        'UPDATE mood_entries SET emotion = ?, content = ?, weather = ? WHERE id = ?'
      ).run(entry.emotion, entry.content || '', entry.weather || '', existing.id);
      return existing.id;
    }
    const result = db.prepare(
      'INSERT INTO mood_entries (user_id, emotion, content, weather, date) VALUES (?, ?, ?, ?, ?)'
    ).run(userId, entry.emotion, entry.content || '', entry.weather || '', entry.date);
    return result.lastInsertRowid;
  },

  getQuizResults(userId, limit) {
    limit = limit || 10;
    return db.prepare(
      `SELECT qr.*, qa.emoji, qa.name AS archetype_name
       FROM quiz_results qr
       LEFT JOIN quiz_archetypes qa ON qr.archetype_key = qa.archetype_key
       WHERE qr.user_id = ?
       ORDER BY qr.completed_at DESC
       LIMIT ?`
    ).all(userId, limit);
  },

  saveQuizResult(userId, result) {
    const r = db.prepare(
      `INSERT INTO quiz_results (user_id, archetype_key, result_name, result_desc, total_score, answers_json)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(userId, result.archetypeKey, result.resultName, result.resultDesc || '',
         result.totalScore || 0, result.answersJson || '');
    return r.lastInsertRowid;
  },

  getTreeholeMessages(userId) {
    return db.prepare(
      'SELECT * FROM treehole_messages WHERE user_id = ? ORDER BY created_at DESC'
    ).all(userId);
  },

  saveTreeholeMessage(userId, content, aiReply) {
    const r = db.prepare(
      'INSERT INTO treehole_messages (user_id, content, ai_reply) VALUES (?, ?, ?)'
    ).run(userId, content, aiReply || '');
    return r.lastInsertRowid;
  },

  getReactions(userId) {
    return db.prepare(
      'SELECT message_id, type, COUNT(*) AS count FROM treehole_reactions WHERE user_id = ? GROUP BY message_id, type'
    ).all(userId);
  },

  addReaction(userId, messageId, type) {
    try {
      db.prepare(
        'INSERT INTO treehole_reactions (message_id, user_id, type) VALUES (?, ?, ?)'
      ).run(messageId, userId, type);
      return { ok: true };
    } catch (e) {
      if (e.message && e.message.indexOf('UNIQUE') !== -1) {
        return { ok: false, msg: '已操作过' };
      }
      return { ok: false, msg: '操作失败' };
    }
  },

  getBottleRecords(userId) {
    return db.prepare(
      'SELECT * FROM bottle_records WHERE user_id = ? ORDER BY created_at DESC'
    ).all(userId);
  },

  saveBottleRecord(userId, content, reply) {
    const r = db.prepare(
      'INSERT INTO bottle_records (user_id, content, reply) VALUES (?, ?, ?)'
    ).run(userId, content, reply || '');
    return r.lastInsertRowid;
  },

  pickBottle(userId) {
    const row = db.prepare(
      "SELECT id, content, created_at FROM bottle_records WHERE user_id != ? AND reply = '' ORDER BY RANDOM() LIMIT 1"
    ).get(userId);
    return row || null;
  },

  replyBottle(userId, bottleId, reply) {
    const row = db.prepare(
      'SELECT id FROM bottle_records WHERE id = ? AND user_id != ?'
    ).get(bottleId, userId);
    if (!row) return false;
    db.prepare(
      "UPDATE bottle_records SET reply = ? WHERE id = ? AND (reply IS NULL OR reply = '')"
    ).run(reply, bottleId);
    const ownRecord = db.prepare(
      'INSERT INTO bottle_records (user_id, content, reply) VALUES (?, ?, ?)'
    );
    ownRecord.run(userId, '[拾取回音]', reply);
    return true;
  },

  getDiaryEntry(userId, dateKey) {
    return db.prepare(
      'SELECT * FROM diary_entries WHERE user_id = ? AND date_key = ?'
    ).get(userId, dateKey);
  },

  saveDiaryEntry(userId, dateKey, emotion, content) {
    const existing = db.prepare(
      'SELECT id FROM diary_entries WHERE user_id = ? AND date_key = ?'
    ).get(userId, dateKey);
    if (existing) {
      db.prepare(
        "UPDATE diary_entries SET emotion = ?, content = ?, updated_at = datetime('now','localtime') WHERE id = ?"
      ).run(emotion, content, existing.id);
      return existing.id;
    }
    const r = db.prepare(
      'INSERT INTO diary_entries (user_id, date_key, emotion, content) VALUES (?, ?, ?, ?)'
    ).run(userId, dateKey, emotion, content);
    return r.lastInsertRowid;
  },

  getNote(userId, articleId) {
    return db.prepare(
      'SELECT * FROM notes WHERE user_id = ? AND article_id = ?'
    ).get(userId, articleId);
  },

  saveNote(userId, articleId, content) {
    const existing = db.prepare(
      'SELECT id FROM notes WHERE user_id = ? AND article_id = ?'
    ).get(userId, articleId);
    if (existing) {
      db.prepare(
        "UPDATE notes SET content = ?, updated_at = datetime('now','localtime') WHERE id = ?"
      ).run(content, existing.id);
      return existing.id;
    }
    const r = db.prepare(
      'INSERT INTO notes (user_id, article_id, content) VALUES (?, ?, ?)'
    ).run(userId, articleId, content);
    return r.lastInsertRowid;
  },

  getStats(userId) {
    const moodDays = db.prepare(
      'SELECT COUNT(DISTINCT date) AS cnt FROM mood_entries WHERE user_id = ?'
    ).get(userId).cnt;

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString().slice(0, 10);
    const weekDays = db.prepare(
      'SELECT COUNT(DISTINCT date) AS cnt FROM mood_entries WHERE user_id = ? AND date >= ?'
    ).get(userId, weekAgo).cnt;

    const quizCount = db.prepare(
      'SELECT COUNT(*) AS cnt FROM quiz_results WHERE user_id = ?'
    ).get(userId).cnt;

    const earliest = db.prepare(
      'SELECT MIN(date) AS d FROM mood_entries WHERE user_id = ?'
    ).get(userId).d;

    let totalDays = 0;
    if (earliest) {
      totalDays = Math.floor((Date.now() - new Date(earliest).getTime()) / 86400000) + 1;
    }

    return { moodDays, weekDays, quizCount, totalDays };
  },

  migrateFromLocalStorage(userId, data) {
    if (!data) return;
    const tx = db.transaction(() => {
      if (data.moodEntries && Array.isArray(data.moodEntries)) {
        for (const e of data.moodEntries) {
          API.saveMoodEntry(userId, e);
        }
      }
      if (data.quizHistory && Array.isArray(data.quizHistory)) {
        for (const q of data.quizHistory) {
          API.saveQuizResult(userId, {
            archetypeKey: q.resultType || 'unknown',
            resultName: q.resultLabel || q.resultType || '',
            resultDesc: q.resultDescription || '',
            totalScore: q.totalScore || 0
          });
        }
      }
      if (data.treeholeMessages && Array.isArray(data.treeholeMessages)) {
        for (const m of data.treeholeMessages) {
          API.saveTreeholeMessage(userId, m.content || m.text || '', m.aiReply || m.reply || '');
        }
      }
      if (data.bottleRecords && Array.isArray(data.bottleRecords)) {
        for (const b of data.bottleRecords) {
          API.saveBottleRecord(userId, b.content || b.text || '', b.reply || '');
        }
      }
    });
    tx();
  }
};

module.exports = { db, API };
