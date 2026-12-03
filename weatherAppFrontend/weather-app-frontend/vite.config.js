import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // The third argument "" loads every variable from .env.local, not only VITE_ ones.
  // OPENAI_API_KEY has no VITE_ prefix, so it stays on the dev server and never
  // reaches the browser bundle.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: "serve",
    },
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // The browser calls /openai/...; the dev server forwards it to
        // https://api.openai.com/... and adds the API key.
        "/openai": {
          target: "https://api.openai.com",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/openai/, ""),
          headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
        },
      },
    },
  };
});
