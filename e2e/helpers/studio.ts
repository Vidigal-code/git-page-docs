import { expect, type Locator, type Page } from "@playwright/test";

/** The actions a screen with no room for all of them offers in a dialog of their own. */
const MORE_ACTIONS: ReadonlySet<string> = new Set([
  "Content", "Header", "Footer", "Navigation", "Menu", "Appearance", "Themes", "Settings", "Import", "Export", "Reset", "Clear all",
]);

export const STUDIO_NAME = "Documentation studio";

/** What the studio shows of the documentation: the site itself. */
export const documentation = (page: Page): Locator => page.getByRole("tabpanel", { name: "Documentation", exact: true });
/** What the studio says it did. */
export const done = (page: Page, text: string): Locator => page.getByRole("status").filter({ hasText: text });
/** How much wider than the window the page is, in pixels. */
export const overflow = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/** Opens the studio at an address of it, once what it shows is drawn. */
export async function openStudioAt(page: Page, address = ""): Promise<void> {
  await page.goto(`/create-docs/${address}`, { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("navigation", { name: STUDIO_NAME })).toBeVisible();
  await expect(documentation(page).locator("[data-container]").first()).toBeAttached();
}

/** Presses an action of the bar of the studio, which a small screen keeps in a dialog. */
export async function act(page: Page, name: string, isMobile: boolean): Promise<void> {
  const dock = page.getByRole("navigation", { name: STUDIO_NAME });
  if (isMobile && MORE_ACTIONS.has(name)) {
    await dock.getByRole("button", { name: "More", exact: true }).click();
    await page.getByRole("dialog", { name: "Actions", exact: true }).getByRole("button", { name, exact: true }).click();
  } else {
    await dock.getByRole("button", { name, exact: true }).click();
  }
}

/** Answers a question of the studio with one of its buttons. */
export async function confirm(page: Page, title: string, button: string): Promise<void> {
  const question = page.getByRole("dialog").filter({ hasText: title });
  await question.getByRole("button", { name: button, exact: true }).click();
  await expect(question).toBeHidden();
}

/** Whether an element is at the center of the screen, give or take what its borders take. */
export async function expectCentered(page: Page, element: Locator): Promise<void> {
  const box = await element.boundingBox();
  const screen = page.viewportSize();
  if (!box || !screen) throw new Error("The dialog is not on the screen.");
  expect(Math.abs(box.x + box.width / 2 - screen.width / 2)).toBeLessThanOrEqual(2);
  expect(Math.abs(box.y + box.height / 2 - screen.height / 2)).toBeLessThanOrEqual(2);
}

/** The bar that opens beside what was pressed on the page. */
export const barOf = (page: Page, name: string): Locator => page.getByRole("toolbar", { name: `Edit here: ${name}`, exact: true });

/** Presses something of the bar of a part, which a small screen lists in a dialog when the bar has no room for it. */
export async function onBarOf(page: Page, name: string, action: string): Promise<void> {
  const direct = barOf(page, name).getByRole("button", { name: action, exact: true });
  const more = barOf(page, name).getByRole("button", { name: "More", exact: true });
  await expect(barOf(page, name)).toBeVisible();
  if (await direct.isVisible()) {
    await direct.click();
    return;
  }
  await more.click();
  await page.getByRole("dialog", { name, exact: true }).getByRole("button", { name: action, exact: true }).click();
}

/** Opens the options of a part, which rise at the side of the page, or at the center of a small screen. */
export async function openOptions(page: Page, name: string, isMobile: boolean): Promise<Locator> {
  await onBarOf(page, name, "Options");
  const title = `Options: ${name}`;
  const panel = isMobile ? page.getByRole("dialog", { name: title, exact: true }) : page.getByRole("region", { name: title, exact: true });
  await expect(panel).toBeVisible();
  return panel;
}

/** Ends the editing of a part: closes its options and then its bar. */
export async function leavePart(page: Page, name: string, panel: Locator): Promise<void> {
  await panel.getByRole("button", { name: "Done", exact: true }).click();
  await expect(panel).toBeHidden();
  await barOf(page, name).getByRole("button", { name: "Done", exact: true }).click();
  await expect(barOf(page, name)).toBeHidden();
}
