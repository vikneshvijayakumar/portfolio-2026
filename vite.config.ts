import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Absolute base: pages live at nested paths (/output-builder/index.html).
  base: "/",
  plugins: [react(), tailwindcss()],
  build: { manifest: true, target: "es2022" },
  server: {
    port: 5173,
  },
});
