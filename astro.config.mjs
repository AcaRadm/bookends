import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import node from "@astrojs/node";
import netlify from "@astrojs/netlify";

const demo = process.env.BOOKENDS_DEMO === "1";
export default defineConfig({
  output: "server",
  adapter:
    demo && !process.env.LOCAL_SESSION_TEST
      ? netlify()
      : node({ mode: "standalone" }),
  session: demo ? { ttl: 86400 } : undefined,
  vite: {
    resolve: {
      alias: {
        "bookends-store": fileURLToPath(
          new URL(
            demo ? "./src/session-store.ts" : "./src/local-store.ts",
            import.meta.url,
          ),
        ),
      },
    },
  },
});
