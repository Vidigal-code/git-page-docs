import { expect, test, type Page } from "@playwright/test";

const READY_TIMEOUT_MS = 30_000;
/** One route of each kind of content, by the id the documentation gives it. */
const ROUTES = { markdown: 1, "source viewer": 7, video: 8, "video with a long title": 5, audio: 12, pdf: 23, html: 29, diagram: 70, code: 80, downloads: 91, cover: 100 } as const;
/** From the narrowest phone to a desktop. */
const WIDTHS = [320, 360, 480, 520, 600, 768, 1024, 1280] as const;
const HEIGHT = 800;

/**
 * The texts an action of a container covers: the link that opens the content on
 * its own and the buttons beside it, against every visible text of the page.
 */
function coveredTexts(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const main = document.querySelector("main");
    if (!main) return ["no main"];
    const actions = [...main.querySelectorAll<HTMLElement>('[data-testid="standalone-link"]')]
      .flatMap((link) => [link, ...(link.parentElement?.querySelectorAll<HTMLElement>(":scope > button") ?? [])])
      .filter((action) => action.checkVisibility());
    const covered: string[] = [];
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      const owner = node.parentElement;
      if (!text || !owner?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || actions.some((action) => action.contains(owner))) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()];
      for (const action of actions) {
        const box = action.getBoundingClientRect();
        const covers = lines.some((line) => Math.min(line.right, box.right) - Math.max(line.left, box.left) > 1 && Math.min(line.bottom, box.bottom) - Math.max(line.top, box.top) > 1);
        if (covers) covered.push(text.slice(0, 40));
      }
    }
    return covered;
  });
}

for (const [kind, id] of Object.entries(ROUTES)) {
  test(`the actions of a ${kind} container never cover a text, on any screen`, async ({ page }) => {
    await page.setViewportSize({ width: WIDTHS[0], height: HEIGHT });
    await page.goto(`/?lang=pt&menu=pt&id=${id}`);
    await expect(page.getByRole("main").getByTestId("standalone-link").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: HEIGHT });
      expect.soft(await coveredTexts(page), `at ${width}px`).toEqual([]);
    }
  });
}
