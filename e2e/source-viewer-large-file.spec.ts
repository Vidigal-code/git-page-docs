import { expect, test, type Page } from "@playwright/test";

const TREE_URL = "https://api.github.com/repos/Vidigal-code/git-page-docs/git/trees/main?recursive=1";
const BUNDLE_URL = "https://raw.githubusercontent.com/Vidigal-code/git-page-docs/main/bundle.min.js";
const READY_TIMEOUT_MS = 45_000;
const MAX_OVERFLOW_PX = 2;
/** Rows a screen can hold with the margin kept around it; a file never has more than this in the page. */
const MAX_ROWS_IN_PAGE = 200;
const SHORT_LINES = 1300;
const LONG_LINE_CHARACTERS = 190_000;
const MODULE_FILES = 3000;
const RESULTS_PAGE = 200;

/** A minified bundle: many short lines and one line no screen can lay out at once. */
function bundle(): string {
  const lines = Array.from({ length: SHORT_LINES }, (_, index) => `var value${index}=${index};`);
  lines.push(`var payload="${"ab".repeat(LONG_LINE_CHARACTERS / 2)}";`, "var last=true;");
  return lines.join("\n");
}

async function mockRepository(page: Page): Promise<void> {
  const body = bundle();
  const modules = Array.from({ length: MODULE_FILES }, (_, index) => ({ path: `src/module-${String(index).padStart(4, "0")}.ts`, type: "blob", size: 10 }));
  await page.route(TREE_URL, (route) => route.fulfill({
    json: { tree: [{ path: "bundle.min.js", type: "blob", size: body.length }, { path: "src", type: "tree" }, ...modules] },
  }));
  await page.route(BUNDLE_URL, (route) => route.fulfill({ contentType: "text/plain; charset=utf-8", body }));
}

test("a minified bundle with a line of 190 thousand characters opens, scrolls to its end and never fills the page with rows", async ({ page }) => {
  await mockRepository(page);
  await page.goto("/source-viewer/?theme=vscode-dark&modetheme=dark");
  const main = page.getByRole("main");
  await main.getByRole("table", { name: "Files" }).getByRole("button", { name: "bundle.min.js" }).click({ timeout: READY_TIMEOUT_MS });

  const rows = page.getByTestId("code-row");
  await expect(rows.first()).toContainText("var value0=0;", { timeout: READY_TIMEOUT_MS });
  expect(await rows.count()).toBeLessThanOrEqual(MAX_ROWS_IN_PAGE);

  const scroller = page.getByTestId("code-scroll");
  await scroller.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect(rows.last()).toContainText("var last=true;");
  await expect(rows.last().locator("[data-line-number]")).toHaveText(String(SHORT_LINES + 2));
  expect(await rows.count()).toBeLessThanOrEqual(MAX_ROWS_IN_PAGE);

  // Every character of the long line is on a row: the last stretch of it ends the statement.
  await expect(page.getByTestId("code-row").filter({ hasText: 'ab";' })).toHaveCount(1);
  const widest = await rows.evaluateAll((elements) => Math.max(...elements.map((element) => element.querySelector("[data-line-text]")?.textContent?.length ?? 0)));
  expect(widest).toBeLessThanOrEqual(1000);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
});

test("a search over thousands of files draws its first results and more on request", async ({ page }) => {
  await mockRepository(page);
  await page.goto("/source-viewer/?theme=vscode-dark&modetheme=dark");
  const main = page.getByRole("main");
  await expect(main.getByRole("table", { name: "Files" })).toBeVisible({ timeout: READY_TIMEOUT_MS });
  const toggle = page.getByRole("button", { name: "Files", exact: true });
  if (await toggle.isVisible()) await toggle.click();

  const tree = page.getByRole("complementary", { name: "Files" });
  await tree.getByRole("textbox", { name: "Filter files" }).fill("module");
  const results = tree.getByRole("button", { name: /^src\/module-/ });
  await expect(results).toHaveCount(RESULTS_PAGE);
  await expect(tree.getByText(`${RESULTS_PAGE} / ${MODULE_FILES}`)).toBeVisible();

  await tree.getByRole("button", { name: "Show more results" }).click();
  await expect(results).toHaveCount(RESULTS_PAGE * 2);

  await tree.getByRole("textbox", { name: "Filter files" }).fill("module-2999");
  await expect(results).toHaveCount(1);
  await expect(tree.getByRole("button", { name: "Show more results" })).toHaveCount(0);
});
