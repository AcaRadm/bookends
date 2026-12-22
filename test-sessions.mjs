import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
const origin = "http://localhost:45678";
const server = spawn(process.execPath, ["dist/server/entry.mjs"], {
  env: { ...process.env, HOST: "127.0.0.1", PORT: "45678" },
  stdio: "inherit",
});
try {
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw Error("Server not running");
    if (await fetch(origin).catch(() => null)) break;
    await wait(100);
  }
  const read = async (cookie = "") =>
    (await fetch(origin, { headers: { cookie } })).text();
  const key = "/works/OL123W";
  const response = await fetch(origin, {
    method: "POST",
    body: new URLSearchParams({
      title: "Test one browser only",
      key,
      author: "Test",
    }),
    headers: { origin },
    redirect: "manual",
  });
  assert.equal(response.status, 303);
  const cookie = response.headers
    .getSetCookie()
    .map((v) => v.split(";")[0])
    .join("; ");
  assert.match(await read(cookie), /Test one browser only/);
  assert.doesNotMatch(await read(), /Test one browser only/);
  assert.match(await read(), /The Little Prince/);
  console.log("Session isolation passed");
} finally {
  server.kill();
}
