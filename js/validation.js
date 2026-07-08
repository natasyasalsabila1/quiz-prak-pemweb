(function (global) {
  function normalizeList(value) {
    return value
      .split(/\n|,/) // split on new lines or commas
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function validateEntry(data) {
    const errors = {};

    if (!data.name || data.name.trim().length < 2) {
      errors.name = 'Nama minimal 2 karakter.';
    }

    if (!data.category) {
      errors.category = 'Kategori wajib dipilih.';
    }

    if (!data.rating || Number(data.rating) < 1 || Number(data.rating) > 5) {
      errors.rating = 'Rating harus di antara 1 sampai 5.';
    }

    if (data.note && data.note.trim().length > 220) {
      errors.note = 'Catatan terlalu panjang, maksimal 220 karakter.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  global.RedFlagTracker = global.RedFlagTracker || {};
  global.RedFlagTracker.validation = {
    normalizeList,
    validateEntry,
  };
})(window);
