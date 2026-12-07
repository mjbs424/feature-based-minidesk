import { describe, expect, it } from "vite-plus/test";
import { taskDraftSchema } from "@/features/to-do/schemas/to-do.schema";
import { toDoSearchSchema } from "@/features/to-do/schemas/to-do-search";

const valid = {
  title: "  Review tasks  ",
  notes: "",
  categoryId: "work",
  dueDate: "2026-12-04",
  startTime: "09:00",
  endTime: "10:00",
};

describe("To-do form contract", () => {
  it("trims the title and accepts paired, ordered UTC times", () => {
    expect(taskDraftSchema.parse(valid).title).toBe("Review tasks");
  });

  it.each([
    [{ ...valid, title: " " }, "title"],
    [{ ...valid, title: "x".repeat(161) }, "title"],
    [{ ...valid, notes: "x".repeat(2001) }, "notes"],
    [{ ...valid, categoryId: "" }, "categoryId"],
    [{ ...valid, dueDate: "2026-02-30" }, "dueDate"],
    [{ ...valid, startTime: "24:00" }, "startTime"],
    [{ ...valid, endTime: "" }, "startTime"],
    [{ ...valid, dueDate: "", startTime: "09:00", endTime: "10:00" }, "dueDate"],
    [{ ...valid, endTime: "09:00" }, "endTime"],
    [{ ...valid, version: 0 }, "version"],
  ])("rejects invalid draft data at %s", (draft, field) => {
    const result = taskDraftSchema.safeParse(draft);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.map((issue) => issue.path[0])).toContain(field);
  });
});

describe("To-do URL search contract", () => {
  it("normalizes usable text and drops malformed filters", () => {
    expect(toDoSearchSchema.parse({ q: "  report  ", view: "bad", categoryId: "" })).toEqual({
      q: "report",
      view: undefined,
      categoryId: undefined,
    });
    expect(toDoSearchSchema.parse({ q: 42 }).q).toBe("42");
    expect(toDoSearchSchema.parse({ q: true }).q).toBe("true");
    expect(toDoSearchSchema.parse({ q: "x".repeat(161), categoryId: ["work"] })).toEqual({
      view: undefined,
      q: undefined,
      categoryId: undefined,
    });
  });
});
