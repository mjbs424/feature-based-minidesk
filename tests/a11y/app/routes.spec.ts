import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const [path, heading] of [
  ["/", "My tasks"],
  ["/expenses", "Expenses"],
  ["/focus", "Focus"],
  ["/real-user-monitoring", "Real-user monitoring"],
]) {
  test(`${path} has no automated WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    expect(result.violations).toEqual([]);
  });
}
