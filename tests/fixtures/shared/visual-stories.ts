import { expect, test } from "@playwright/test";

type StoryEntry = { id: string; title: string; name: string; type: string };
const storybookUrl = `http://127.0.0.1:${process.env.MINIDESK_VISUAL_STORYBOOK_PORT ?? "6106"}`;
const selectedStoryIds = process.env.MINIDESK_VISUAL_STORY_IDS?.split(",");

export function compareDocumentedStories(
  prefixes: readonly string[],
  excludedIds: readonly string[] = [],
) {
  test("documented components match reviewed visual baselines", async ({
    page,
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
        (!selectedStoryIds || selectedStoryIds.includes(entry.id)) &&
        !excludedIds.some((id) => entry.id.startsWith(id)) &&
        !storiesById.has(entry.id)
      ) {
        storiesById.set(entry.id, entry);
      }
    }
    expect(storiesById.size).toBeGreaterThan(0);
    testInfo.setTimeout(Math.max(testInfo.timeout, 60_000 + storiesById.size * 5_000));
    for (const entry of storiesById.values()) {
      await test.step(entry.title, async () => {
        const isMobile = /mobile/i.test(entry.name);
        const isDark = /dark/i.test(entry.name);
        await page.setViewportSize(
          isMobile ? { width: 390, height: 844 } : { width: 1280, height: 720 },
        );
        const storyUrl = new URL(`${storybookUrl}/iframe.html`);
        storyUrl.searchParams.set("id", entry.id);
        storyUrl.searchParams.set("viewMode", "story");
        if (isDark) storyUrl.searchParams.set("globals", "theme:dark");
        await page.goto(storyUrl.toString());
        await page.locator("#storybook-root").waitFor();
        await page.waitForFunction(
          (storyId) => document.body.dataset.storybookPlayComplete === storyId,
          entry.id,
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
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {})));
        });
        await expect.soft(page).toHaveScreenshot(`${entry.id}.png`);
      });
    }
  });
}
