// Unit tests (Vitest, approved by Farah 2026-12-06): pure logic only (schemas, mappers, rules, parsers), in Node.
// Run: npm test. Kept apart from vite.config.ts so the app build is unchanged.
import path from "path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
})
