import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    conditions: ["browser"],
  },
  test: {
    environment: "jsdom",
    testTimeout: 15_000,
    server: {
      deps: {
        inline: ["@lit/react", "@m3e/react"],
      },
    },
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "./coverage",
      include: [
        "src/domain/**/*.ts",
        "src/i18n/**/*.ts",
        "src/config/**/*.ts",
        "src/tokens/**/*.ts",
        "src/worker.ts",
      ],
    },
  },
});
