import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  // Os testes de tela ficam em `e2e/`, com o Playwright.
  test: { include: ["src/**/*.test.ts"] },
});
