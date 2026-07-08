(function (global) {
  const STORAGE_KEYS = {
    entries: 'red-flag-green-flag-tracker-entries',
    theme: 'red-flag-green-flag-tracker-theme',
  };

  function createId() {
    if (global.crypto && global.crypto.randomUUID) {
      return global.crypto.randomUUID();
    }
    return 'id-' + Math.random().toString(36).slice(2, 10);
  }

  const storage = {
    createId,
    loadEntries: function () {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.entries);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.warn('Gagal memuat data dari localStorage:', error);
        return [];
      }
    },
    saveEntries: function (entries) {
      localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
    },
    loadTheme: function () {
      return localStorage.getItem(STORAGE_KEYS.theme) || 'light';
    },
    saveTheme: function (theme) {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    },
  };

  global.RedFlagTracker = global.RedFlagTracker || {};
  global.RedFlagTracker.storage = storage;
})(window);
