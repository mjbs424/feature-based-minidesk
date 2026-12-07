import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { API_BASE_URL } from "../../../src/shared/api/api-config";

async function addTask(page: import("@playwright/test").Page, title: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Add task" }).first().click();
  const editor = page.getByRole("dialog", { name: "Add task" });
  await expect(editor).toBeVisible();
  await editor.getByRole("textbox", { name: "Title" }).fill(title);
  await expect(editor.getByRole("combobox", { name: "Category" })).toBeVisible();
  const createdResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" && new URL(response.url()).pathname.endsWith("/tasks"),
  );
  await editor.getByRole("button", { name: "Add task" }).click();
  const response = await createdResponse;
  const task = (await response.json()) as { id: string; version: number };
  return { task, url: response.url() };
}

test("a created task remains visible after refresh", async ({ page }, testInfo) => {
  const title = `E2E task ${testInfo.project.name} ${crypto.randomUUID()}`;
  let created: Awaited<ReturnType<typeof addTask>> | undefined;
  try {
    created = await addTask(page, title);
    await expect(page.getByRole("dialog", { name: "Add task" })).not.toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  } finally {
    if (created) {
      const response = await page.request.delete(
        `${created.url.replace(/\/+$/, "")}/${encodeURIComponent(created.task.id)}`,
        { headers: { "If-Match": `"${created.task.version}"` } },
      );
      expect(response.status()).toBe(204);
    }
  }
});

test("invalid input stays in the Add task sheet without creating a task", async ({ page }) => {
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith(`${API_BASE_URL}/tasks`))
      writes.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Add task" }).first().click();
  const editor = page.getByRole("dialog", { name: "Add task" });
  await expect(editor).toBeVisible();
  await editor.getByRole("textbox", { name: "Title" }).fill("   ");
  await editor.getByRole("button", { name: "Add task" }).click();
  await expect(editor.getByText("Enter a title.")).toBeVisible();
  await expect(editor).toBeVisible();
  expect(writes).toHaveLength(0);
});

test("cancel discards the draft and reopens an empty form", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add task" }).first().click();
  const editor = page.getByRole("dialog", { name: "Add task" });
  await expect(editor).toBeVisible();
  await editor.getByRole("textbox", { name: "Title" }).fill("Unsaved draft");
  await editor.getByRole("button", { name: "Cancel" }).click();
  await expect(editor).not.toBeVisible();
  await page.getByRole("button", { name: "Add task" }).first().click();
  await expect(editor.getByRole("textbox", { name: "Title" })).toHaveValue("");
});

test("Add task dialog passes automated WCAG A and AA checks", async ({ page }) => {
  test.skip(
    test.info().project.name === "firefox",
    "Playwright 1.65.1 Firefox crashes when axe scans aria-labelledby content (upstream Firefox regression; https://github.com/microsoft/playwright/issues/44135).",
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Add task" }).first().click();
  const editor = page.getByRole("dialog", { name: "Add task" });
  await expect(editor.getByRole("textbox", { name: "Title" })).toBeVisible();
  // Wait for the sheet's opacity transition so axe measures its final colors.
  await expect(editor).toHaveCSS("opacity", "1");
  const result = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  expect(result.violations).toEqual([]);
});
