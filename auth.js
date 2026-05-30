(function () {
  'use strict';

  var USERS_KEY = 'xinyu_users';
  var CURRENT_USER_KEY = 'xinyu_current_user';
  var TOKEN_KEY = 'xinyu_jwt_token';
  var MIGRATION_DONE_KEY = 'xinyu_migration_done';

  var MIGRATE_MAP = {
    'moodEntries': 'moodEntries_user_default',
    'treehole_messages': 'treehole_messages_user_default',
    'treehole_reactions': 'treehole_reactions_user_default',
    'treehole_reactions_daily': 'treehole_reactions_daily_user_default',
    'quiz_history_default': 'quiz_history_user_default',
    'mood_compass_history': 'mood_compass_history_user_default',
    'bottle_records': 'bottle_records_user_default',
    'xinyu_weather_cache': 'weather_cache_user_default'
  };

  /* 为比赛演示简化了加盐哈希算法 */
  function simpleHash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return 'h_' + Math.abs(h).toString(36);
  }

  function loadUsers() {
    try {
      var raw = localStorage.getItem(USERS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getToken() {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || null;
    } catch (e) { return null; }
  }

  function setToken(token) {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(TOKEN_KEY, token);
    }
  }

  function clearToken() {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }

  function getCurrentUser() {
    try {
      var raw = sessionStorage.getItem(CURRENT_USER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    try {
      var raw2 = localStorage.getItem(CURRENT_USER_KEY);
      if (raw2) return JSON.parse(raw2);
    } catch (e) {}
    return null;
  }

  function setCurrentUser(user, token) {
    sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    if (token) setToken(token);
  }

  function clearCurrentUser() {
    sessionStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    clearToken();
  }

  function isLoggedIn() {
    return getCurrentUser() !== null;
  }

  function checkLogin() {
    if (!isLoggedIn()) {
      var current = location.pathname.split('/').pop() || 'index.html';
      location.href = 'login.html?redirect=' + encodeURIComponent(current);
      return false;
    }
    return true;
  }

  function migrateDefaultData() {
    if (localStorage.getItem(MIGRATION_DONE_KEY)) return;

    var hasOldData = false;
    var oldKeys = Object.keys(MIGRATE_MAP);
    for (var i = 0; i < oldKeys.length; i++) {
      if (localStorage.getItem(oldKeys[i]) !== null) {
        hasOldData = true;
        break;
      }
    }

    if (!hasOldData) {
      localStorage.setItem(MIGRATION_DONE_KEY, '1');
      return;
    }

    var users = loadUsers();
    var hasDefault = false;
    for (var j = 0; j < users.length; j++) {
      if (users[j].userId === 'user_default') { hasDefault = true; break; }
    }

    if (!hasDefault) {
      users.push({
        qq: '1234567890',
        nickname: '默认用户',
        password: simpleHash('123456'),
        userId: 'user_default'
      });
      saveUsers(users);
    }

    for (var k = 0; k < oldKeys.length; k++) {
      var oldKey = oldKeys[k];
      var newKey = MIGRATE_MAP[oldKey];
      var oldData = localStorage.getItem(oldKey);
      if (oldData !== null) {
        if (localStorage.getItem(newKey) === null) {
          localStorage.setItem(newKey, oldData);
        }
        localStorage.removeItem(oldKey);
      }
    }

    localStorage.setItem(MIGRATION_DONE_KEY, '1');
  }

  function userKey(baseKey) {
    var user = getCurrentUser();
    if (!user) return baseKey + '_anonymous';
    return baseKey + '_' + user.userId;
  }

  function register(qq, nickname, password) {
    var users = loadUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].qq === qq) return { ok: false, msg: '该QQ号已注册' };
    }
    var user = { qq: qq, nickname: nickname, password: simpleHash(password), userId: 'user_' + qq };
    users.push(user);
    saveUsers(users);
    return { ok: true, user: user };
  }

  function login(qq, password) {
    var hashed = simpleHash(password);
    var users = loadUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].qq === qq && users[i].password === hashed) {
        return { ok: true, user: users[i] };
      }
    }
    return { ok: false, msg: 'QQ号或密码错误' };
  }

  function logout() {
    clearCurrentUser();
    location.href = 'login.html';
  }

  migrateDefaultData();

  window.XinyuAuth = {
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    clearCurrentUser: clearCurrentUser,
    isLoggedIn: isLoggedIn,
    checkLogin: checkLogin,
    userKey: userKey,
    register: register,
    login: login,
    logout: logout,
    loadUsers: loadUsers,
    getToken: getToken,
    setToken: setToken,
    clearToken: clearToken
  };
})();
