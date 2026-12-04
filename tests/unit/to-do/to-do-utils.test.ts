import { describe, expect, it, vi } from "vite-plus/test";
import { ApiError } from "@/shared/api/api-error";
import { formatTaskDate, getUtcToday } from "@/features/to-do/utils/to-do-date";
import { taskErrorText } from "@/features/to-do/utils/to-do-error-text";
import { taskEndpoints } from "@/features/to-do/services/to-do.endpoints";

describe("To-do date and endpoint helpers", () => {
  it("formats in UTC and keeps today independent of the machine timezone", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-04T23:59:59Z"));
      expect(getUtcToday()).toBe("2026-12-04");
      expect(formatTaskDate("2026-12-04")).toBe("Dec 4, 2026");
    } finally {
      vi.useRealTimers();
    }
  });

  it("encodes task identifiers as a single URL path segment", () => {
    expect(taskEndpoints.task("a/b ?")).toBe("/tasks/a%2Fb%20%3F");
  });
});

describe("To-do error text", () => {
  it("maps known API and connectivity errors to actionable messages", () => {
    expect(taskErrorText(new ApiError("CONFLICT", "raw", 409))).toContain("changed elsewhere");
    expect(taskErrorText(new ApiError("OTHER", "raw", 422))).toBe("raw");
    expect(taskErrorText(new ApiError("OTHER", "raw", 503))).toContain("HTTP 503");
    expect(taskErrorText(new Error("Failed to fetch"))).toContain("Could not connect");
    expect(taskErrorText(new Error("Unknown fault"))).toBe("Unknown fault");
    expect(taskErrorText(null)).toBe("Something went wrong. Try again.");
  });
});
