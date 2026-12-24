import { expect, test, type Locator, type Page } from "@playwright/test";
import { act, documentation, openStudioAt, overflow } from "./helpers/studio";

const START = "?menu=en&lang=en&id=1";
/** The colors a theme is given, as the browser says them to the style sheets. */
const PRIMARY = "#ff3366";
const BACKGROUND = "#06131f";
const SUCCESS = "#00d084";
/** The same color as the browser says it back. */
const DRAWN_SUCCESS = "rgb(0, 208, 132)";

interface DrawnTheme {
  id: string | null;
  mode: string | null;
  primary: string;
  background: string;
}

/** The theme the documentation is drawn with. */
const drawnTheme = (page: Page): Promise<DrawnTheme> => documentation(page).locator("[data-container-mode]").first().evaluate((site) => {
  const { searchParams } = new URL(window.location.href);
  const style = getComputedStyle(site);
  const read = (name: string): string => style.getPropertyValue(name).trim();
  return { id: searchParams.get("theme"), mode: searchParams.get("modetheme"), primary: read("--primary"), background: read("--background") };
});

/** Makes a theme called "Ocean" for each mode, and gives the editor it opens. */
async function makeTheme(page: Page, isMobile: boolean): Promise<Locator> {
  await act(page, "Themes", isMobile);
  await page.getByRole("dialog", { name: "Themes of the site", exact: true }).getByRole("button", { name: "New theme", exact: true }).click();
  const fresh = page.getByRole("dialog", { name: "New theme", exact: true });
  await fresh.getByRole("textbox", { name: "Name of the theme", exact: true }).fill("Ocean");
  await fresh.getByRole("button", { name: "Create", exact: true }).click();
  const editor = page.getByRole("dialog", { name: /^Theme: Ocean/ });
  await expect(editor).toBeVisible();
  return editor;
}

/** Opens one of the parts a theme is edited in: tabs where there is room for them, and a list on a small screen. */
async function openPartOf(editor: Locator, name: string, isMobile: boolean): Promise<void> {
  if (isMobile) await editor.getByRole("combobox", { name: "Parts of the theme", exact: true }).selectOption({ label: name });
  else await editor.getByRole("tab", { name, exact: true }).click();
}

test("draws a theme from the moment it is made, with each change of it, and keeps it once it is saved", async ({ page, isMobile }) => {
  await openStudioAt(page, START);
  const editor = await makeTheme(page, isMobile);
  await expect(page).toHaveURL(/[?&]theme=ocean-dark(?:&|$)/);

  // A color is drawn as it is written, with nothing saved yet.
  await editor.getByRole("textbox", { name: "colors › primary", exact: true }).fill(PRIMARY);
  await editor.getByRole("textbox", { name: "colors › background", exact: true }).fill(BACKGROUND);
  await expect.poll(() => drawnTheme(page)).toMatchObject({ id: "ocean-dark", primary: PRIMARY, background: BACKGROUND });
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor).toBeHidden();
  await expect.poll(() => drawnTheme(page)).toMatchObject({ id: "ocean-dark", primary: PRIMARY, background: BACKGROUND });

  // It is the theme the site starts with from now on, for who opens it with no theme in the address.
  await openStudioAt(page, "?menu=en&lang=en&id=2");
  await expect.poll(() => drawnTheme(page)).toMatchObject({ primary: PRIMARY, background: BACKGROUND });
});

test("goes back to the theme that was drawn when the changes of one are cancelled", async ({ page, isMobile }) => {
  await openStudioAt(page, START);
  const editor = await makeTheme(page, isMobile);
  await expect.poll(() => drawnTheme(page)).toMatchObject({ id: "ocean-dark" });
  const made = await drawnTheme(page);
  await editor.getByRole("textbox", { name: "colors › primary", exact: true }).fill(PRIMARY);
  await expect.poll(() => drawnTheme(page)).toMatchObject({ primary: PRIMARY });
  await editor.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(editor).toBeHidden();
  await expect.poll(() => drawnTheme(page)).toEqual(made);
});

test("says in the color a theme has for it that something went well", async ({ page, context, isMobile }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openStudioAt(page, START);
  const editor = await makeTheme(page, isMobile);
  await editor.getByRole("textbox", { name: "colors › success", exact: true }).fill(SUCCESS);
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor).toBeHidden();

  // With the editing off, the page is used as its reader uses it.
  await act(page, "Edit by click", isMobile);
  const copy = documentation(page).getByTestId("md-copy").first();
  await copy.click();
  await expect(copy).toHaveAttribute("data-done", "");
  await expect(copy).toHaveCSS("color", DRAWN_SUCCESS);

  const program = documentation(page).locator("[data-markdown-copy]").first();
  await program.click();
  await expect(program).toHaveAttribute("data-state", "copied");
  await expect(program).toHaveCSS("color", DRAWN_SUCCESS);
});

test("gives a theme its motion: what moves behind the page and how the containers enter", async ({ page, isMobile }) => {
  await openStudioAt(page, START);
  const editor = await makeTheme(page, isMobile);
  await openPartOf(editor, "Motion", isMobile);
  const background = page.getByTestId("theme-background");
  const count = (): Promise<number> => background.locator("*").count();
  const before = await count();
  await editor.getByRole("button", { name: /: Stars$/ }).click();
  await expect.poll(count).toBeGreaterThan(before);

  // A motion told frame by frame has a list of frames, each with what it says of the shape at that moment.
  await editor.getByRole("button", { name: /: Frame by frame$/ }).first().click();
  await expect(editor.getByText(/frames/).first()).toBeVisible();
  await editor.getByRole("button", { name: "Rise", exact: true }).click();
  await expect.poll(() => documentation(page).locator("[class*=contentContainerWrapper]").first().evaluate(element => getComputedStyle(element).animationName)).not.toBe("none");
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor).toBeHidden();
});
