import { expect, test, type Locator, type Page } from "@playwright/test";

/** The development server builds a page the first time it is asked for. */
const READY_TIMEOUT_MS = 60_000;
/** Room for rounding when a place is compared. */
const TOLERANCE = 1;
const MODES = ["classic", "modern"] as const;

/** How far the last button of a bar stands from the end of the row that holds the bar. */
const roomAfter = (bar: Locator): Promise<number> => bar.evaluate((element) => {
  const row = element.parentElement;
  if (!row) throw new Error("The bar has no row.");
  const style = getComputedStyle(row);
  const end = row.getBoundingClientRect().right - Number.parseFloat(style.paddingRight) - Number.parseFloat(style.borderRightWidth);
  const buttons = Array.from(element.querySelectorAll("button"), button => button.getBoundingClientRect());
  return Math.abs(end - Math.max(...buttons.map(box => box.right)));
});

/** What scrolls up and down: whether the page does, and how many things inside what fills the screen do. */
const verticalScrolling = (page: Page): Promise<{ page: boolean; inside: number }> => page.evaluate(() => {
  const root = document.documentElement;
  const scrolls = (element: Element): boolean =>
    ["auto", "scroll"].includes(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 1;
  return {
    page: getComputedStyle(root).overflowY !== "hidden" && root.scrollHeight > innerHeight + 1,
    inside: Array.from(document.querySelectorAll("dialog[open] *")).filter(scrolls).length,
  };
});

/** Opens the first content of the page over the whole screen. */
async function expand(page: Page): Promise<Locator> {
  await page.getByRole("main").getByRole("button", { name: "Show menu", exact: true }).first().click();
  const expanded = page.getByRole("dialog");
  await expect(expanded).toBeVisible();
  return expanded;
}

for (const mode of MODES) {
  test(`the buttons of a document that fills the screen stand at the end of their row in ${mode} mode`, async ({ page }) => {
    await page.goto(`/?menu=en&lang=en&id=1&containerMode=${mode}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
    const expanded = await expand(page);
    const bar = expanded.getByTestId("md-copy").locator("..");
    expect(await roomAfter(bar)).toBeLessThanOrEqual(TOLERANCE);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(TOLERANCE);
  });

  test(`a document that fills the screen is the only thing that scrolls up and down in ${mode} mode`, async ({ page }) => {
    await page.goto(`/?menu=en&lang=en&id=1&containerMode=${mode}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
    // The page is longer than the screen: it scrolls until something fills the screen over it.
    expect(await verticalScrolling(page)).toEqual({ page: true, inside: 0 });
    const expanded = await expand(page);
    expect(await verticalScrolling(page)).toEqual({ page: false, inside: 1 });
    // No bar of the page is drawn beside the one of what fills the screen.
    expect(await page.evaluate(() => innerWidth - document.documentElement.clientWidth)).toBe(0);
    await expanded.getByRole("button", { name: "Close", exact: true }).click();
    await expect(expanded).toHaveCount(0);
    expect(await verticalScrolling(page)).toEqual({ page: true, inside: 0 });
  });

  test(`the buttons of a program that fills the screen stand at the end of their row in ${mode} mode`, async ({ page }) => {
    await page.goto(`/?menu=en&id=80&containerMode=${mode}`, { waitUntil: "domcontentloaded" });
    const program = page.getByTestId("code-workbench").first();
    await expect(program).toHaveAttribute("data-language", "java", { timeout: READY_TIMEOUT_MS });
    await program.getByTestId("code-edit").locator("..").getByRole("button").last().click();
    const expanded = page.getByRole("dialog").getByTestId("code-workbench");
    await expect(expanded).toBeVisible();
    expect(await roomAfter(expanded.getByTestId("code-edit").locator(".."))).toBeLessThanOrEqual(TOLERANCE);
    expect(await expanded.evaluate(panel => panel.scrollWidth - panel.clientWidth)).toBe(0);
  });
}
