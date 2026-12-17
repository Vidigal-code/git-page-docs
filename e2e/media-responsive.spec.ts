import { expect, test, type Page } from "@playwright/test";
import { installFlowerWebmRoute } from "./fixtures/serve-flower-webm";

const WIDTHS = [320, 360, 414, 600, 768, 1024, 1280] as const;
const HEIGHT = 800;
const READY_TIMEOUT_MS = 30_000;
const ROUTES = { "video file": 63, "embedded video": 5, PDF: 23 } as const;
/** Up to this width the pages of a PDF are drawn by the site; from it on, by the reader of the browser. */
const COMPACT_WIDTH = 767;

/** Space (px) the card of an element leaves under it, besides its own padding and text. */
function emptySpaceUnder(page: Page, testId: string): Promise<number> {
  return page.getByRole("main").getByTestId(testId).first().evaluate((media) => {
    const card = media.closest("article");
    if (!card) return Number.NaN;
    const wrapper = media.parentElement?.closest("article") === card && media.parentElement !== card ? media.parentElement : media;
    const next = wrapper?.nextElementSibling;
    const end = next ? next.getBoundingClientRect().top : card.getBoundingClientRect().bottom - Number.parseFloat(getComputedStyle(card).paddingBottom);
    return Math.round(end - media.getBoundingClientRect().bottom);
  });
}

function sidewaysScroll(page: Page): Promise<number> {
  return page.getByRole("main").evaluate((main) => main.scrollWidth - main.clientWidth);
}

for (const [kind, id] of Object.entries(ROUTES).filter(([name]) => name !== "PDF")) {
  test(`a ${kind} fills its card without an empty space under it, on any screen`, async ({ page }) => {
    await installFlowerWebmRoute(page);
    await page.goto(`/?lang=en&menu=en&id=${id}`);
    await expect(page.getByRole("main").getByTestId("route-video").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: HEIGHT });
      await expect.poll(() => emptySpaceUnder(page, "route-video"), { message: `at ${width}px` }).toBeLessThanOrEqual(16);
      expect(await sidewaysScroll(page), `at ${width}px`).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({ width: WIDTHS[1], height: HEIGHT });
    await page.screenshot({ path: `test-results/responsive-${id}-${test.info().project.name}.png` });
  });
}

test("the pages of a PDF take the width of the card on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: WIDTHS[0], height: HEIGHT });
  await page.goto(`/?lang=en&menu=en&id=${ROUTES.PDF}`);
  const pages = page.getByRole("main").getByTestId("pdf-pages");
  const first = pages.locator("canvas").first();
  await expect(first).toBeVisible({ timeout: READY_TIMEOUT_MS });

  for (const width of WIDTHS.filter((candidate) => candidate <= COMPACT_WIDTH)) {
    await page.setViewportSize({ width, height: HEIGHT });
    await expect.poll(async () => {
      const [drawn, container] = await Promise.all([first.boundingBox(), pages.boundingBox()]);
      return Math.abs((drawn?.width ?? 0) - (container?.width ?? Number.NaN));
    }, { message: `at ${width}px` }).toBeLessThanOrEqual(20);
    expect(await sidewaysScroll(page), `at ${width}px`).toBeLessThanOrEqual(1);
  }
  // Ink on the paper: the page was drawn, not only its place.
  await expect.poll(() => first.evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height).data ?? [];
    return pixels.some((value) => value < 100);
  })).toBe(true);
  await page.setViewportSize({ width: WIDTHS[1], height: HEIGHT });
  await first.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/responsive-pdf-${test.info().project.name}.png` });
});
