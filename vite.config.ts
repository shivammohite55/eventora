import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

export default defineConfig({
  // GitHub Pages serves the site at shivammohite55.github.io/eventora/,
  // so built asset URLs are rooted under /eventora/. Local dev and the
  // Playwright preview server serve the same base path.
  base: "/eventora/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
