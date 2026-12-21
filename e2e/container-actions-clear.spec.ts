import { expect, test, type Page } from "@playwright/test";

/** Icon controls of the content itself. */
const OWN_CONTROLS = [
  { kind: "audio", id: 12, locate: (page: Page) => page.getByRole("main").getByTestId("audio-route-toggle").first().locator("xpath=..").getByRole("button") },
  { kind: "PDF", id: 23, locate: (page: Page) => page.getByRole("main").locator("button[aria-busy]") },
] as const;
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
    const boxes = actions.map((action) => action.getBoundingClientRect());
    const overlapsVisibleText = (line: DOMRect, box: DOMRect, owner: Element): boolean => {
      let left = Math.max(line.left, box.left);
      let right = Math.min(line.right, box.right);
      let top = Math.max(line.top, box.top);
      let bottom = Math.min(line.bottom, box.bottom);
      for (let element: Element | null = owner; element; element = element.parentElement) {
        if (right - left <= 1 || bottom - top <= 1) return false;
        const { overflowX, overflowY } = getComputedStyle(element);
        if (overflowX === "visible" && overflowY === "visible") continue;
        const bounds = element.getBoundingClientRect();
        if (overflowX !== "visible") {
          left = Math.max(left, bounds.left);
          right = Math.min(right, bounds.right);
        }
        if (overflowY !== "visible") {
          top = Math.max(top, bounds.top);
          bottom = Math.min(bottom, bounds.bottom);
        }
      }
      return right - left > 1 && bottom - top > 1;
    };
    const covered: string[] = [];
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      const owner = node.parentElement;
      if (!text || !owner?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || actions.some((action) => action.contains(owner))) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()];
      if (boxes.some(box => lines.some(line => overlapsVisibleText(line, box, owner)))) covered.push(text.slice(0, 40));
    }
    return covered;
  });
}

/** Up to this width, and on every touch screen, an action is as large as a finger needs. */
const SMALL_SCREEN = 640;
const TOUCH_SIZE = 44;
const POINTER_SIZE = 36;

/** The distinct sizes of the actions of every container, and whether any of them is over another. */
function actionBoxes(page: Page): Promise<{ sizes: string[]; overlapping: boolean; outside: boolean }> {
  return page.getByRole("main").evaluate((main) => {
    const groups = [...main.querySelectorAll<HTMLElement>('[data-testid="standalone-link"]')]
      .map((link) => [link, ...(link.parentElement?.querySelectorAll<HTMLElement>(":scope > button") ?? [])].map((action) => action.getBoundingClientRect()));
    const over = (one: DOMRect, other: DOMRect) => one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom;
    return {
      sizes: [...new Set(groups.flat().map(({ width, height }) => `${Math.round(width)}x${Math.round(height)}`))],
      overlapping: groups.some((boxes) => boxes.some((box, index) => boxes.slice(index + 1).some((other) => over(box, other)))),
      outside: groups.flat().some(({ left, right }) => left < 0 || right > document.documentElement.clientWidth),
    };
  });
}

for (const [kind, id] of Object.entries(ROUTES)) {
  test(`the actions of a ${kind} container are squares of one size, on any screen`, async ({ page, hasTouch }) => {
    await page.setViewportSize({ width: WIDTHS[0], height: HEIGHT });
    await page.goto(`/?lang=pt&menu=pt&id=${id}`);
    await expect(page.getByRole("main").getByTestId("standalone-link").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: HEIGHT });
      const size = hasTouch || width <= SMALL_SCREEN ? TOUCH_SIZE : POINTER_SIZE;
      await expect.poll(() => actionBoxes(page), { message: `at ${width}px` }).toEqual({ sizes: [`${size}x${size}`], overlapping: false, outside: false });
    }
  });

  test(`the actions of a ${kind} container never cover a text, on any screen`, async ({ page }) => {
    await page.setViewportSize({ width: WIDTHS[0], height: HEIGHT });
    await page.goto(`/?lang=pt&menu=pt&id=${id}`);
    const main = page.getByRole("main");
    await expect(main.getByTestId("standalone-link").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
    if (kind === "diagram") {
      await expect(main.getByTestId("mmd-viewport")).toHaveAttribute("data-status", "ready", { timeout: READY_TIMEOUT_MS });
    }

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: HEIGHT });
      expect.soft(await coveredTexts(page), `at ${width}px`).toEqual([]);
    }
  });
}

for (const { kind, id, locate } of OWN_CONTROLS) {
  test(`the controls of a ${kind} container have the size of the actions over it`, async ({ page, hasTouch }) => {
    await page.setViewportSize({ width: WIDTHS[0], height: HEIGHT });
    await page.goto(`/?lang=pt&menu=pt&id=${id}`);
    await expect(locate(page).first()).toBeVisible({ timeout: READY_TIMEOUT_MS });

    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: HEIGHT });
      const size = hasTouch || width <= SMALL_SCREEN ? TOUCH_SIZE : POINTER_SIZE;
      await expect.poll(() => locate(page).evaluateAll((controls) => [...new Set(controls.map((control) => {
        const { width: side, height } = control.getBoundingClientRect();
        return `${Math.round(side)}x${Math.round(height)}`;
      }))]), { message: `at ${width}px` }).toEqual([`${size}x${size}`]);
    }
  });
}
