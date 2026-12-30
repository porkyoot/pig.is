import { defineConfig, devices } from "@playwright/test";

const isCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  ...(isCi ? { workers: 2 } : {}),
  expect: {
    timeout: isCi ? 15_000 : 8_000,
  },
  reporter: isCi ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:8788",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "pnpm run build:full && pnpm exec wrangler dev --assets ./dist --ip 127.0.0.1 --port 8788",
    url: "http://127.0.0.1:8788",
    reuseExistingServer: !isCi,
    timeout: 120_000,
  },
});
