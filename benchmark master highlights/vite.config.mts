import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react(), vue(), svelte()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, "index.html"),
        react: resolve(__dirname, "react.html"),
        vue: resolve(__dirname, "vue.html"),
        svelte: resolve(__dirname, "svelte.html"),
      },
    },
  },
});
