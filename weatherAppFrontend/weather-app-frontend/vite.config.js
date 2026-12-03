import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

export const openAiConfigurationGuard = (key) => ({
  name: "openai-configuration-guard",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url?.startsWith("/openai") && !key?.trim()) {
        res.statusCode = 503;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ code: "CONFIGURATION_ERROR" }));
        return;
      }
      next();
    });
  },
});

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
    plugins: [react(), tailwindcss(), openAiConfigurationGuard(env.OPENAI_API_KEY)],
    server: {
      proxy: {
        // The browser calls /openai/...; the dev server forwards it to
        // https://api.openai.com/... and adds the API key.
        "/openai": {
          target: "https://api.openai.com",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/openai/, ""),
          headers: { Authorization: `Bearer ${env.OPENAI_API_KEY?.trim() || ""}` },
        },
      },
    },
  };
});
