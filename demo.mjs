// Run the production bundle in this process so it shares the in-memory database.
process.env.LIBRARY_DB = ":memory:";
process.env.HOST = "127.0.0.1";
process.env.PORT = process.env.PORT || "4322";
import { samples } from "./samples.mjs";
process.env.BOOKENDS_SAMPLES = JSON.stringify(samples);
await import("./dist/server/entry.mjs");
