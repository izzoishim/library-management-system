const DEFAULT_BOOKS = [
  { title: "The Looked Ward", author: "Sarah Pekkanen", category: "Mystery", available: true },
  { title: "Broken Country", author: "Clare Leslie Hall", category: "Romance", available: true },
  { title: "My Friends", author: "Fredrik Backman", category: "Fiction", available: true },
  { title: "1984", author: "George Orwell", category: "Philosophy", available: true },
  { title: "The Bell Jar", author: "Sylvia Plath", category: "Fiction", available: true },
  { title: "Clean Code", author: "Robert C. Martin", category: "Programming", available: false }
];

const COVER_GRADIENTS = [
  "linear-gradient(135deg, #0f766e, #134e4a)",
  "linear-gradient(135deg, #b45309, #78350f)",
  "linear-gradient(135deg, #1d4ed8, #1e3a8a)",
  "linear-gradient(135deg, #6d28d9, #3b0764)",
  "linear-gradient(135deg, #be123c, #4c0519)"
];

let selectedCategory = "All";

function getBooks() {
  const saved = localStorage.getItem("libraryBooks");
  if (!saved) return DEFAULT_BOOKS;
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_BOOKS;
  } catch {
    return DEFAULT_BOOKS;
  }
}

function getAvailableBooks(books) {
  return books.filter((book) => book.available !== false);
}

function filterBooks(books, query, category) {
  const q = query.trim().toLowerCase();
  return getAvailableBooks(books).filter((book) => {
    const matchesCategory =
      category === "All" ||
      (book.category || "").toLowerCase() === category.toLowerCase();

    if (!matchesCategory) return false;
    if (!q) return true;

    return (
      (book.title || "").toLowerCase().includes(q) ||
      (book.author || "").toLowerCase().includes(q) ||
      (book.category || "").toLowerCase().includes(q)
    );
  });
}

function renderCategories(books) {
  const container = document.getElementById("category-pills");
  const available = getAvailableBooks(books);
  const categories = ["All", ...new Set(available.map((b) => b.category).filter(Boolean))];

  container.innerHTML = "";
  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn ${category === selectedCategory ? "active" : ""}`;
    btn.textContent = category;
    btn.addEventListener("click", () => {
      selectedCategory = category;
      renderCategories(books);
      updateView(books);
    });
    container.appendChild(btn);
  });
}

function renderBooks(books) {
  const grid = document.getElementById("book-grid");
  const countEl = document.getElementById("result-count");
  countEl.textContent = `${books.length} available`;

  grid.innerHTML = "";
  if (books.length === 0) {
    grid.innerHTML = '<div class="empty-state">No matching available books found.</div>';
    return;
  }

  books.forEach((book, index) => {
    const card = document.createElement("article");
    card.className = "book-card";

    const gradient = COVER_GRADIENTS[index % COVER_GRADIENTS.length];
    const initials = (book.title || "Book")
      .split(/\s+/)
      .slice(0, 3)
      .map((w) => w[0])
      .join("")
      .toUpperCase();

    card.innerHTML = `
      <div class="cover-box" style="background: ${gradient}">${initials}</div>
      <div class="badge-row">
        <span class="category-tag">${escapeHtml(book.category || "General")}</span>
        <span class="avail-tag">Available</span>
      </div>
      <h3 class="book-title">${escapeHtml(book.title || "Untitled")}</h3>
      <p class="book-author">${escapeHtml(book.author || "Unknown Author")}</p>
    `;
    grid.appendChild(card);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function updateView(books) {
  const query = document.getElementById("search-input").value;
  renderBooks(filterBooks(books, query, selectedCategory));
}

document.addEventListener("DOMContentLoaded", () => {
  const books = getBooks();
  renderCategories(books);
  updateView(books);

  document.getElementById("search-input").addEventListener("input", () => {
    updateView(books);
  });
});