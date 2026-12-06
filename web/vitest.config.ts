import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      include: [
        "src/features/auth/schemas.ts",
        "src/features/checkout/schemas.ts",
        "src/shared/address/lib.ts",
        "src/shared/cart/cart-rules.ts",
        "src/features/checkout/lib/checkout-pricing.ts",
        "src/shared/api/api-error.ts",
      ],
      skipFull: false,
      reportsDirectory: "node_modules/.tmp/unit-coverage",
      reporter: ["text", "json-summary"],
    },
  },
})
