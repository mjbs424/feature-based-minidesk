import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig, devices } from "@playwright/test";
import { API_BASE_URL } from "./src/shared/api/api-config";

if (existsSync(".env.e2e.local")) loadEnvFile(".env.e2e.local");

const api = `http://127.0.0.1:${process.env.MINIDESK_API_PORT ?? 3100}`;
const baseURL = `http://127.0.0.1:${process.env.MINIDESK_E2E_FRONTEND_PORT ?? 4173}`;

export default defineConfig({
  testDir: "./tests",
  testMatch: ["e2e/**/*.spec.ts", "a11y/**/*.spec.ts"],
  timeout: 30_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { animations: "disabled", maxDiffPixelRatio: 0.002 },
  },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  outputDir: "test-results",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: [
    {
      command: "node tests/fixtures/app/start-e2e-api.mjs",
      url: `${api}${API_BASE_URL}/task-categories`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "node tests/fixtures/app/start-e2e-frontend.mjs",
      url: baseURL,
      reuseExistingServer: false,
      timeout: 60_000,
      env: { PLAYWRIGHT_TEST: "1" },
    },
  ],
  globalSetup: "./tests/fixtures/app/e2e-setup.ts",
});
