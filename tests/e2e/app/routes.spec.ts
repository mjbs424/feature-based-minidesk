import { expect, test } from "@playwright/test";

test("all implemented routes load directly and survive refresh", async ({ page }) => {
  for (const [path, heading] of [
    ["/", "My tasks"],
    ["/expenses", "Expenses"],
    ["/focus", "Focus"],
    ["/real-user-monitoring", "Real-user monitoring"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
});

test("unknown routes show a usable return link", async ({ page }) => {
  await page.goto("/not-a-feature");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Back to To-do" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "My tasks" })).toBeVisible();
});
