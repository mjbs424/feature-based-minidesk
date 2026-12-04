import { expect, test } from "@playwright/test";

type StoryEntry = { id: string; title: string; type: string };

export function compareDocumentedStories(
  prefixes: readonly string[],
  excludedIds: readonly string[] = [],
) {
  test("documented components match reviewed visual baselines", async ({ page, request }) => {
    const response = await request.get("http://127.0.0.1:6106/index.json");
    expect(response.ok()).toBe(true);
    const index = (await response.json()) as { entries: Record<string, StoryEntry> };
    const firstByTitle = new Map<string, StoryEntry>();
    for (const entry of Object.values(index.entries)) {
      if (
        entry.type === "story" &&
        prefixes.some((prefix) => entry.id.startsWith(prefix)) &&
        !excludedIds.some((id) => entry.id.startsWith(id)) &&
        !firstByTitle.has(entry.title)
      ) {
        firstByTitle.set(entry.title, entry);
      }
    }
    expect(firstByTitle.size).toBeGreaterThan(0);
    for (const entry of firstByTitle.values()) {
      await test.step(entry.title, async () => {
        await page.goto(`http://127.0.0.1:6106/iframe.html?id=${entry.id}&viewMode=story`);
        await page.locator("#storybook-root").waitFor();
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => document.fonts.ready);
        await expect.soft(page).toHaveScreenshot(`${entry.id}.png`);
      });
    }
  });
}
