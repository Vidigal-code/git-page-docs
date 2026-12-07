import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { DIAGRAM_MARKDOWN, DIAGRAM_ROUTE_ID, FLOWCHART_SOURCE } from "./fixtures/markdown-diagrams";

const RENDER_TIMEOUT_MS = 30_000;

test("renders a real Mermaid flowchart in Markdown with readable source and no page overflow", async ({ page }) => {
  await page.goto(`/?menu=en&id=${DIAGRAM_ROUTE_ID}&theme=github-light&modetheme=light`);
  const markdown = page.getByRole("heading", { name: "Diagram rendering", exact: true }).locator("..");
  const diagram = markdown.locator("svg").filter({ has: page.locator("title", { hasText: "Documentation delivery" }) });
  await expect(diagram).toBeVisible({ timeout: RENDER_TIMEOUT_MS });
  await expect(diagram).toContainText("Published docs");
  await expect(markdown.getByText("The paragraph after the diagram remains readable.", { exact: true })).toBeVisible();
  await markdown.getByText("Mermaid", { exact: true }).click();
  const source = markdown.locator("code.language-mermaid");
  await expect(source).toBeVisible();
  expect(await source.textContent()).toBe(`${FLOWCHART_SOURCE}\n`);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await markdown.screenshot({ path: test.info().outputPath("mermaid-document.png") });
});

test("diagrams remain available in focus and fullscreen while downloads keep the original Markdown", async ({ page, isMobile }) => {
  await page.goto(`/?menu=en&id=${DIAGRAM_ROUTE_ID}&theme=github-dark&modetheme=dark`);
  const title = page.getByRole("heading", { name: "Diagram rendering", exact: true });
  const diagramTitle = page.locator("title", { hasText: "Documentation delivery" });
  await expect(title.locator("..").locator("svg").filter({ has: diagramTitle })).toBeVisible({ timeout: RENDER_TIMEOUT_MS });
  const article = page.getByRole("article").filter({ has: title });
  const downloaded = page.waitForEvent("download");
  await article.getByTestId("md-download").click();
  const download = await downloaded;
  const downloadPath = await download.path();
  expect(downloadPath).not.toBeNull();
  expect(await readFile(downloadPath!, "utf8")).toBe(DIAGRAM_MARKDOWN);

  if (isMobile) await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.locator('button[aria-label="Focus mode"]:visible').click();
  const focus = page.getByRole("dialog", { name: "Focus mode", exact: true });
  await expect(focus.locator("svg").filter({ has: diagramTitle })).toBeVisible();
  await focus.screenshot({ path: test.info().outputPath("mermaid-focus.png") });
  await page.keyboard.press("Escape");
  await article.locator("..").getByRole("button", { name: "Show menu", exact: true }).click();
  const fullscreen = page.getByRole("dialog").filter({ has: title });
  await expect(fullscreen.locator("svg").filter({ has: diagramTitle })).toBeVisible();
  await fullscreen.screenshot({ path: test.info().outputPath("mermaid-fullscreen.png") });
});

test("the wheel scrolls the page with the pointer over a code block or a diagram", async ({ page, isMobile }) => {
  test.skip(isMobile, "wheel scrolling is a pointer-device behavior");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?menu=en&id=45");
  const main = page.getByRole("main");
  for (const selector of ["pre", "[data-markdown-diagram-image]"]) {
    const block = main.locator(selector).first();
    await expect(block).toBeVisible({ timeout: 30_000 });
    await block.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const box = await block.boundingBox();
    if (!box) throw new Error(`${selector} must be laid out`);
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height / 2, 60));
    await page.mouse.wheel(0, 300);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 100);
  }
});
