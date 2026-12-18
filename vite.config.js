import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  base: command === "build" ? "/junru-site/" : "/",
  server: {
    port: 5173,
    strictPort: true,
  },
}));
