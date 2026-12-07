import { expect, test } from "@playwright/test";
import { storybookUrl } from "../../fixtures/shared/storybook-url";
import { isVisualStorySelected } from "../../fixtures/shared/visual-stories";

test.use({ viewport: { width: 1440, height: 900 } });

for (const story of [
  "to-do-add-task--open",
  "to-do-add-task--empty-title-validation",
  "to-do-add-task--server-field-error",
]) {
  if (!isVisualStorySelected(story)) continue;
  test(`Add task: ${story}`, async ({ page }) => {
    await page.goto(`${storybookUrl}/iframe.html?id=${story}&viewMode=story`);
    await page.locator("#storybook-root").waitFor();
    await page.waitForFunction(
      (storyId) => document.body.dataset.storybookPlayComplete === storyId,
      story,
    );
    expect(await page.locator("body").getAttribute("data-storybook-play-error")).toBeNull();
    expect(await page.locator("body").getAttribute("data-storybook-play-status")).toBe("success");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("dialog", { name: "Add task" })).toBeVisible();
    if (story.endsWith("empty-title-validation")) {
      await expect(page.getByText("Enter a title.")).toBeVisible();
    } else if (story.endsWith("server-field-error")) {
      await expect(page.getByText("Choose another title.")).toBeVisible();
    } else {
      await expect(page.getByRole("textbox", { name: "Title" })).toBeVisible();
    }
    await expect(page).toHaveScreenshot(`${story}.png`);
  });
}
