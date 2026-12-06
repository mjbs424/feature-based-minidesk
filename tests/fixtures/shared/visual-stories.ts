import { expect, test } from "@playwright/test";
import { storybookUrl } from "./storybook-url";

type StoryEntry = { id: string; title: string; name: string; type: string };
const selectedStoryIds = process.env.MINIDESK_VISUAL_STORY_IDS?.split(",");

export function isVisualStorySelected(id: string) {
  return !selectedStoryIds || selectedStoryIds.includes(id);
}

export function compareDocumentedStories(
  prefixes: readonly string[],
  excludedIds: readonly string[] = [],
) {
  if (
    selectedStoryIds &&
    !selectedStoryIds.some(
      (id) => prefixes.some((prefix) => id.startsWith(prefix)) && !excludedIds.includes(id),
    )
  ) {
    return;
  }
  test("documented components match reviewed visual baselines", async ({
    browser,
    request,
  }, testInfo) => {
    const response = await request.get(`${storybookUrl}/index.json`);
    expect(response.ok()).toBe(true);
    const index = (await response.json()) as { entries: Record<string, StoryEntry> };
    const storiesById = new Map<string, StoryEntry>();
    for (const entry of Object.values(index.entries)) {
      if (
        entry.type === "story" &&
        prefixes.some((prefix) => entry.id.startsWith(prefix)) &&
        isVisualStorySelected(entry.id) &&
        !excludedIds.includes(entry.id) &&
        !storiesById.has(entry.id)
      ) {
        storiesById.set(entry.id, entry);
      }
    }
    expect(storiesById.size).toBeGreaterThan(0);
    testInfo.setTimeout(Math.max(testInfo.timeout, 60_000 + storiesById.size * 5_000));
    for (const entry of storiesById.values()) {
      await test.step(entry.title, async () => {
        // Loading stories may leave MSW requests pending; give each story its own worker.
        const page = await browser.newPage();
        try {
          const isMobile = /mobile/i.test(entry.name);
          const isDark = /dark/i.test(entry.name);
          await page.setViewportSize(
            isMobile ? { width: 390, height: 844 } : { width: 1280, height: 720 },
          );
          const storyUrl = new URL(`${storybookUrl}/iframe.html`);
          storyUrl.searchParams.set("id", entry.id);
          storyUrl.searchParams.set("viewMode", "story");
          if (isDark) storyUrl.searchParams.set("globals", "theme:dark");
          await page.goto(storyUrl.toString(), { waitUntil: "commit", timeout: 60_000 });
          await page.locator("#storybook-root").waitFor({ timeout: 90_000 });
          await page.waitForFunction(
            (storyId) => document.body.dataset.storybookPlayComplete === storyId,
            entry.id,
            { timeout: 15_000 },
          );
          expect(await page.locator("body").getAttribute("data-storybook-play-error")).toBeNull();
          expect(await page.locator("body").getAttribute("data-storybook-play-status")).toBe(
            "success",
          );
          if (entry.id === "to-do-todocategoryfilter--error-retry") {
            const retry = page.getByRole("button", { name: "Retry categories" });
            if (!(await retry.isVisible())) {
              await page.getByRole("button", { name: "Categories could not load" }).click();
            }
            await expect(retry).toBeVisible();
            await retry.focus();
          }
          if (entry.id === "to-do-edit-task--pending-delete-cannot-dismiss") {
            await expect(page.getByText("Task deleted")).toBeVisible();
            await expect(page.getByRole("alertdialog")).toHaveCount(0);
          }
          if (entry.id === "to-do-add-task--service-unavailable") {
            await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Keep my draft");
            await expect(page.getByText(/temporarily unavailable/i)).toBeVisible();
          }
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
              Array.from(document.images, (image) => image.decode().catch(() => {})),
            );
          });
          await expect(page).toHaveScreenshot(`${entry.id}.png`);
        } finally {
          await page.close();
        }
      });
    }
  });
}
