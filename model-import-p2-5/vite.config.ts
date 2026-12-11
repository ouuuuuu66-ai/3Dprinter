import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  base: "./",
  // Keep reference artwork in the existing self-contained offline deliverable.
  build: { assetsInlineLimit: Infinity },
});
