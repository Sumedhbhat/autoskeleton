import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [svelte(), vue()],
  server: { port: 5173, strictPort: true, host: "127.0.0.1" },
});
