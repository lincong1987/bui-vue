import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

// Library build: `npm run build:lib` -> dist-lib/bui-vue.js + dist-lib/style.css
export default defineConfig({
  plugins: [vue()],
  publicDir: false,
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@lib": fileURLToPath(new URL("./src/lib", import.meta.url)),
    },
  },
  build: {
    outDir: "dist-lib",
    emptyOutDir: true,
    lib: {
      entry: fileURLToPath(new URL("./src/lib/index.ts", import.meta.url)),
      name: "BuiVue",
      formats: ["es"],
      fileName: () => "bui-vue.js",
    },
    rollupOptions: {
      external: ["vue"],
      output: { assetFileNames: (info) => (info.name?.endsWith(".css") ? "style.css" : "[name][extname]") },
    },
  },
});
