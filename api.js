(function () {
  'use strict';

  var _redirecting = false;
  var _pendingCount = 0;

  /* ═══════════════════════════════════════════════════════════════
     全局 Loading 指示器
     ═══════════════════════════════════════════════════════════════ */

  var _loadingEl = null;
  var _loadingTimer = null;

  function showLoading() {
    _pendingCount++;
    if (_pendingCount === 1) {
      _loadingTimer = setTimeout(function () {
        if (_pendingCount > 0) _ensureLoadingEl().style.display = 'block';
      }, 300);
    }
  }

  function hideLoading() {
    _pendingCount = Math.max(0, _pendingCount - 1);
    if (_pendingCount === 0) {
      clearTimeout(_loadingTimer);
      if (_loadingEl) _loadingEl.style.display = 'none';
    }
  }

  function _ensureLoadingEl() {
    if (_loadingEl) return _loadingEl;
    _loadingEl = document.createElement('div');
    _loadingEl.id = 'xinyu-global-loading';
    _loadingEl.style.cssText = 'display:none;position:fixed;top:0;left:0;width:100%;height:3px;z-index:99999;pointer-events:none;overflow:hidden;';
    _loadingEl.innerHTML = '<div style="width:40%;height:100%;background:linear-gradient(90deg,transparent,#8FA88B,transparent);animation:xinyuLoadingSlide 1.2s ease-in-out infinite;"></div>';
    var style = document.createElement('style');
    style.textContent = '@keyframes xinyuLoadingSlide{0%{transform:translateX(-100%)}100%{transform:translateX(350%)}}';
    document.head.appendChild(style);
    document.body.appendChild(_loadingEl);
    return _loadingEl;
  }

  /* ═══════════════════════════════════════════════════════════════
     全局 Toast 提示
     ═══════════════════════════════════════════════════════════════ */

  var _toastEl = null;
  var _toastTimer = null;

  function showToast(msg, type) {
    if (!_toastEl) {
      _toastEl = document.createElement('div');
      _toastEl.id = 'xinyu-global-toast';
      _toastEl.style.cssText = 'position:fixed;bottom:40px;left:50%;transform:translateX(-50%) translateY(10px);padding:10px 24px;font-size:13px;letter-spacing:1px;z-index:100000;opacity:0;transition:opacity 0.3s,transform 0.3s;pointer-events:none;border-radius:4px;font-family:Inter,-apple-system,PingFang SC,Microsoft YaHei,sans-serif;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis;';
      document.body.appendChild(_toastEl);
    }
    clearTimeout(_toastTimer);
    var bgColor = type === 'error' ? '#B8705A' : '#5A6A5E';
    _toastEl.style.background = bgColor;
    _toastEl.style.color = '#FDFBF7';
    _toastEl.textContent = msg;
    _toastEl.style.opacity = '1';
    _toastEl.style.transform = 'translateX(-50%) translateY(0)';
    _toastTimer = setTimeout(function () {
      _toastEl.style.opacity = '0';
      _toastEl.style.transform = 'translateX(-50%) translateY(10px)';
    }, 2500);
  }

  /* ═══════════════════════════════════════════════════════════════
     鉴权 & Token 管理
     ═══════════════════════════════════════════════════════════════ */

  function getAuthHeader() {
    var token = XinyuAuth.getToken();
    if (token) return 'Bearer ' + token;
    return null;
  }

  function handleUnauthorized() {
    if (_redirecting) return Promise.reject({ ok: false, msg: '已跳转' });
    _redirecting = true;
    XinyuAuth.clearCurrentUser();
    location.href = 'login.html';
    return Promise.reject({ ok: false, msg: '未授权' });
  }

  /* ═══════════════════════════════════════════════════════════════
     核心请求函数（含 loading / 错误 Toast / 防重复提交）
     ═══════════════════════════════════════════════════════════════ */

  function request(method, url, body, submitBtn) {
    var headers = { 'Content-Type': 'application/json' };
    var auth = getAuthHeader();
    if (auth) headers['Authorization'] = auth;

    var opts = { method: method, headers: headers };
    if (body !== undefined) opts.body = JSON.stringify(body);

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('data-xinyu-pending', '1');
    }

    showLoading();

    return fetch(url, opts).then(function (res) {
      return res.json().then(function (data) {
        if (res.status === 401) {
          hideLoading();
          if (submitBtn) { submitBtn.disabled = false; submitBtn.removeAttribute('data-xinyu-pending'); }
          return handleUnauthorized();
        }
        if (!data.ok && data.msg && res.status >= 400) {
          showToast(data.msg, 'error');
        }
        hideLoading();
        if (submitBtn) { submitBtn.disabled = false; submitBtn.removeAttribute('data-xinyu-pending'); }
        return data;
      }).catch(function (jsonErr) {
        if (res.status === 401) {
          hideLoading();
          if (submitBtn) { submitBtn.disabled = false; submitBtn.removeAttribute('data-xinyu-pending'); }
          return handleUnauthorized();
        }
        throw jsonErr;
      });
    }).catch(function (err) {
      hideLoading();
      if (submitBtn) { submitBtn.disabled = false; submitBtn.removeAttribute('data-xinyu-pending'); }
      if (err.name === 'AbortError' || err.message === 'Failed to fetch' || err.name === 'SyntaxError') {
        showToast('网络连接异常，请稍后重试', 'error');
        return { ok: false, msg: '网络中断' };
      }
      throw err;
    });
  }

  /* ═══════════════════════════════════════════════════════════════
     API 接口定义
     ═══════════════════════════════════════════════════════════════ */

  var Api = {
    auth: {
      register: function (qq, nickname, password, submitBtn) {
        return request('POST', '/api/auth/register', { qq: qq, nickname: nickname, password: password }, submitBtn);
      },
      login: function (qq, password, submitBtn) {
        return request('POST', '/api/auth/login', { qq: qq, password: password }, submitBtn);
      },
      changePassword: function (oldPassword, newPassword, submitBtn) {
        return request('POST', '/api/auth/password', { oldPassword: oldPassword, newPassword: newPassword }, submitBtn);
      }
    },

    ai: {
      chat: function (messages) {
        return request('POST', '/api/ai/chat', { messages: messages });
      }
    },

    mood: {
      list: function () {
        return request('GET', '/api/mood');
      },
      save: function (entry, submitBtn) {
        return request('POST', '/api/mood', entry, submitBtn);
      }
    },

    quiz: {
      results: function (limit) {
        return request('GET', '/api/quiz/results?limit=' + (limit || 10));
      },
      save: function (result, submitBtn) {
        return request('POST', '/api/quiz/results', result, submitBtn);
      }
    },

    treehole: {
      list: function () {
        return request('GET', '/api/treehole');
      },
      save: function (content, aiReply, submitBtn) {
        return request('POST', '/api/treehole', { content: content, aiReply: aiReply }, submitBtn);
      },
      react: function (messageId, type) {
        return request('POST', '/api/treehole/react', { messageId: messageId, type: type });
      },
      reactions: function () {
        return request('GET', '/api/treehole/reactions');
      }
    },

    bottle: {
      list: function () {
        return request('GET', '/api/bottle');
      },
      save: function (content, reply, submitBtn) {
        return request('POST', '/api/bottle', { content: content, reply: reply }, submitBtn);
      },
      pick: function () {
        return request('GET', '/api/bottle/pick');
      },
      reply: function (bottleId, reply, submitBtn) {
        return request('POST', '/api/bottle/reply', { bottleId: bottleId, reply: reply }, submitBtn);
      }
    },

    diary: {
      get: function (dateKey) {
        return request('GET', '/api/diary/' + dateKey);
      },
      save: function (dateKey, emotion, content, submitBtn) {
        return request('POST', '/api/diary', { dateKey: dateKey, emotion: emotion, content: content }, submitBtn);
      }
    },

    notes: {
      get: function (articleId) {
        return request('GET', '/api/notes/' + articleId);
      },
      save: function (articleId, content, submitBtn) {
        return request('POST', '/api/notes', { articleId: articleId, content: content }, submitBtn);
      }
    },

    stats: {
      get: function () {
        return request('GET', '/api/stats');
      }
    },

    migrate: function (data) {
      return request('POST', '/api/migrate', data);
    }
  };

  window.XinyuApi = Api;
  window.XinyuToast = showToast;
})();
