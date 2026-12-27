import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Страница остаётся обычным HTML для GitHub Pages, собираются галерея и док (gallery.js, gallery.css) и окно входа (login.js, его загружает app.js).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  base: "./",
  publicDir: false,
  build: {
    outDir: "assets/gallery",
    rollupOptions: {
      // app.js вызывает mount из login.js, поэтому экспорт нужно сохранить.
      preserveEntrySignatures: "strict",
      input: { gallery: "src/main.tsx", login: "src/login.tsx" },
      output: { entryFileNames: "[name].js", chunkFileNames: "chunks/[name]-[hash].js", assetFileNames: "gallery.[ext]" },
    },
  },
});
