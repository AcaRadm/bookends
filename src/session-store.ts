import type { AstroGlobal } from "astro";
import type { Book } from "./library";
import { shelves } from "./shelves";
import { samples } from "../samples.mjs";

function initialBooks(): Book[] {
  return samples
    .map(([id, title, author, year, cover, status, rating]) => ({
      key: "/works/" + id,
      title: String(title),
      author: String(author),
      year: String(year),
      cover: String(cover),
      status: String(status),
      rating: Number(rating),
    }))
    .reverse();
}

export async function store(session: AstroGlobal["session"]) {
  if (!session) throw new Error("Demo sessions must be enabled");
  const books =
    ((await session.get("books")) as Book[] | undefined) ?? initialBooks();
  const save = () => {
    session.set("books", books);
    return true;
  };
  return {
    shelves,
    library: () => books,
    addBook(form: URLSearchParams) {
      const field = (name: string) =>
        (form.get(name) ?? "").trim().slice(0, 500);
      const key = field("key"),
        title = field("title"),
        cover = field("cover");
      if (!/^\/works\/OL\d+W$/.test(key) || !title || !/^\d*$/.test(cover))
        return false;
      if (books.some((book) => book.key === key)) return true;
      if (books.length >= 100) return false;
      books.unshift({
        key,
        title,
        cover,
        author: field("author"),
        year: field("year"),
        status: "To Read",
        rating: 0,
      });
      return save();
    },
    updateStatus(form: URLSearchParams) {
      const book = books.find((b) => b.key === form.get("key"));
      const status = form.get("status");
      if (!book || !status || !shelves.some((s) => s.value === status))
        return false;
      book.status = status;
      return save();
    },
    rateBook(key: string, rating: string | null) {
      const book = books.find((b) => b.key === key);
      if (!book || !rating || !/^[0-5]$/.test(rating)) return false;
      book.rating = Number(rating);
      return save();
    },
    removeBook(key: string) {
      const i = books.findIndex((book) => book.key === key);
      if (i < 0) return false;
      books.splice(i, 1);
      return save();
    },
  };
}
