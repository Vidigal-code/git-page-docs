import { expect, test, type Locator, type Page } from "@playwright/test";
import { act, barOf, documentation, done, expectCentered, leavePart, onBarOf, openOptions, openStudioAt, overflow } from "./helpers/studio";

/** A page with a guide, a list and headings; and one with tables and programs. */
const OVERVIEW = "?menu=en&lang=en&id=2";
const CONFIGURATION = "?menu=en&lang=en&id=13";
const CONTAINER_STYLES = ["classic", "modern"] as const;
const SIDES = ["Left", "Center", "Right"] as const;
/** Room for rounding when two edges are compared, in pixels. */
const EDGE_TOLERANCE = 1.5;
const TEXT = "Text";
const GUIDE = "Guide of the document";

const article = (page: Page): Locator => documentation(page).locator("[data-markdown]").first();

/** Whether everything the editing puts on the page is inside of the window. */
async function expectInsideTheWindow(page: Page): Promise<void> {
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  const outside = await page.evaluate(() => [...document.querySelectorAll("[data-in-place-bar] *, dialog[open], dialog[open] *")]
    .map(element => ({ name: element.getAttribute("aria-label") ?? element.className, box: element.getBoundingClientRect() }))
    .filter(({ box }) => box.width > 0 && (box.left < -1 || box.right > innerWidth + 1))
    .map(({ name }) => name));
  expect(outside).toEqual([]);
}

/** Presses the edge of the container that is being read: what it shows is not under it. */
async function pressContainer(page: Page): Promise<void> {
  await documentation(page).locator("[data-container] + *").first().click({ position: { x: 4, y: 4 } });
}

test("writes a text where the page draws it, starts another with Enter, and undoes all of it at once", async ({ page }) => {
  await openStudioAt(page, OVERVIEW);
  const paragraphs = article(page).locator("p[data-block]");
  const before = await paragraphs.first().innerText();
  await paragraphs.first().click();
  const bar = barOf(page, TEXT);
  await expect(bar).toBeVisible();
  await expectInsideTheWindow(page);

  await page.keyboard.press("Control+End");
  await page.keyboard.type(" Written right here.");
  await bar.getByRole("button", { name: "Alignment: Center", exact: true }).click();
  await page.keyboard.press("Enter");
  await page.keyboard.type("One more paragraph");
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.type("in two lines.");
  await bar.getByRole("button", { name: "Done", exact: true }).click();
  await expect(bar).toBeHidden();

  const written = paragraphs.filter({ hasText: "Written right here." });
  await expect(written).toHaveCSS("text-align", /center/);
  await expect(paragraphs.filter({ hasText: "One more paragraph" }).locator("br")).toHaveCount(1);
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  await page.keyboard.press("Control+z");
  await expect(written).toBeHidden();
  await expect(paragraphs.first()).toHaveText(before);
});

test("goes on in a list with Enter, and leaves it from an item with nothing", async ({ page }) => {
  await openStudioAt(page, OVERVIEW);
  const items = article(page).locator("li");
  const count = await items.count();
  await items.first().locator("[data-block]").or(items.first()).first().click();
  await expect(barOf(page, TEXT)).toBeVisible();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("A new item");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.type("A text between two lists");
  await page.keyboard.press("Escape");
  await expect(items).toHaveCount(count + 1);
  await expect(items.nth(1)).toHaveText("A new item");
  await expect(article(page).locator("p[data-block]").filter({ hasText: "A text between two lists" })).toBeVisible();
});

test("writes in the cells of a table and in a program, which keeps its colors", async ({ page }) => {
  await openStudioAt(page, CONFIGURATION);
  const table = article(page).locator("table").first();
  const rows = await table.locator("tr").count();
  const [first, second] = [table.locator("td").first(), table.locator("td").nth(1)];
  await first.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.type(" cell");
  // The next cell opens with all it says chosen, to be written over.
  await page.keyboard.press("Tab");
  await page.keyboard.type("Said anew");
  await page.keyboard.press("Escape");
  await expect(first).toHaveText(/ cell$/);
  await expect(second).toHaveText("Said anew");
  await expect(table.locator("tr")).toHaveCount(rows);

  const program = article(page).locator("pre").first();
  await program.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("// one more line");
  await page.keyboard.press("Escape");
  await expect(program).toContainText("// one more line");
  await expect.poll(() => program.locator("span").count()).toBeGreaterThan(1);
});

