import { execFileSync } from "node:child_process";

const value = process.env.DATABASE_URL;
if (!value) throw new Error("DATABASE_URL is required for E2E tests");
let url;
try {
  url = new URL(value);
} catch {
  throw new Error("DATABASE_URL must be a valid URL for a local test database");
}
if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.pathname !== "/minidesk_test") {
  throw new Error("E2E requires a local database named minidesk_test");
}

execFileSync(process.execPath, ["scripts/migrate-minidesk.mjs"], {
  env: { ...process.env, DATABASE_DIRECT_URL: value },
  stdio: "inherit",
});
await import("../../../scripts/dev-minidesk.mjs");
