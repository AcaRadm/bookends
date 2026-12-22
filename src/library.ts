import { DatabaseSync } from "node:sqlite";

export type Book = {
  key: string;
  title: string;
  author: string;
  year: string;
  cover: string;
  status?: string;
  rating?: number;
};
const db = new DatabaseSync(process.env.LIBRARY_DB || "library.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS books (key TEXT PRIMARY KEY, title TEXT, author TEXT, year TEXT, cover TEXT)",
);

export const shelves = [
  { value: "Reading", heading: "Currently Reading" },
  { value: "To Read", heading: "Want to Read" },
  { value: "Read", heading: "Books I've Read" },
];

if (
  !db
    .prepare("SELECT name FROM pragma_table_info('books') WHERE name='status'")
    .get()
) {
  db.exec(
    "ALTER TABLE books ADD COLUMN status TEXT NOT NULL DEFAULT 'To Read'",
  );
}

export function updateStatus(form: URLSearchParams) {
  const status = form.get("status");
  if (!status || !shelves.some((s) => s.value === status)) return false;
  return (
    db
      .prepare("UPDATE books SET status=? WHERE key=?")
      .run(status, form.get("key")).changes === 1
  );
}

export function library() {
  return db.prepare("SELECT * FROM books ORDER BY rowid DESC").all() as Book[];
}

export function addBook(form: URLSearchParams) {
  const field = (name: string) =>
    String(form.get(name) ?? "")
      .trim()
      .slice(0, 500);
  const key = field("key");
  const cover = field("cover");
  if (!/^\/works\/OL\d+W$/.test(key) || !field("title") || !/^\d*$/.test(cover))
    return false;
  db.prepare(
    "INSERT INTO books (key,title,author,year,cover) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key) DO NOTHING",
  ).run(key, field("title"), field("author"), field("year"), cover);
  return true;
}

export function removeBook(key: string) {
  return db.prepare("DELETE FROM books WHERE key = ?").run(key).changes === 1;
}

if (
  !db
    .prepare("SELECT name FROM pragma_table_info('books') WHERE name='rating'")
    .get()
) {
  db.exec(
    "ALTER TABLE books ADD COLUMN rating INTEGER NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5)",
  );
}

export function rateBook(key: string, rating: string | null) {
  if (!rating || !/^[0-5]$/.test(rating)) return false;
  return (
    db.prepare("UPDATE books SET rating=? WHERE key=?").run(Number(rating), key)
      .changes === 1
  );
}

// Demo fixtures are only accepted by the isolated in-memory store.
if (process.env.LIBRARY_DB === ":memory:" && process.env.BOOKENDS_SAMPLES) {
  for (const [id, title, author, year, cover, status, rating] of JSON.parse(
    process.env.BOOKENDS_SAMPLES,
  )) {
    const key = "/works/" + id;
    addBook(new URLSearchParams({ key, title, author, year, cover }));
    updateStatus(new URLSearchParams({ key, status }));
    rateBook(key, String(rating));
  }
}
