import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";

const port = "45871";
const origin = "http://localhost:" + port;
const server = spawn(process.execPath, ["dist/server/entry.mjs"], {
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: port,
    LIBRARY_DB: ":memory:",
  },
  stdio: "inherit",
});
const get = async (path) => {
  const res = await fetch(origin + path);
  assert.equal(res.status, 200);
  return res.text();
};
async function post(path, fields, target) {
  const res = await fetch(origin + path, {
    method: "POST",
    headers: { origin },
    body: new URLSearchParams(fields),
    redirect: "manual",
  });
  assert.equal(res.status, 303);
  assert.equal(new URL(res.headers.get("location"), origin).pathname, target);
}
try {
  for (let attempt = 0; attempt < 50; attempt++) {
    if (server.exitCode !== null) throw Error("Test server stopped");
    if (await fetch(origin).catch(() => null)) break;
    await wait(100);
  }
  assert.match(await get("/new"), /Add New Book/);
  const book = {
    key: "/works/OL123W",
    title: "Demo Book",
    author: "Test Author",
    cover: "",
    year: "2020",
  };
  const path = "/books/OL123W";
  await post("/", book, path);
  await post("/", book, path);
  const home = await get("/");
  assert.equal(home.split("View Book").length, 2);
  assert.match(home, /Want to Read/);
  assert.match(await get(path), /Remove from Library/);
  await post("/", { key: book.key, status: "Reading" }, "/");
  assert.match(await get("/"), /Currently Reading/);
  await post(path, { status: "Read" }, path);
  assert.match(await get("/"), /Books I(?:&#39;|')ve Read/);
  await post(path, { rating: "5" }, path);
  assert.match(await get("/"), /5\.0/);
  await post(path, { rating: "7" }, path);
  assert.match(await get("/"), /5\.0/);
  await post(path, { rating: "0" }, path);
  assert.doesNotMatch(await get("/"), /<dd>5\.0/);
  await post(path, { action: "remove" }, "/");
  assert.doesNotMatch(await get("/"), /Demo Book/);
  console.log("Library CRUD passed");
} finally {
  server.kill();
}
