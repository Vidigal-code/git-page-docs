import { expect, test, type Locator, type Page } from "@playwright/test";
import { MARKDOWN_ROUTE_ID } from "./fixtures/markdown-site-config";

const VIEWPORT_HEIGHT = 1000;
const MAX_OVERFLOW_PX = 1;
const ACTION_GAP_PX = 6;
const SOURCE_ACTIONS = ["Copy markdown", "Download .md"];
const DOCUMENT_ACTIONS = [...SOURCE_ACTIONS, "Show menu"];
const DOCUMENTS = [
  { id: 43, title: "Configure the document guide", guideCount: 1 },
  { id: MARKDOWN_ROUTE_ID, title: "Markdown rendering", guideCount: 0 },
];

async function expectActionsAboveContent(container: Locator, heading: Locator, names: readonly string[]): Promise<void> {
  await expect(heading).toBeVisible();
  const headingBounds = await heading.boundingBox();
  expect(headingBounds).not.toBeNull();
  for (const name of names) {
    const button = container.getByRole("button", { name, exact: true });
    await expect(button).toBeVisible();
    const bounds = await button.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.y + bounds!.height, `${name} overlaps the first heading`).toBeLessThanOrEqual(headingBounds!.y);
  }
}

/** The buttons stand on one line, all the same size and close to each other, and none is over `text`. */
async function expectOneLine(container: Locator, names: readonly string[], text: Locator): Promise<void> {
  const boxes = await Promise.all(names.map(async (name) => {
    const bounds = await container.getByRole("button", { name, exact: true }).boundingBox();
    if (!bounds) throw new Error(`${name} must be on screen`);
    return bounds;
  }));
  const textBounds = await text.boundingBox();
  if (!textBounds) throw new Error("the text beside the buttons must be on screen");
  const [first] = boxes;
  expect(textBounds.x + textBounds.width).toBeLessThanOrEqual(first.x);
  for (const [index, box] of boxes.entries()) {
    expect(Math.abs(box.y - first.y), `${names[index]} is out of line`).toBeLessThanOrEqual(1);
    expect(Math.abs(box.width - first.width), `${names[index]} has another width`).toBeLessThanOrEqual(1);
    expect(Math.abs(box.height - first.height), `${names[index]} has another height`).toBeLessThanOrEqual(1);
    if (index > 0) expect(Math.abs(box.x - boxes[index - 1].x - boxes[index - 1].width - ACTION_GAP_PX)).toBeLessThanOrEqual(1);
  }
}

/** The button that closes a fullscreen content stands over it, never on it. */
async function expectCloseClearOf(content: Locator, close: Locator): Promise<void> {
  const [contentBounds, closeBounds] = await Promise.all([content.boundingBox(), close.boundingBox()]);
  if (!contentBounds || !closeBounds) throw new Error("the content and its close button must be on screen");
  expect(closeBounds.y + closeBounds.height).toBeLessThanOrEqual(contentBounds.y);
}

async function expectNoOverflow(container: Locator): Promise<void> {
  expect(await container.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
}

async function openFocus(page: Page): Promise<Locator> {
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  if (await menu.isVisible()) await menu.click();
  await page.locator('button[aria-label="Focus mode"]:visible').click();
  return page.getByRole("dialog", { name: "Focus mode", exact: true });
}

test.beforeEach(async ({ page }) => {
  await page.route("https://example.com/**", route => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="gray"/></svg>',
  }));
});

for (const width of [280, 320, 344, 390, 768, 1280]) {
  test(`Markdown actions reserve space in document, fullscreen and focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
    for (const document of DOCUMENTS) {
      await test.step(document.title, async () => {
        await page.goto(`/?menu=en&id=${document.id}&theme=aurora-dark&modetheme=dark`, { waitUntil: "domcontentloaded" });
        const main = page.getByRole("main");
        const heading = main.getByRole("article").getByRole("heading", { name: document.title, exact: true });
        await expectActionsAboveContent(main, heading, DOCUMENT_ACTIONS);
        await expect(main.getByRole("navigation", { name: "Table of contents", exact: true })).toHaveCount(document.guideCount);
        await expectNoOverflow(page.locator("html"));
        await heading.scrollIntoViewIfNeeded();
        await page.screenshot({ path: test.info().outputPath(`document-${document.id}.png`) });

        await main.getByRole("button", { name: "Show menu", exact: true }).click();
        const fullscreen = page.getByRole("dialog").filter({ has: page.getByRole("heading", { name: document.title, exact: true }) });
        await expectActionsAboveContent(fullscreen, fullscreen.getByRole("heading", { name: document.title, exact: true }), SOURCE_ACTIONS);
        await expectNoOverflow(fullscreen);
        if (width <= 1024) {
          await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
          const bar = fullscreen.getByRole("button", { name: "Copy markdown" }).locator("..");
          await expect(bar).toHaveCSS("justify-content", "flex-end");
        }
        await expectCloseClearOf(fullscreen.getByRole("article"), fullscreen.getByRole("button", { name: "Close", exact: true }));
        await fullscreen.getByRole("button", { name: "Close", exact: true }).click();

        const focus = await openFocus(page);
        await expectActionsAboveContent(focus, focus.getByRole("heading", { name: document.title, exact: true }), SOURCE_ACTIONS);
        await expectOneLine(focus, [...SOURCE_ACTIONS, "Close"], focus.getByRole("strong").first());
        await expectNoOverflow(focus);
        await page.screenshot({ path: test.info().outputPath(`focus-${document.id}.png`) });
        await page.keyboard.press("Escape");
        await expect(focus).toBeHidden();
      });
    }
  });
}
