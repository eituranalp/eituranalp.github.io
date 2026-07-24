const STORAGE_KEY = 'library_books';

function getBooks() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveBooks(books) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function getBookById(id) {
  return getBooks().find(b => b.id === id) || null;
}

function addBook(data) {
  const books = getBooks();
  const book = {
    id: crypto.randomUUID(),
    title: data.title,
    author: data.author,
    genre: data.genre,
    isbn: data.isbn,
    year: Number(data.year),
    description: data.description,
    available: true,
    borrower: null,
    dueDate: null
  };
  books.push(book);
  saveBooks(books);
  return book;
}

function updateBook(id, data) {
  const books = getBooks();
  const index = books.findIndex(b => b.id === id);
  if (index === -1) return null;
  books[index] = { ...books[index], ...data };
  saveBooks(books);
  return books[index];
}

function deleteBook(id) {
  const books = getBooks().filter(b => b.id !== id);
  saveBooks(books);
}

function borrowBook(id, borrower, dueDate) {
  return updateBook(id, { available: false, borrower, dueDate });
}

function returnBook(id) {
  return updateBook(id, { available: true, borrower: null, dueDate: null });
}

function isOverdue(book) {
  if (book.available || !book.dueDate) return false;
  return new Date(book.dueDate) < new Date();
}

function seedIfEmpty() {
  if (getBooks().length > 0) return;
  const samples = [
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: 'Fiction', isbn: '9780743273565', year: 1925, description: 'A story of wealth, love, and the American Dream in the 1920s.' },
    { title: 'To Kill a Mockingbird', author: 'Harper Lee', genre: 'Fiction', isbn: '9780061935466', year: 1960, description: 'A young girl\'s perspective on racial injustice in the American South.' },
    { title: 'Dune', author: 'Frank Herbert', genre: 'Science Fiction', isbn: '9780441013593', year: 1965, description: 'An epic tale of politics, religion, and ecology on a desert planet.' },
    { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'Non-Fiction', isbn: '9780062316097', year: 2011, description: 'A brief history of humankind from ancient ancestors to the present.' },
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', isbn: '9780547928227', year: 1937, description: 'A hobbit\'s unexpected journey with a company of dwarves.' },
    { title: '1984', author: 'George Orwell', genre: 'Dystopian', isbn: '9780451524935', year: 1949, description: 'A chilling vision of a totalitarian future ruled by constant surveillance.' },
    { title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Romance', isbn: '9780141439518', year: 1813, description: 'Wit, pride, and romance among the English landed gentry.' },
    { title: 'The Silent Patient', author: 'Alex Michaelides', genre: 'Thriller', isbn: '9781250301697', year: 2019, description: 'A woman shoots her husband and then never speaks another word.' },
    { title: 'Gone Girl', author: 'Gillian Flynn', genre: 'Mystery', isbn: '9780307588371', year: 2012, description: 'A wife vanishes and her husband becomes the prime suspect.' },
    { title: 'The Shining', author: 'Stephen King', genre: 'Horror', isbn: '9780307743657', year: 1977, description: 'A family caretakes an isolated hotel with a violent past.' },
    { title: 'The Name of the Wind', author: 'Patrick Rothfuss', genre: 'Fantasy', isbn: '9780756404741', year: 2007, description: 'A gifted young man recounts his rise from orphan to legend.' },
    { title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'Science', isbn: '9780553380163', year: 1988, description: 'Cosmology from the Big Bang to black holes, made accessible.' },
    { title: 'The Catcher in the Rye', author: 'J.D. Salinger', genre: 'Classic', isbn: '9780316769488', year: 1951, description: 'A teenager wanders New York wrestling with alienation.' },
    { title: 'The Handmaid\'s Tale', author: 'Margaret Atwood', genre: 'Dystopian', isbn: '9780385490818', year: 1985, description: 'A woman\'s life under a brutal theocratic regime.' },
    { title: 'Educated', author: 'Tara Westover', genre: 'Memoir', isbn: '9780399590504', year: 2018, description: 'A woman escapes a survivalist childhood through education.' },
    { title: 'The Fault in Our Stars', author: 'John Green', genre: 'Young Adult', isbn: '9780142424179', year: 2012, description: 'Two teens meet at a cancer support group and fall in love.' },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genre: 'Psychology', isbn: '9780374533557', year: 2011, description: 'How two systems of thought shape our judgments and choices.' },
    { title: 'Circe', author: 'Madeline Miller', genre: 'Fantasy', isbn: '9780316556347', year: 2018, description: 'The banished witch of Greek myth comes into her own power.' },
    { title: 'Where the Crawdads Sing', author: 'Delia Owens', genre: 'Historical Fiction', isbn: '9780735219090', year: 2018, description: 'A girl raised alone in the marsh becomes a murder suspect.' },
    { title: 'Atomic Habits', author: 'James Clear', genre: 'Self-Help', isbn: '9780735211292', year: 2018, description: 'Tiny changes that compound into remarkable results.' }
  ];
  samples.forEach(addBook);

  // Put a few on loan so borrowed/overdue states show up on first load.
  const dueIn = days => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
  const loan = (title, days, borrower) => {
    const b = getBooks().find(x => x.title === title);
    if (b) borrowBook(b.id, borrower, dueIn(days));
  };
  loan('Dune', -4, 'Sam Cole');              // overdue
  loan('The Silent Patient', 2, 'Alex Rivera'); // borrowed, due soon
  loan('Educated', 12, 'Jordan Lee');           // borrowed, plenty of time
}

