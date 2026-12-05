import { defineConfig, devices } from "@playwright/test";

const storybookPort = process.env.MINIDESK_VISUAL_STORYBOOK_PORT ?? "6106";

export default defineConfig({
  testDir: "./tests/visual",
  testMatch: "**/*.spec.ts",
  timeout: 180_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { animations: "disabled", maxDiffPixelRatio: 0.002 },
  },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report/visual" }]],
  outputDir: "test-results/visual",
  use: {
    ...devices["Desktop Chrome"],
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: process.env.PLAYWRIGHT_CHANNEL },
    },
  ],
  webServer: {
    command: `pnpm exec storybook dev --ci --no-open --exact-port -p ${storybookPort} -h 127.0.0.1`,
    url: `http://127.0.0.1:${storybookPort}/index.json`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { CI: "1" },
  },
});
