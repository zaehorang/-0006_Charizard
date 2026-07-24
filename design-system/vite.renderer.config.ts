import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    ssr: "src/render-cli.tsx",
    outDir: "dist-renderer",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "render-cli.mjs"
      }
    }
  }
});
