import { expect, test, type Locator, type Page } from "@playwright/test";
import { act, barOf, documentation, done, onBarOf, openStudioAt, overflow } from "./helpers/studio";

/** A page that shows one document, which the tests write anew. */
const PAGE = "?menu=en&lang=en&id=2";
const TEXT = "Text";
const CENTERED = "<p align=\"center\">\n  <b>Hello</b> from HTML\n</p>";
const FOLD = "<details>\n<summary>More about it</summary>\n\nFolded text.\n\n</details>";
const TABLE = "| Name | Says |\n| --- | --- |\n| one | two |";
const WIDE_TABLE = ["Monday", "", "work"].map(says => `| ${Array.from({ length: 7 }, () => says || "---").join(" | ")} |`).join("\n");
/** The least a column of a table has for its words to be read, in pixels: some eight letters. */
const READABLE_COLUMN_PX = 60;
const DIAGRAM = "```mermaid\ngraph TD\n  A[Start] --> B[End]\n```";

const article = (page: Page): Locator => documentation(page).locator("[data-markdown]").first();
const source = (page: Page): Locator => article(page).locator("pre[data-source] code");
const texts = (page: Page): Locator => article(page).locator("p[data-block]");

/** Opens the studio with a document written in its content editor, ready to be edited where it is drawn. */
async function openWith(page: Page, isMobile: boolean, markdown: string): Promise<void> {
  await openStudioAt(page, PAGE);
  await act(page, "Content", isMobile);
  const field = page.getByRole("textbox", { name: TEXT, exact: true });
  await field.fill(markdown);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(done(page, "Saved")).toBeVisible();
  await expect(field).toBeHidden();
  await act(page, "Edit by click", isMobile);
}

/** Whether nothing the editing puts on the page is wider than the window. */
async function expectInsideTheWindow(page: Page): Promise<void> {
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  const bar = await page.locator("[data-in-place-bar] [role=toolbar]").boundingBox();
  const { width } = page.viewportSize() ?? { width: 0 };
  expect(bar?.x ?? 0).toBeGreaterThanOrEqual(-1);
  expect((bar?.x ?? 0) + (bar?.width ?? 0)).toBeLessThanOrEqual(width + 1);
}

/** Whether the bar leaves all of what is written to be seen: on a small screen it stands at the end of the window. */
async function expectNothingUnderTheBar(page: Page, written: Locator): Promise<void> {
  const [box, bar] = [await written.boundingBox(), await page.locator("[data-in-place-bar] [role=toolbar]").boundingBox()];
  if (!box || !bar) throw new Error("Nothing is being written on the page.");
  expect(box.y + box.height <= bar.y + 1 || bar.y + bar.height <= box.y + 1).toBe(true);
}