seedIfEmpty();


/* =========================================================
   UI LAYER — view switching, rendering, and events
   ========================================================= */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function dateInputValue(d) {
  return d.toISOString().slice(0, 10);
}

// A pseudo call number, catalog-card style: subject class + author cutter.
// e.g. Fiction / Fitzgerald -> { cls: 'FIC', cutter: 'FIT' }
function callParts(b) {
  const cls = (b.genre || '').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'GEN';
  const last = (b.author || '').trim().split(/\s+/).pop() || '';
  const cutter = last.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'XXX';
  return { cls, cutter };
}

const views = {
  browse: document.getElementById('view-browse'),
  detail: document.getElementById('view-detail'),
  form: document.getElementById('view-form')
};

function showView(name) {
  Object.keys(views).forEach(k => {
    views[k].style.display = (k === name) ? '' : 'none';
  });
}

let editingId = null;

/* ---------- Browse view ---------- */

function populateGenreFilter() {
  const select = document.getElementById('filter-genre');
  const current = select.value;
  const genres = [...new Set(getBooks().map(b => b.genre))].sort();
  select.innerHTML = '<option value="">All Genres</option>' +
    genres.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
  select.value = current;
}

function filteredBooks() {
  const q = document.getElementById('search').value.trim().toLowerCase();
  const genre = document.getElementById('filter-genre').value;
  const avail = document.getElementById('filter-availability').value;
  return getBooks().filter(b => {
    const matchesQ = !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q);
    const matchesGenre = !genre || b.genre === genre;
    const matchesAvail = !avail ||
      (avail === 'available' && b.available) ||
      (avail === 'borrowed' && !b.available);
    return matchesQ && matchesGenre && matchesAvail;
  });
}

function sortBooks(books) {
  const [key, dir] = document.getElementById('sort').value.split('-');
  const factor = dir === 'desc' ? -1 : 1;
  return [...books].sort((a, b) => {
    if (key === 'year') return ((Number(a.year) || 0) - (Number(b.year) || 0)) * factor;
    return String(a[key]).localeCompare(String(b[key])) * factor;
  });
}

function renderStats() {
  const books = getBooks();
  const total = books.length;
  const borrowed = books.filter(b => !b.available).length;
  const available = total - borrowed;
  const overdue = books.filter(isOverdue).length;
  document.getElementById('stats-bar').innerHTML = `
    <span class="ledger-label">The Collection</span>
    <span class="ledger-figures"><b>${total}</b> volumes<i>·</i><b>${available}</b> on shelf<i>·</i><b>${borrowed}</b> charged<i>·</i><b class="ledger-overdue">${overdue}</b> overdue</span>`;
}

