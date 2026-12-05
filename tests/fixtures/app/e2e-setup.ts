import { execFileSync } from "node:child_process";
import postgres from "postgres";
import { testDatabaseUrl } from "./test-database-url.mjs";

export default async function setup() {
  const url = testDatabaseUrl();
  execFileSync(process.execPath, ["scripts/migrate-minidesk.mjs"], {
    env: { ...process.env, DATABASE_DIRECT_URL: url },
    stdio: "inherit",
  });
  const sql = postgres(url, { max: 1, prepare: false });
  try {
    await sql.unsafe(`TRUNCATE TABLE
      minidesk_focus_segments, minidesk_focus_sessions, minidesk_tasks,
      minidesk_expenses, minidesk_budgets, minidesk_rum_events,
      minidesk_task_categories, minidesk_expense_categories,
      minidesk_idempotency, minidesk_write_ticks, minidesk_generation
      RESTART IDENTITY CASCADE`);
  } finally {
    await sql.end();
  }
}
