(function (global) {
  const storage = global.RedFlagTracker.storage;
  const ui = global.RedFlagTracker.ui;
  const validation = global.RedFlagTracker.validation;

  let entries = [];
  let filters = {
    search: '',
    category: 'all',
    sort: 'newest',
  };
  let editingId = null;
  let pendingDeleteId = null;

  function getFilteredEntries() {
    const filtered = entries.filter((entry) => {
      const matchesSearch = [entry.name, entry.note, entry.category, ...entry.greenFlags, ...entry.redFlags]
        .join(' ')
        .toLowerCase()
        .includes(filters.search.toLowerCase());

      const matchesCategory = filters.category === 'all' || entry.category === filters.category;
      return matchesSearch && matchesCategory;
    });

    return filtered.sort((a, b) => {
      switch (filters.sort) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return Number(b.rating) - Number(a.rating);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
  }

  function render() {
    const visibleEntries = getFilteredEntries();
    ui.renderStats(entries);
    ui.renderEntries(visibleEntries);
  }

  function saveEntries() {
    storage.saveEntries(entries);
  }



  function openCreateModal() {
    editingId = null;
    ui.setFormMode(null);
    ui.showModal();
  }

  function openEditModal(id) {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return;
    editingId = id;
    ui.setFormMode(entry);
    ui.showModal();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(ui.elements.form);
    const payload = {
      name: formData.get('name').toString().trim(),
      category: formData.get('category').toString().trim(),
      greenFlags: validation.normalizeList(formData.get('greenFlags').toString()),
      redFlags: validation.normalizeList(formData.get('redFlags').toString()),
      rating: Number(formData.get('rating')),
      note: formData.get('note').toString().trim(),
    };

    const validationResult = validation.validateEntry(payload);
    if (!validationResult.isValid) {
      ui.elements.formError.textContent = Object.values(validationResult.errors)[0];
      return;
    }

    ui.setSaving(true);
    setTimeout(() => {
      if (editingId) {
        entries = entries.map((entry) =>
          entry.id === editingId
            ? { ...entry, ...payload }
            : entry
        );
        ui.showToast('Data berhasil diperbarui.');
      } else {
        entries.unshift({
          id: storage.createId(),
          createdAt: new Date().toISOString(),
          ...payload,
        });
        ui.showToast('Data berhasil ditambahkan.');
      }

      saveEntries();
      ui.setSaving(false);
      ui.hideModal();
      render();
    }, 650);
  }

  function handleDeleteConfirm() {
    if (!pendingDeleteId) return;
    entries = entries.filter((entry) => entry.id !== pendingDeleteId);
    saveEntries();
    ui.hideConfirmModal();
    ui.showToast('Data berhasil dihapus.', true);
    pendingDeleteId = null;
    render();
  }

  function applyTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    if (ui.elements.themeToggle) {
      ui.elements.themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }
    storage.saveTheme(isDark ? 'dark' : 'light');
  }

  function bindEvents() {
    ui.elements.addEntryBtn.addEventListener('click', openCreateModal);
    ui.elements.form.addEventListener('submit', handleSubmit);
    ui.elements.searchInput.addEventListener('input', (event) => {
      filters.search = event.target.value;
      render();
    });
    ui.elements.categoryFilter.addEventListener('change', (event) => {
      filters.category = event.target.value;
      render();
    });
    ui.elements.sortSelect.addEventListener('change', (event) => {
      filters.sort = event.target.value;
      render();
    });

    document.addEventListener('click', (event) => {
      const actionButton = event.target.closest('[data-action]');
      if (actionButton) {
        const { action, id } = actionButton.dataset;
        if (action === 'edit') {
          openEditModal(id);
        }
        if (action === 'delete') {
          pendingDeleteId = id;
          ui.showConfirmModal();
        }
      }

      if (event.target.matches('[data-close-modal="true"]')) {
        ui.hideModal();
        ui.hideConfirmModal();
      }
    });

    ui.elements.confirmDeleteBtn.addEventListener('click', handleDeleteConfirm);
    ui.elements.themeToggle.addEventListener('click', () => {
      applyTheme(!document.body.classList.contains('dark'));
    });
  }

  function init() {
    ui.init();
    const savedTheme = storage.loadTheme();
    applyTheme(savedTheme === 'dark');

    entries = storage.loadEntries();
    bindEvents();
    render();
  }

  global.RedFlagTracker = global.RedFlagTracker || {};
  global.RedFlagTracker.crud = {
    init,
    getEntries: () => entries,
    getFilters: () => filters,
    clearAllData: function () {
      if (confirm('Apakah Anda yakin ingin menghapus SEMUA data? Tindakan ini tidak dapat dibatalkan.')) {
        entries = [];
        storage.saveEntries(entries);
        render();
        ui.showToast('Semua data telah dihapus.');
      }
    },
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