function renderBrowse() {
  renderStats();
  populateGenreFilter();
  const books = sortBooks(filteredBooks());
  document.getElementById('book-count').textContent =
    `${books.length} book${books.length === 1 ? '' : 's'}`;

  const list = document.getElementById('book-list');
  if (books.length === 0) {
    list.innerHTML = '<p class="empty">No cards match. Try clearing a filter, or add a book.</p>';
    return;
  }

  list.innerHTML = books.map(b => {
    const overdue = isOverdue(b);
    const { cls, cutter } = callParts(b);
    const stamp = b.available
      ? '<span class="stamp stamp-available">Available</span>'
      : `<span class="stamp ${overdue ? 'stamp-overdue' : 'stamp-out'}">${overdue ? 'Overdue' : 'Checked Out'}</span>`;
    return `
      <div class="book-card" data-id="${b.id}">
        <div class="spine">
          <span class="spine-cls">${escapeHtml(cls)}</span>
          <span class="spine-cutter">${escapeHtml(cutter)}</span>
          <span class="spine-year">${escapeHtml(b.year)}</span>
        </div>
        <div class="book-info">
          <span class="book-title">${escapeHtml(b.title)}</span>
          <span class="book-author">${escapeHtml(b.author)}</span>
          <span class="book-callno">${escapeHtml(cls)} ${escapeHtml(cutter)} · ${escapeHtml(b.genre)} · ISBN ${escapeHtml(b.isbn || '—')}</span>
        </div>
        <div class="book-status">${stamp}</div>
      </div>`;
  }).join('');
}

/* ---------- Detail view ---------- */

function renderDetail(id) {
  const b = getBookById(id);
  if (!b) { showView('browse'); renderBrowse(); return; }
  const overdue = isOverdue(b);

  const { cls, cutter } = callParts(b);
  const stamp = b.available
    ? '<span class="stamp stamp-available">Available</span>'
    : `<span class="stamp ${overdue ? 'stamp-overdue' : 'stamp-out'}">${overdue ? 'Overdue' : 'Checked Out'}</span>`;

  document.getElementById('book-detail').innerHTML = `
    <div class="detail-grid">
      <div class="detail-left">
        <div class="spine spine-lg">
          <span class="spine-cls">${escapeHtml(cls)}</span>
          <span class="spine-cutter">${escapeHtml(cutter)}</span>
          <span class="spine-year">${escapeHtml(b.year)}</span>
        </div>
        <div class="detail-actions">
          <button class="btn btn-ghost" data-action="edit" data-id="${b.id}">Edit</button>
          <button class="btn btn-danger" data-action="delete" data-id="${b.id}">Delete</button>
        </div>
      </div>
      <div class="detail-right">
        <h2>${escapeHtml(b.title)}</h2>
        <p class="detail-author">${escapeHtml(b.author)}</p>
        <div class="detail-stamp">${stamp}</div>
        <dl class="catalog">
          <div><dt>Call no.</dt><dd>${escapeHtml(cls)} ${escapeHtml(cutter)}</dd></div>
          <div><dt>Published</dt><dd>${escapeHtml(b.year)}</dd></div>
          <div><dt>Subject</dt><dd>${escapeHtml(b.genre)}</dd></div>
          <div><dt>ISBN</dt><dd>${escapeHtml(b.isbn || '—')}</dd></div>
        </dl>
        <p class="detail-desc">${escapeHtml(b.description || '')}</p>
      </div>
    </div>`;

  renderBorrowSection(b);
}

function renderBorrowSection(b) {
  const section = document.getElementById('borrow-section');
  if (b.available) {
    const defaultDue = dateInputValue(new Date(Date.now() + 14 * 86400000));
    section.innerHTML = `
      <div class="slip">
        <div class="slip-head">Date Due</div>
        <div class="slip-form">
          <label>Borrower <input type="text" id="borrower-name" placeholder="Name"></label>
          <label>Due date <input type="date" id="due-date" value="${defaultDue}"></label>
          <button class="btn btn-primary" data-action="borrow" data-id="${b.id}">Borrow this book</button>
        </div>
      </div>`;
  } else {
    const overdue = isOverdue(b);
    section.innerHTML = `
      <div class="slip">
        <div class="slip-head">Date Due</div>
        <div class="slip-charged">
          <span class="date-stamp ${overdue ? 'date-stamp-overdue' : ''}">${escapeHtml(b.dueDate || '—')}</span>
          <p class="slip-borrower">Charged to <strong>${escapeHtml(b.borrower || '—')}</strong>${overdue ? ' · <span class="overdue-flag">Overdue</span>' : ''}</p>
          <button class="btn btn-primary" data-action="return" data-id="${b.id}">Return this book</button>
        </div>
      </div>`;
  }
}

/* ---------- Form view (add / edit) ---------- */

