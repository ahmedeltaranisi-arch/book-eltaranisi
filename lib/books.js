import catalog from "./books.json";

export const BOOKS = catalog;
export const CATEGORIES = ["الكل", ...new Set(BOOKS.map((book) => book.category))];

export function getBookById(id) {
  return BOOKS.find((book) => book.id === id);
}
