import { fileURLToPath } from "node:url";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  // First visiting inventory or opening a form must not reload other development tabs.
  optimizeDeps: { include: ["@orimetrics/sdk", "libphonenumber-js/max"] },
  resolve: {
    alias: {
      "@app": fileURLToPath(new URL("./src/app", import.meta.url)),
      "@features": fileURLToPath(new URL("./src/features", import.meta.url)),
      "@shared": fileURLToPath(new URL("./src/shared", import.meta.url)),
      "@theme": fileURLToPath(new URL("./src/theme", import.meta.url)),
    },
  },
});
