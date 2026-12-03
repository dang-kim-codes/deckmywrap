import { defineConfig } from "vite";

// Relative base so the build works on GitHub Pages at /deckmywrap/ and locally.
// Output goes to docs/ so GitHub Pages can publish it from the "/docs" folder.
export default defineConfig({
  base: "./",
  build: { outDir: "docs", emptyOutDir: true },
});