test("makes a link of what is chosen, and says which addresses it cannot open", async ({ page }) => {
  await openStudioAt(page, OVERVIEW);
  const heading = article(page).locator("h2[data-block]").first();
  const said = await heading.innerText();
  await heading.click();
  await page.keyboard.press("Control+a");
  await onBarOf(page, TEXT, "Link");
  const dialog = page.getByRole("dialog", { name: "Link", exact: true });
  await expectCentered(page, dialog);
  const address = dialog.getByRole("textbox", { name: "Address", exact: true });
  await address.fill("javascript:alert(1)");
  await dialog.getByRole("button", { name: "Done", exact: true }).click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await address.fill("https://example.com/");
  await dialog.getByRole("button", { name: "Done", exact: true }).click();
  await expect(dialog).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(heading.getByRole("link", { name: said, exact: true })).toHaveAttribute("href", "https://example.com/");
});

/** How far the texts of the entries of the guide stand from each side of its box, and their middle from its middle. */
const guideRooms = (guide: Locator): Promise<{ left: number; right: number; off: number }> => guide.evaluate((box) => {
  const { borderLeftWidth, borderRightWidth } = getComputedStyle(box);
  const { left, right } = box.getBoundingClientRect();
  const texts = [...box.querySelectorAll("a")].map((entry) => {
    const range = document.createRange();
    range.selectNodeContents(entry);
    return range.getBoundingClientRect();
  });
  return {
    left: Math.min(...texts.map(text => text.left)) - left - Number.parseFloat(borderLeftWidth),
    right: right - Number.parseFloat(borderRightWidth) - Math.max(...texts.map(text => text.right)),
    off: Math.max(...texts.map(text => Math.abs((text.left + text.right) / 2 - (left + right) / 2))),
  };
});
/** The room of the scroll bar, which stands at one side of the entries. */
const SCROLL_BAR_ROOM = 4;

for (const style of CONTAINER_STYLES) {
  test(`moves the guide, sets its entries at each side and chooses what it lists, in the ${style} style`, async ({ page, isMobile }) => {
    await openStudioAt(page, `${OVERVIEW}&containerMode=${style}`);
    const guide = documentation(page).locator("[data-part=guide]");
    await guide.click({ position: { x: 6, y: 6 } });
    const panel = await openOptions(page, GUIDE, isMobile);
    await expectInsideTheWindow(page);

    // The entries at the end stand as far from it as the ones at the start do from theirs.
    const rooms: Record<string, Awaited<ReturnType<typeof guideRooms>>> = {};
    for (const side of SIDES) {
      const choice = panel.getByRole("button", { name: `Alignment of the text: ${side}`, exact: true });
      await choice.click();
      await expect(choice).toHaveAttribute("aria-pressed", "true");
      await expect(guide).toHaveAttribute("data-alignment", side.toLowerCase());
      rooms[side] = await guideRooms(guide);
    }
    expect(rooms.Center.off).toBeLessThanOrEqual(EDGE_TOLERANCE);
    expect(Math.abs(rooms.Left.left - rooms.Right.right)).toBeLessThanOrEqual(SCROLL_BAR_ROOM + EDGE_TOLERANCE);

    for (const [choice, position] of [["Left", "left"], ["Above the text", "center"], ["Right", "right"]]) {
      await panel.getByRole("button", { name: `Position: ${choice}`, exact: true }).click();
      await expect(guide).toHaveAttribute("data-position", position);
      expect(await overflow(page)).toBeLessThanOrEqual(1);
    }

    // The tags choose which texts are entries, and each entry is left out alone.
    const entries = guide.getByRole("link");
    const all = await entries.count();
    const [first] = await entries.allInnerTexts();
    await panel.getByRole("switch", { name: `H1 · ${first}`, exact: true }).click();
    await expect(entries).toHaveCount(all - 1);
    await panel.getByRole("button", { name: /^h2/ }).click();
    await expect.poll(() => entries.count()).toBeLessThan(all - 1);
    await leavePart(page, GUIDE, panel);
  });
}