function openForm(id) {
  editingId = id || null;
  const b = id ? getBookById(id) : null;
  document.getElementById('form-heading').textContent = b ? 'Edit Book' : 'Add Book';
  document.getElementById('f-title').value = b ? b.title : '';
  document.getElementById('f-author').value = b ? b.author : '';
  document.getElementById('f-genre').value = b ? b.genre : '';
  document.getElementById('f-isbn').value = b ? b.isbn : '';
  document.getElementById('f-year').value = b ? b.year : '';
  document.getElementById('f-description').value = b ? b.description : '';
  showView('form');
}

/* ---------- Event wiring ---------- */

document.getElementById('search').addEventListener('input', renderBrowse);
document.getElementById('filter-genre').addEventListener('change', renderBrowse);
document.getElementById('filter-availability').addEventListener('change', renderBrowse);
document.getElementById('sort').addEventListener('change', renderBrowse);

/* ---- Export / import ---- */

function exportData() {
  const data = JSON.stringify(getBooks(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'library-books.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importData(text) {
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed)) throw new Error('file must contain a list of books');
  const normalized = parsed.map(b => {
    if (!b || typeof b !== 'object' || !b.title) throw new Error('a record is missing a title');
    return {
      id: b.id || crypto.randomUUID(),
      title: b.title,
      author: b.author || '',
      genre: b.genre || '',
      isbn: b.isbn || '',
      year: Number(b.year) || '',
      description: b.description || '',
      available: b.available !== false,
      borrower: b.borrower ?? null,
      dueDate: b.dueDate ?? null
    };
  });
  saveBooks(normalized);
  return normalized.length;
}

document.getElementById('export-btn').addEventListener('click', exportData);

document.getElementById('reset-btn').addEventListener('click', () => {
  if (!confirm('Reset to the sample library? This erases your current books.')) return;
  localStorage.removeItem(STORAGE_KEY);
  seedIfEmpty();
  showView('browse');
  renderBrowse();
});

document.getElementById('import-btn').addEventListener('click', () => {
  document.getElementById('import-file').click();
});

document.getElementById('import-file').addEventListener('change', e => {
  const file = e.target.files[0];
  e.target.value = '';           // reset so the same file can be re-imported later
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const preview = JSON.parse(reader.result);
      const count = Array.isArray(preview) ? preview.length : 0;
      if (!confirm(`Import ${count} book(s)? This replaces your current library.`)) return;
      importData(reader.result);
      showView('browse');
      renderBrowse();
    } catch (err) {
      alert('Import failed: ' + err.message);
    }
  };
  reader.readAsText(file);
});

document.getElementById('nav-browse').addEventListener('click', e => {
  e.preventDefault(); showView('browse'); renderBrowse();
});
document.getElementById('nav-add').addEventListener('click', e => {
  e.preventDefault(); openForm(null);
});
document.getElementById('back-to-browse').addEventListener('click', e => {
  e.preventDefault(); showView('browse'); renderBrowse();
});
document.getElementById('back-from-form').addEventListener('click', e => {
  e.preventDefault(); editingId = null; showView('browse'); renderBrowse();
});

document.getElementById('book-list').addEventListener('click', e => {
  const card = e.target.closest('.book-card');
  if (card) { renderDetail(card.dataset.id); showView('detail'); }
});

document.getElementById('view-detail').addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  switch (btn.dataset.action) {
    case 'edit':
      openForm(id);
      break;
    case 'delete':
      if (!confirm('Delete this book?')) return;
      deleteBook(id);
      showView('browse'); renderBrowse();
      break;
    case 'borrow': {
      const name = document.getElementById('borrower-name').value.trim();
      const due = document.getElementById('due-date').value;
      if (!name) { document.getElementById('borrower-name').focus(); return; }
      borrowBook(id, name, due);
      renderDetail(id);
      break;
    }
    case 'return':
      returnBook(id);
      renderDetail(id);
      break;
  }
});

document.getElementById('book-form').addEventListener('submit', e => {
  e.preventDefault();
  const data = {
    title: document.getElementById('f-title').value.trim(),
    author: document.getElementById('f-author').value.trim(),
    genre: document.getElementById('f-genre').value.trim(),
    isbn: document.getElementById('f-isbn').value.trim(),
    year: document.getElementById('f-year').value,
    description: document.getElementById('f-description').value.trim()
  };
  if (editingId) {
    updateBook(editingId, { ...data, year: Number(data.year) });
  } else {
    addBook(data);
  }
  editingId = null;
  showView('browse');
  renderBrowse();
});

/* ---------- Init ---------- */

showView('browse');
renderBrowse();
