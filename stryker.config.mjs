export default {
  mutate: ["src/**/*.{ts,tsx}", "!src/**/*.gen.ts", "!src/shared/api/generated/**"],
  testRunner: "command",
  commandRunner: {
    command: "node tests/tooling/run-mutation-tests.mjs",
  },
  coverageAnalysis: "off",
  disableTypeChecks: false,
  thresholds: { high: 95, low: 90, break: 0 },
  inPlace: true,
  concurrency: 1,
  reporters: ["progress", "clear-text", "html", "json"],
  htmlReporter: { fileName: "reports/mutation/index.html" },
  jsonReporter: { fileName: "reports/mutation/mutation.json" },
  tempDirName: ".stryker-tmp/mutation",
  ignorePatterns: [
    "coverage",
    "storybook-static",
    "playwright-report",
    "test-results",
    ".local-tools",
  ],
};
