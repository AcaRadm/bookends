// Run the production bundle in this process so it shares the in-memory database.
process.env.LIBRARY_DB = ":memory:";
process.env.HOST = "127.0.0.1";
process.env.PORT = process.env.PORT || "4322";
const samples = [
  [
    "OL66554W",
    "Pride and Prejudice",
    "Jane Austen",
    "1813",
    "14348537",
    "Read",
    5,
  ],
  [
    "OL468431W",
    "The Great Gatsby",
    "F. Scott Fitzgerald",
    "1925",
    "10590366",
    "Read",
    4,
  ],
  [
    "OL27482W",
    "The Hobbit",
    "J. R. R. Tolkien",
    "1937",
    "14627509",
    "To Read",
    0,
  ],
  [
    "OL59800W",
    "The Left Hand of Darkness",
    "Ursula K. Le Guin",
    "1969",
    "10618463",
    "Reading",
    0,
  ],
  [
    "OL10263W",
    "The Little Prince",
    "Antoine de Saint-Exupéry",
    "1943",
    "10708272",
    "Reading",
    5,
  ],
];
process.env.BOOKENDS_SAMPLES = JSON.stringify(samples);
await import("./dist/server/entry.mjs");
