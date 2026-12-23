/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  plugins: ["@stryker-mutator/vitest-runner"],
  testRunner: "vitest",
  cleanTempDir: "always",
  concurrency: 8,
  mutate: ["src/domain/**/*.ts", "src/i18n/translator.ts", "src/worker.ts"],
  reporters: ["clear-text", "json"],
  jsonReporter: {
    fileName: "reports/mutation/mutation.json",
  },
  thresholds: {
    high: 90,
    low: 85,
    break: 85,
  },
};
