import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

// Every mutant is checked against every Vitest project. Do not select related
// tests here: that would make the mutation result incomplete.
const result = spawnSync(
  process.execPath,
  [
    resolve("node_modules/vite-plus/bin/vp"),
    "test",
    "--project=unit",
    "--project=integration-node",
    "--project=integration-browser",
    "--project=stories",
    "--reporter=dot",
  ],
  {
    env: {
      ...process.env,
      CI: "1",
      VITE_STRYKER_ACTIVE_MUTANT: process.env.__STRYKER_ACTIVE_MUTANT__ ?? "",
    },
    stdio: "inherit",
  },
);

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