test("adds a button that leads to a point of the page, to another page and to an address, opened as it says", async ({ page, context, isMobile }) => {
  const ADDRESS = "https://example.com/";
  await context.route(`${ADDRESS}**`, route => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Inside</title><h1>Inside the page</h1>" }));
  await openStudioAt(page, OVERVIEW);
  await pressContainer(page);
  const container = "Text (Markdown): Project overview";
  await onBarOf(page, container, "Add a button");
  const name = "Button";
  const panel = isMobile ? page.getByRole("dialog", { name: `Options: ${name}`, exact: true }) : page.getByRole("region", { name: `Options: ${name}`, exact: true });
  await expect(panel).toBeVisible();
  await expectInsideTheWindow(page);
  const button = documentation(page).locator("[data-part=buttons]");
  const choose = async (label: string, option: string): Promise<void> => {
    await panel.getByRole("combobox", { name: label, exact: true }).selectOption({ label: option });
  };
  await panel.getByRole("textbox", { name: "Text", exact: true }).fill("Go there");
  await expect(button).toHaveText("Go there");

  // What it leads to is an address of the site itself, for who opens it in another tab.
  await choose("Leads to", "A point on this page");
  await expect(button).toHaveAttribute("href", /^#.+/);
  await choose("Leads to", "A page");
  await choose("Page", "Getting Started · md 1");
  await expect(button).toHaveAttribute("href", /[?&]id=1(?:&|$)/);

  await choose("Leads to", "An address");
  // Half of an address is no address: it counts once it is written.
  await panel.getByRole("textbox", { name: "Address", exact: true }).fill(ADDRESS);
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("href", ADDRESS);
  await expect(button).toHaveAttribute("target", "_blank");
  await expect(button).toHaveAttribute("rel", /noopener/);
  await choose("Opens", "Inside the page");
  await leavePart(page, name, panel);

  // With the editing turned off the button is its reader's: the address opens inside the page.
  await act(page, "Edit by click", isMobile);
  await button.click();
  await expect(documentation(page).frameLocator(`iframe[src="${ADDRESS}"]`).getByRole("heading", { name: "Inside the page" })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("sets previous and next at a side with another icon, hides them and shows them again", async ({ page, isMobile }) => {
  await openStudioAt(page, OVERVIEW);
  const navigation = documentation(page).locator("[data-part=documentNavigation]");
  const name = "Previous and next";
  await navigation.scrollIntoViewIfNeeded();
  await navigation.click();
  const bar = barOf(page, name);
  await expect(bar).toBeVisible();
  await bar.getByRole("button", { name: "Alignment: Right", exact: true }).click();
  await expect(navigation).toHaveCSS("justify-content", /end|right/);
  await bar.getByRole("button", { name: "Hide", exact: true }).click();
  await expect(navigation).toHaveCount(0);
  await expect(done(page, "What is shown")).toBeVisible();
  await expect(bar).toBeHidden();

  // It is turned on again where everything that is shown is listed.
  await pressContainer(page);
  await onBarOf(page, "Text (Markdown): Project overview", "What is shown");
  const title = /^What is shown/;
  const list = isMobile ? page.getByRole("dialog", { name: title }) : page.getByRole("region", { name: title });
  await expect(list).toBeVisible();
  await expectInsideTheWindow(page);
  await list.getByRole("switch", { name, exact: true }).click();
  await expect(navigation).toHaveCount(1);
  if (isMobile) return;

  // The list stands beside the page, and the keys of the studio go on working while it is open.
  await page.keyboard.press("Control+z");
  await expect(navigation).toHaveCount(0);
  await expect(list.getByRole("switch", { name, exact: true })).not.toBeChecked();
  await page.keyboard.press("Control+Shift+z");
  await expect(navigation).toHaveCount(1);
  await expect(list).toBeVisible();
});

test("changes a title for this page or for every page, and opens its options at the center of a small screen", async ({ page, isMobile }) => {
  await openStudioAt(page, OVERVIEW);
  const title = documentation(page).locator("[data-part=title]");
  await title.click();
  const panel = await openOptions(page, "Title", isMobile);
  if (isMobile) await expectCentered(page, panel);
  await expectInsideTheWindow(page);
  await panel.getByRole("button", { name: "Every page", exact: true }).click();
  await panel.getByRole("button", { name: "Alignment: Right", exact: true }).click();
  await expect(title).toHaveCSS("text-align", /right|end/);
  await leavePart(page, "Title", panel);

  // Every page follows, the ones that are opened later too.
  await page.evaluate(() => window.history.pushState(null, "", "?menu=en&lang=en&id=1"));
  await expect(title).toHaveText("Getting Started");
  await expect(title).toHaveCSS("text-align", /right|end/);
});

test("refuses a measure that would break the page, with the limits of it, and draws one that fits", async ({ page, isMobile }) => {
  await openStudioAt(page, OVERVIEW);
  await documentation(page).locator("[data-part=title]").click();
  const panel = await openOptions(page, "Title", isMobile);
  await panel.getByRole("button", { name: "All options", exact: true }).click();
  const editor = page.getByRole("dialog", { name: "Text (Markdown): Project overview", exact: true });
  await expect(editor).toBeVisible();
  await editor.getByRole("searchbox").fill("marginTop");
  const margin = editor.getByRole("textbox", { name: /marginTop$/ }).first();
  const save = editor.getByRole("button", { name: "Save", exact: true });
  await margin.fill("900px");
  await expect(editor.getByRole("alert")).toContainText(/marginTop.*px/);
  await expect(save).toBeDisabled();
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await margin.fill("40px");
  await expect(editor.getByRole("alert")).toBeHidden();
  await expect(save).toBeEnabled();
  await save.click();
  await expect(editor).toBeHidden();
});
