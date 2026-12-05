import { afterEach, describe, expect, it } from "vite-plus/test";
import { testDatabaseUrl } from "../../fixtures/app/test-database-url.mjs";

const original = process.env.DATABASE_URL;
afterEach(() => {
  if (original === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = original;
});

describe("E2E database safety boundary", () => {
  it("requires an explicit database URL", () => {
    delete process.env.DATABASE_URL;
    expect(testDatabaseUrl).toThrow("DATABASE_URL is required");
  });

  it("refuses public hosts and non-test database names", () => {
    process.env.DATABASE_URL = "postgres://user:pass@public.example/minidesk_test";
    expect(testDatabaseUrl).toThrow("local database named minidesk_test");
    process.env.DATABASE_URL =
      "postgres://user:pass@127.0.0.1:5432/minidesk_test?host=remote.example";
    expect(testDatabaseUrl).toThrow("local database named minidesk_test");
    process.env.DATABASE_URL = "postgres://user:pass@127.0.0.1:5432/production";
    expect(testDatabaseUrl).toThrow("local database named minidesk_test");
  });

  it("refuses malformed database URLs", () => {
    process.env.DATABASE_URL = "not-a-url";
    expect(testDatabaseUrl).toThrow("DATABASE_URL must be a valid URL");
  });

  it("accepts only a local minidesk_test database", () => {
    const safe = "postgres://user:pass@127.0.0.1:5432/minidesk_test";
    process.env.DATABASE_URL = safe;
    expect(testDatabaseUrl()).toBe(safe);
  });
});
