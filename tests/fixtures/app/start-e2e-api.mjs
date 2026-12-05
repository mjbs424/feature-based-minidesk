import { execFileSync } from "node:child_process";
import { testDatabaseUrl } from "./test-database-url.mjs";

const value = testDatabaseUrl();

execFileSync(process.execPath, ["scripts/migrate-minidesk.mjs"], {
  env: { ...process.env, DATABASE_DIRECT_URL: value },
  stdio: "inherit",
});
await import("../../../scripts/dev-minidesk.mjs");
