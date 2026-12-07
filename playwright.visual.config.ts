import { defineConfig, devices } from "@playwright/test";
import { storybookPort, storybookUrl } from "./tests/fixtures/shared/storybook-url";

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
    command: `pnpm run storybook:build && pnpm exec vp preview --outDir storybook-static --host 127.0.0.1 --port ${storybookPort} --strictPort`,
    url: `${storybookUrl}/index.json`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { CI: "1" },
  },
});
