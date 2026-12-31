const STORAGE_KEY = "libraryBooks";

const form = document.getElementById("registration-form");
const feedback = document.getElementById("form-feedback");
const tableBody = document.getElementById("registered-books-body");
const bookCount = document.getElementById("book-count");
const clearBtn = document.getElementById("clear-form");

function loadBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBooks(books) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showFeedback(message, isError = false) {
  if (!message) {
    feedback.hidden = true;
    feedback.textContent = "";
    return;
  }
  feedback.hidden = false;
  feedback.textContent = message;
  feedback.dataset.state = isError ? "error" : "success";
}

function renderTable() {
  const books = loadBooks();
  bookCount.textContent = `${books.length} ${books.length === 1 ? "book" : "books"}`;

  if (books.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-row">No books registered yet. Add one above to test.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = books
    .slice()
    .reverse()
    .map(
      (book) => `
        <tr>
          <td>${escapeHtml(book.title)}</td>
          <td>${escapeHtml(book.author)}</td>
          <td>${escapeHtml(book.category)}</td>
          <td>${escapeHtml(book.isbn || "—")}</td>
          <td>${escapeHtml(book.copies ?? 1)}</td>
          <td>
            <button type="button" class="btn-danger" data-delete-id="${escapeHtml(book.id)}">
              Remove
            </button>
          </td>
        </tr>
      `
    )
    .join("");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = document.getElementById("title").value.trim();
  const author = document.getElementById("author").value.trim();
  const category = document.getElementById("category").value.trim();
  const isbn = document.getElementById("isbn").value.trim();
  const copies = Number.parseInt(document.getElementById("copies").value, 10);
  const cover = document.getElementById("cover").value.trim();

  if (!title || !author || !category) {
    showFeedback("Please fill out Book Title, Author, and Category.", true);
    return;
  }

  if (Number.isNaN(copies) || copies < 1) {
    showFeedback("Copies Available must be at least 1.", true);
    return;
  }

  const books = loadBooks();
  const duplicateIsbn =
    isbn && books.some((b) => (b.isbn || "").toLowerCase() === isbn.toLowerCase());

  if (duplicateIsbn) {
    showFeedback("A book with that ISBN is already registered.", true);
    return;
  }

  const newBook = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title,
    author,
    category,
    isbn,
    copies,
    cover: cover || "",
    createdAt: new Date().toISOString()
  };

  books.push(newBook);
  saveBooks(books);
  renderTable();

  form.reset();
  document.getElementById("copies").value = "1";
  showFeedback(`Book '${title}' successfully registered into catalog.`);
});

clearBtn.addEventListener("click", () => {
  form.reset();
  document.getElementById("copies").value = "1";
  showFeedback("");
});

tableBody.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-delete-id]");
  if (!btn) return;

  const id = btn.getAttribute("data-delete-id");
  const updated = loadBooks().filter((book) => book.id !== id);
  saveBooks(updated);
  renderTable();
  showFeedback("Book removed from catalog.");
});

renderTable();