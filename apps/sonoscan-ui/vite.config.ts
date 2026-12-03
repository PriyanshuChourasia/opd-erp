import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import path from "node:path";

export default defineConfig({
  // Vite defaults `root` to the shell's working directory, not the config file's
  // directory. Pinning it keeps `/index.html`, `/src/main.tsx`, `public/` and the
  // router generator's `src/routes` scan anchored to this app no matter where the
  // command is launched from (app dir, repo root with --config, IDE runner).
  root: path.resolve(__dirname),
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3100,
  },
  preview: {
    port: 3100,
  },
});
