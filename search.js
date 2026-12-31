const DEFAULT_BOOKS = [
  { title: "The Locked Ward", author: "Sarah Pekkanen", category: "Mystery", available: true, cover: "covers/The Locked Ward.jpg" },
  { title: "Broken Country", author: "Clare Leslie Hall", category: "Romance", available: true, cover: "covers/Broken Country.jpg" },
  { title: "My Friends", author: "Fredrik Backman", category: "Fiction", available: true, cover: "covers/My Friends.jpg" },
  { title: "1984", author: "George Orwell", category: "Philosophy", available: true, cover: "covers/1984.jpg" },
  { title: "The Bell Jar", author: "Sylvia Plath", category: "Fiction", available: true, cover: "covers/The Bell Jar.jpg" },
  { title: "Clean Code", author: "Robert C. Martin", category: "Programming", available: false, cover: "covers/clean-code.jpg" }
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

    const safeTitle = escapeHtml(book.title || "Untitled");
    const safeAuthor = escapeHtml(book.author || "Unknown Author");
    const safeCategory = escapeHtml(book.category || "General");
    const coverSrc = (book.cover || "").trim();

    const coverHtml = coverSrc
      ? `<div class="cover-box" style="background: ${gradient}">
           <img
             src="${escapeHtml(coverSrc)}"
             alt="${safeTitle} cover"
             class="book-cover-img"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
           />
           <span class="cover-fallback" style="display: none;">${escapeHtml(initials)}</span>
         </div>`
      : `<div class="cover-box" style="background: ${gradient}">${escapeHtml(initials)}</div>`;

    card.innerHTML = `
      ${coverHtml}
      <div class="badge-row">
        <span class="category-tag">${safeCategory}</span>
        <span class="avail-tag">Available</span>
      </div>
      <h3 class="book-title">${safeTitle}</h3>
      <p class="book-author">${safeAuthor}</p>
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