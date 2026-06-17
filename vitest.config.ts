// vitest.config.ts
// Node environment (no DOM needed for pure logic and adapter tests).
// The @/ alias mirrors tsconfig.json paths so test imports resolve identically
// to production imports.

import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
});
