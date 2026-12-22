# Bookends

A personal reading tracker built with Astro, TypeScript and SQLite. Search the Open Library catalog, save a book and move it between reading shelves. Each book has its own page with a reading status and a five-star rating.

## Run locally

Use Node.js 24 LTS and npm. The project uses the built-in Node SQLite module.

```sh
npm ci
npm run dev -- --background
```

Open [the library](http://localhost:4321). Use `npx astro dev status` to check the port and `npx astro dev stop` to stop the background server.

## Try the demo

```sh
npm run demo
```

Open [the demo](http://localhost:4322). The demo runs a production build with five sample books in a separate in-memory database. Changes disappear when the process stops. Press Ctrl+C to stop it.

1. Change a reading status on a shelf and watch the counts update.
2. Open **View Book**, choose a star rating and return to the library. Only rated books count toward the average.
3. Select **Add New**, enter an author or title and add a result.
4. Open **Remove from Library** and either cancel or confirm.
5. Switch themes using the sun or moon. The preference stays in the browser.

## Architecture

- Astro renders the pages on the server. Native forms submit changes with POST and a 303 redirect prevents resubmission on refresh.
- `src/library.ts` manages the schema, parameterized queries and validation. Open Library work IDs prevent duplicate entries.
- `src/pages/new.astro` requests up to ten results from the [Open Library Search API](https://openlibrary.org/dev/docs/api/search). Covers come from the [Covers API](https://openlibrary.org/dev/docs/api/covers). Search and cover images require internet access.
- `src/components/` contains shared book cards, covers, navigation and status controls. Styling uses CSS variables and responsive grids.

## Verify and run a production build

```sh
npm test
npm start
```

The test builds the app and runs HTTP checks against a separate in-memory database on port 45871. It covers adding books, duplicate prevention, both status controls, rating validation, clearing a rating and deletion. For a build alone use `npm run build`.

## Data and hosting

The default database is `library.sqlite` in the working directory. Set `LIBRARY_DB` to a persistent writable path to change it. Back up this file before moving the app. Database files, environment files and build output are excluded from Git.

This is a single-user application. Anyone who can reach the server can modify the shared library. Keep it local or add access controls before hosting personal data. The standalone Node server needs persistent storage for the regular library. Static GitHub Pages hosting cannot run this backend.

## Credits

Based on [Module 16 of Astro Full Course](https://www.youtube.com/watch?v=ZhiXHLk7n8Q). This implementation uses Node SQLite and adds ratings, statistics, theme switching, loading placeholders, notifications and a confirmation dialog.

## Netlify demo branch

Netlify uses the build command in `netlify.toml`. The demo loads five sample books and stores changes in a separate Astro session for each browser using Netlify Blobs. Sessions have a 24-hour TTL and support up to 100 books. Clearing the session cookie starts a new demo. The local SQLite file is never deployed.

The standard Node build continues to use SQLite. Run `npm run test:sessions` to exercise the demo storage logic with the local Node session driver.
