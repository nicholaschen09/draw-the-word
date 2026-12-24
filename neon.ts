import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  functions: {
    // slug is permanent: it is part of the function's URL
    drawings: {
      name: "draw the word api",
      source: "api/index.ts",
      env: {
        // comma-separated sites allowed to call the API from a browser, e.g.
        // https://you.github.io,http://localhost:8080 — "*" allows any site
        ALLOWED_ORIGINS: { value: process.env.ALLOWED_ORIGINS ?? "*", required: false },
      },
    },
  },
});
