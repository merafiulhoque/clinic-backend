import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      generated: path.resolve(import.meta.dirname, "src/generated"),
      shared: path.resolve(import.meta.dirname, "src/shared"),
      features: path.resolve(import.meta.dirname, "src/features"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
});
