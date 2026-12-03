import { defineConfig } from "vite";

// Relative base so the build works on GitHub Pages at /deckmywrap/ and locally.
// Output goes to docs/ so GitHub Pages can publish it from the "/docs" folder.
export default defineConfig({
  base: "./",
  // SITE_URL is set in Vercel's environment variables; it is read here at build time.
  define: { __SITE_URL__: JSON.stringify(process.env.SITE_URL || "") },
  build: { outDir: "docs", emptyOutDir: true },
});