test("writes a piece of HTML as its source, drawn again as it is written", async ({ page, isMobile }) => {
  await openWith(page, Boolean(isMobile), `# Page\n\n${CENTERED}\n\nAfter it.\n`);
  const drawn = article(page).locator("p[align]");
  await drawn.getByText("from HTML").click();
  await expect(source(page)).toBeFocused();
  await expect(source(page)).toHaveText(CENTERED);
  await expectInsideTheWindow(page);
  await expectNothingUnderTheBar(page, source(page));

  const bar = barOf(page, TEXT);
  await expect(bar.getByRole("button", { name: "Bold", exact: true })).toBeHidden();
  await expect(bar.getByRole("button", { name: "Alignment: Center", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("<p>One more</p>");
  await expect(article(page).getByText("One more", { exact: true })).toBeVisible();
  await expect(source(page)).toBeFocused();
  await bar.getByRole("button", { name: "Alignment: Right", exact: true }).click();
  await expect(article(page).locator("p[align=right] b")).toHaveText("Hello");

  await page.keyboard.press("Escape");
  await expect(bar).toBeHidden();
  await expect(source(page)).toBeHidden();
  await page.keyboard.press("Control+z");
  await expect(article(page).locator("p[align=center] b")).toHaveText("Hello");
  await expect(article(page).getByText("One more", { exact: true })).toBeHidden();
});

test("unfolds a part that is pressed, and moves it with what it holds", async ({ page, isMobile }) => {
  await openWith(page, Boolean(isMobile), `First text.\n\n${FOLD}\n\nLast text.\n`);
  const fold = article(page).locator("details");
  await fold.locator("summary").click();
  await expect(fold).toHaveAttribute("open", "");
  await expect(source(page)).toBeFocused();
  await onBarOf(page, TEXT, "Move down");
  await page.keyboard.press("Escape");
  await expect(fold.locator("p")).toHaveText("Folded text.");
  await expect(article(page).locator("p:has(+ details)")).toHaveText("Last text.");
});

test("reaches a line across the page, moves it, goes on after it and deletes it", async ({ page, isMobile }) => {
  await openWith(page, Boolean(isMobile), "First text.\n\n---\n\nLast text.\n");
  const line = article(page).locator("hr");
  await line.click();
  await expect(line).toBeFocused();
  await expectInsideTheWindow(page);
  await onBarOf(page, TEXT, "Move down");
  await expect(line).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.type("After the line.");
  await page.keyboard.press("Escape");
  await expect(texts(page)).toHaveText(["First text.", "Last text.", "After the line."]);
  await expect(article(page).locator("hr + p")).toHaveText("After the line.");

  await line.click();
  await page.keyboard.press("Delete");
  await expect(line).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(texts(page)).toHaveText(["First text.", "Last text.", "After the line."]);
});

test("adds a table that goes when nothing is written in it, and ends one with Enter", async ({ page, isMobile }) => {
  await openWith(page, Boolean(isMobile), `First text.\n\n${TABLE}\n`);
  const tables = article(page).locator("table");
  await texts(page).first().click();
  await onBarOf(page, TEXT, "Add after");
  await page.getByRole("dialog", { name: "Add after", exact: true }).getByRole("button", { name: "Table", exact: true }).click();
  await expect(tables).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(tables).toHaveCount(1);

  await tables.locator("td").last().click();
  await page.keyboard.press("Tab");
  await page.keyboard.type("three");
  await page.keyboard.press("Tab");
  await page.keyboard.type("four");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.type("After the table.");
  await page.keyboard.press("Escape");
  await expect(tables.locator("tr")).toHaveCount(3);
  await expect(tables.locator("tr").last().locator("td")).toHaveText(["three", "four"]);
  await expect(texts(page)).toHaveText(["First text.", "After the table."]);
});

test("keeps the columns of a wide table readable, and moves it sideways in its own place", async ({ page, isMobile }) => {
  await openWith(page, Boolean(isMobile), `First text.\n\n${WIDE_TABLE}\n\nLast text.\n`);
  const table = article(page).locator("table");
  const cell = table.locator("td").first();
  await cell.click();
  await expect(barOf(page, TEXT)).toBeVisible();
  await expectInsideTheWindow(page);
  expect((await cell.boundingBox())?.width).toBeGreaterThanOrEqual(READABLE_COLUMN_PX);
  const { given, needed } = await table.evaluate(element => ({ given: element.clientWidth, needed: element.scrollWidth }));
  expect(needed > given).toBe(Boolean(isMobile));
});

test("writes the program of a drawing that is pressed, and only moves one that is dragged", async ({ page, isMobile }) => {
  await openWith(page, Boolean(isMobile), `First text.\n\n${DIAGRAM}\n`);
  const picture = article(page).locator("[data-markdown-diagram-image]");
  await expect(picture.locator("svg")).toBeVisible({ timeout: 30_000 });
  await picture.scrollIntoViewIfNeeded();
  const box = await picture.boundingBox();
  if (!box) throw new Error("The drawing has no place on the page.");
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  if (!isMobile) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 60, y + 20, { steps: 4 });
    await page.mouse.up();
    await expect(barOf(page, TEXT)).toBeHidden();
  }
  await page.mouse.click(x, y);
  await expect(barOf(page, TEXT)).toBeVisible();
  const program = article(page).locator("details pre");
  await expect(program).toBeVisible();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("  B --> C[Written here]");
  await page.keyboard.press("Escape");
  await expect(picture.getByText("Written here")).toBeVisible({ timeout: 30_000 });
});

test("goes through the texts of a page with a key, each written where it is", async ({ page, isMobile }) => {
  // The key is of a keyboard: what a phone writes with has none.
  test.skip(Boolean(isMobile), "a phone has no such key");
  await openWith(page, false, "# Page\n\nFirst text.\n\nLast text.\n");
  const written = page.locator("[data-writing]");
  const said: string[] = [];
  for (let step = 0; step < 6; step++) {
    await page.keyboard.press("F2");
    said.push(await written.innerText());
  }
  // The last one stays open: nothing comes after it.
  expect(said.slice(-4)).toEqual(["Page", "First text.", "Last text.", "Last text."]);
  await page.keyboard.press("Shift+F2");
  await page.keyboard.type(" Written with keys.");
  await page.keyboard.press("F2");
  await page.keyboard.press("Escape");
  await expect(texts(page)).toHaveText(["First text. Written with keys.", "Last text."]);
});
