import { execFileSync } from "node:child_process";
import postgres from "postgres";

export function testDatabaseUrl() {
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error("DATABASE_URL is required for E2E tests");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("DATABASE_URL must be a valid URL for a local test database");
  }
  if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.pathname !== "/minidesk_test") {
    throw new Error("E2E requires a local database named minidesk_test");
  }
  return value;
}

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
