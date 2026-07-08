(function (global) {
  const ui = {
    elements: {},
    init: function () {
      this.elements = {
        entriesContainer: document.getElementById('entriesContainer'),
        stats: {
          total: document.getElementById('totalCount'),
          green: document.getElementById('greenCount'),
          red: document.getElementById('redCount'),
          rating: document.getElementById('ratingAverage'),
        },
        searchInput: document.getElementById('searchInput'),
        categoryFilter: document.getElementById('categoryFilter'),
        sortSelect: document.getElementById('sortSelect'),
        addEntryBtn: document.getElementById('addEntryBtn'),
        themeToggle: document.getElementById('themeToggle'),
        modal: document.getElementById('entryModal'),
        confirmModal: document.getElementById('confirmModal'),
        form: document.getElementById('entryForm'),
        modalTitle: document.getElementById('modalTitle'),
        submitBtn: document.getElementById('submitBtn'),
        formError: document.getElementById('formError'),
        toastContainer: document.getElementById('toastContainer'),
        confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
      };
    },
    renderEntries: function (entries) {
      if (!this.elements.entriesContainer) return;

      if (!entries.length) {
        this.elements.entriesContainer.innerHTML = `
          <div class="empty-state">
            <h3>Belum ada data</h3>
            <p>Tambahkan catatan pertama untuk memulai tracker Anda.</p>
          </div>
        `;
        return;
      }

      this.elements.entriesContainer.innerHTML = entries
        .map((entry) => {
          const stars = '★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating);
          const shortNote = entry.note ? entry.note.slice(0, 90) + (entry.note.length > 90 ? '...' : '') : 'Tidak ada catatan tambahan.';
          const greenItems = this.renderList(entry.greenFlags, 'green-item');
          const redItems = this.renderList(entry.redFlags, 'red-item');

          return `
            <article class="entry-card" data-id="${entry.id}">
              <div class="entry-card-header">
                <div>
                  <h3>${this.escapeHtml(entry.name)}</h3>
                  <p class="subtitle">${this.escapeHtml(entry.category)}</p>
                </div>
                <div class="badges">
                  <span class="badge category">${this.escapeHtml(entry.category)}</span>
                  <span class="badge green">${entry.greenFlags.length} Green</span>
                  <span class="badge red">${entry.redFlags.length} Red</span>
                </div>
              </div>
              <div class="rating-row">
                <span class="rating-stars">${stars}</span>
                <span>${this.formatDate(entry.createdAt)}</span>
              </div>
              <div>
                <ul class="entry-list">
                  ${greenItems}
                  ${redItems}
                </ul>
              </div>
              <p class="note-text">${this.escapeHtml(shortNote)}</p>
              <div class="entry-actions">
                <button class="edit-btn ripple" data-action="edit" data-id="${entry.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="delete-btn ripple" data-action="delete" data-id="${entry.id}"><i class="fas fa-trash"></i> Delete</button>
              </div>
            </article>
          `;
        })
        .join('');
    },
    renderList: function (items, className) {
      return items
        .map((item) => `<li class="${className}">${this.escapeHtml(item)}</li>`)
        .join('');
    },
    renderStats: function (entries) {
      const total = entries.length;
      const greenTotal = entries.reduce((sum, entry) => sum + entry.greenFlags.length, 0);
      const redTotal = entries.reduce((sum, entry) => sum + entry.redFlags.length, 0);
      const average = total ? (entries.reduce((sum, entry) => sum + Number(entry.rating), 0) / total).toFixed(1) : '0.0';

      this.elements.stats.total.textContent = total;
      this.elements.stats.green.textContent = greenTotal;
      this.elements.stats.red.textContent = redTotal;
      this.elements.stats.rating.textContent = average;
    },
    showToast: function (message, isError = false) {
      const toast = document.createElement('div');
      toast.className = `toast${isError ? ' error' : ''}`;
      toast.textContent = message;
      this.elements.toastContainer.appendChild(toast);
      setTimeout(() => {
        toast.remove();
      }, 2500);
    },
    showModal: function () {
      this.elements.modal.classList.remove('hidden');
      this.elements.modal.setAttribute('aria-hidden', 'false');
    },
    hideModal: function () {
      this.elements.modal.classList.add('hidden');
      this.elements.modal.setAttribute('aria-hidden', 'true');
      this.elements.formError.textContent = '';
      this.elements.form.reset();
      this.elements.modalTitle.textContent = 'Tambah Catatan';
      this.elements.submitBtn.classList.remove('is-saving');
    },
    showConfirmModal: function () {
      this.elements.confirmModal.classList.remove('hidden');
      this.elements.confirmModal.setAttribute('aria-hidden', 'false');
    },
    hideConfirmModal: function () {
      this.elements.confirmModal.classList.add('hidden');
      this.elements.confirmModal.setAttribute('aria-hidden', 'true');
    },
    setFormMode: function (entry) {
      if (!entry) {
        this.elements.modalTitle.textContent = 'Tambah Catatan';
        this.elements.form.reset();
        return;
      }

      this.elements.modalTitle.textContent = 'Edit Catatan';
      document.getElementById('nameInput').value = entry.name;
      document.getElementById('categoryInput').value = entry.category;
      document.getElementById('greenFlagsInput').value = entry.greenFlags.join('\n');
      document.getElementById('redFlagsInput').value = entry.redFlags.join('\n');
      document.getElementById('ratingInput').value = entry.rating;
      document.getElementById('noteInput').value = entry.note;
    },
    setSaving: function (isSaving) {
      this.elements.submitBtn.classList.toggle('is-saving', isSaving);
    },
    escapeHtml: function (value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    formatDate: function (value) {
      return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    },
  };

  global.RedFlagTracker = global.RedFlagTracker || {};
  global.RedFlagTracker.ui = ui;
})(window);
