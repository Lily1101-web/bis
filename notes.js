(function () {
  'use strict';

  var STORAGE_PREFIX = 'xinyu_note_';
  var DEBOUNCE_DELAY = 3000;
  var TOAST_DURATION = 2000;

  function getUserId() {
    try {
      if (window.XinyuAuth && XinyuAuth.getCurrentUser()) {
        return XinyuAuth.getCurrentUser().userId;
      }
    } catch (e) {}
    return 'anonymous';
  }

  function getStorageKey(articleId) {
    return STORAGE_PREFIX + getUserId() + '_' + articleId;
  }

  function formatTimestamp() {
    var now = new Date();
    var y = now.getFullYear();
    var M = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    var h = String(now.getHours()).padStart(2, '0');
    var m = String(now.getMinutes()).padStart(2, '0');
    var s = String(now.getSeconds()).padStart(2, '0');
    return y + '-' + M + '-' + d + ' ' + h + ':' + m + ':' + s;
  }

  function loadNote(articleId) {
    if (!articleId) { return null; }
    try {
      var raw = localStorage.getItem(getStorageKey(articleId));
      if (!raw) { return null; }
      var data = JSON.parse(raw);
      return data;
    } catch (e) {
      return null;
    }
  }

  function saveNote(articleId, content) {
    if (!articleId) { return { success: false, error: '无效的文章ID' }; }

    var trimmed = content ? content.trim() : '';
    var data = {
      userId: getUserId(),
      articleId: articleId,
      note: trimmed,
      updatedAt: formatTimestamp()
    };

    try {
      localStorage.setItem(getStorageKey(articleId), JSON.stringify(data));
      return { success: true };
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        return { success: false, error: '存储空间不足，请清理部分笔记后重试' };
      }
      return { success: false, error: '保存失败，请稍后重试' };
    }
  }

  function clearNote(articleId) {
    var noteData = loadNote(articleId);
    if (!noteData || !noteData.note) { return false; }
    try {
      localStorage.removeItem(getStorageKey(articleId));
      return true;
    } catch (e) {
      return false;
    }
  }

  var toastTimer = null;
  var toastEl = null;

  function ensureToast() {
    if (toastEl) { return toastEl; }
    toastEl = document.createElement('div');
    toastEl.className = 'notes-toast';
    document.body.appendChild(toastEl);
    return toastEl;
  }

  function showToast(message, isError) {
    var el = ensureToast();
    if (toastTimer) { clearTimeout(toastTimer); }

    el.textContent = message;
    el.className = 'notes-toast' + (isError ? ' notes-toast--error' : '');
    el.classList.add('notes-toast--visible');

    toastTimer = setTimeout(function () {
      el.classList.remove('notes-toast--visible');
      toastTimer = null;
    }, TOAST_DURATION);
  }

  function initNoteUI(container, articleId) {
    if (!container || !articleId) { return; }

    var wrapper = document.createElement('div');
    wrapper.className = 'notes-panel';

    var textarea = document.createElement('textarea');
    textarea.className = 'notes-panel__textarea';
    textarea.placeholder = '写下浮现的思绪... / let the heart speak';
    textarea.rows = 4;

    var actions = document.createElement('div');
    actions.className = 'notes-panel__actions';

    var saveBtn = document.createElement('button');
    saveBtn.className = 'notes-panel__btn notes-panel__btn--save';
    saveBtn.textContent = '收好这份心情';
    saveBtn.type = 'button';

    var clearBtn = document.createElement('button');
    clearBtn.className = 'notes-panel__btn notes-panel__btn--clear';
    clearBtn.textContent = '轻轻擦去烦恼';
    clearBtn.type = 'button';

    actions.appendChild(saveBtn);
    actions.appendChild(clearBtn);

    wrapper.appendChild(textarea);

    var expandHint = document.createElement('span');
    expandHint.className = 'notes-panel__expand-hint';
    expandHint.textContent = '...';
    wrapper.appendChild(expandHint);

    wrapper.appendChild(actions);
    container.appendChild(wrapper);

    var savedData = loadNote(articleId);
    if (savedData && savedData.note) {
      textarea.value = savedData.note;
    }

    var debounceTimer = null;

    function doSave() {
      var content = textarea.value;
      var result = saveNote(articleId, content);
      debounceTimer = null;

      if (result.success) {
        showToast('笔记已保存', false);
      } else {
        showToast(result.error, true);
      }
    }

    textarea.addEventListener('input', function () {
      if (debounceTimer) { clearTimeout(debounceTimer); }
      debounceTimer = setTimeout(doSave, DEBOUNCE_DELAY);
    });

    saveBtn.addEventListener('click', function () {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      doSave();
    });

    clearBtn.addEventListener('click', function () {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }

      var hadContent = clearNote(articleId);
      textarea.value = '';
      if (hadContent) {
        showToast('笔记已清除', false);
      }
    });
  }

  window.XinyuNotes = {
    loadNote: loadNote,
    saveNote: saveNote,
    clearNote: clearNote,
    initNoteUI: initNoteUI
  };
})();