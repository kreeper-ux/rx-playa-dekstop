import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Страница остаётся обычным HTML для GitHub Pages, собираются только галерея и док: assets/gallery/gallery.js и gallery.css.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  base: "./",
  publicDir: false,
  build: {
    outDir: "assets/gallery",
    rollupOptions: {
      input: "src/main.tsx",
      output: { entryFileNames: "gallery.js", assetFileNames: "gallery.[ext]" },
    },
  },
});
