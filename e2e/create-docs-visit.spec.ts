import { expect, test, type Page } from "@playwright/test";
import { act, confirm, documentation, done, openStudioAt, overflow } from "./helpers/studio";

const CONTAINER_STYLES = ["classic", "modern"] as const;

interface Visit {
  /** The site writes in it the theme it draws. */
  address: string;
  style: string | undefined;
  background: string;
  title: string | null | undefined;
  mode: string | undefined;
  isMenuOpen: boolean;
  scrolled: number;
}

/** What someone who opens the studio finds. */
const visitOf = (page: Page): Promise<Visit> => page.evaluate(() => {
  const site = document.querySelector<HTMLElement>("[data-container-mode]");
  return {
    address: window.location.search,
    style: site?.dataset.containerMode,
    background: site ? getComputedStyle(site).getPropertyValue("--background").trim() : "",
    title: document.querySelector("[data-part=title]")?.textContent,
    mode: document.querySelector<HTMLElement>("[data-mode]")?.dataset.mode,
    isMenuOpen: [...document.querySelectorAll("[class*=menuButton]")].some(row => row.getClientRects().length > 0),
    scrolled: Math.round(window.scrollY),
  };
});

test("starts over as on a first visit: the documentation, the theme, the style, the page, the menu and the way to edit", async ({ page, isMobile }) => {
  await openStudioAt(page, "?lang=en");
  await expect(documentation(page).locator("[data-part=title]")).toBeVisible();
  await expect(page).toHaveURL(/[?&]theme=/);
  const first = await visitOf(page);

  await openStudioAt(page, "?theme=nord-light&modetheme=light&containerMode=modern&menu=en&lang=en&id=5");
  await act(page, "Edit by click", isMobile);
  // Something of the documentation is another too.
  await act(page, "Settings", isMobile);
  const settings = page.getByRole("dialog", { name: "Settings of the site", exact: true });
  await settings.getByRole("searchbox").fill("headerName");
  await settings.getByRole("textbox", { name: "headerName", exact: true }).fill("Another name");
  await settings.getByRole("button", { name: "Save", exact: true }).click();
  await expect(settings).toBeHidden();
  await expect(documentation(page).getByRole("banner")).toContainText("Another name");
  await page.evaluate(() => window.scrollTo(0, 400));
  expect(await visitOf(page)).not.toEqual(first);

  await act(page, "Reset", isMobile);
  await confirm(page, "Reset", "Reset");
  await expect.poll(() => visitOf(page)).toEqual(first);
  await expect(documentation(page).getByRole("banner")).not.toContainText("Another name");

  // The documentation that was being written is one undo away.
  await act(page, "Undo", isMobile);
  await expect(documentation(page).getByRole("banner")).toContainText("Another name");
});

/** Where the parts of the page stand, and how wide they are. */
const places = (page: Page): Promise<string[]> => documentation(page).locator("main, main h1, main h2, main p, footer").evaluateAll(elements => elements
  .filter(element => element.getClientRects().length > 0)
  .map((element) => {
    const { left, width } = element.getBoundingClientRect();
    return `${element.tagName} ${Math.round(left)} ${Math.round(width)}`;
  }));

for (const style of CONTAINER_STYLES) {
  test(`opens the menu over the page, which stays where it is, in the ${style} style`, async ({ page }) => {
    await openStudioAt(page, `?menu=en&lang=en&id=2&containerMode=${style}`);
    const before = await places(page);
    // The button of the documentation, not the one of the bar that edits the menu.
    await documentation(page).getByRole("button", { name: "Menu", exact: true }).first().click();
    const rows = page.locator("[class*=menuButton]").filter({ visible: true });
    await expect(rows.first()).toBeVisible();
    expect(await places(page)).toEqual(before);
    expect(await overflow(page)).toBeLessThanOrEqual(1);
  });
}

test("writes the documentation in one more language, a copy of the one being read", async ({ page, isMobile }) => {
  await openStudioAt(page, "?menu=en&lang=en&id=2");
  await act(page, "Add", isMobile);
  const dialog = page.getByRole("dialog", { name: "Add to the documentation", exact: true });
  await dialog.getByRole("combobox", { name: "Type", exact: true }).selectOption({ label: "Language" });
  const code = dialog.getByRole("combobox", { name: /^Code of the language/ });
  const create = dialog.getByRole("button", { name: "Create", exact: true });
  await code.fill("es");
  await create.click();
  await expect(dialog.getByRole("alert")).toContainText("already written in this language: es");
  await code.fill("fr");
  await create.click();
  await expect(dialog).toBeHidden();
  await expect(done(page, "Added.")).toBeVisible();

  // The same page is read in it at once, the studio goes on in the language it spoke, and the site offers it by its name.
  await expect(page).toHaveURL(/[?&]lang=fr(?:&|$)/);
  await expect(page).toHaveURL(/[?&]id=2(?:&|$)/);
  await expect(documentation(page).locator("[data-part=title]")).toHaveText("Project overview");
  await expect(page.getByRole("navigation", { name: "Documentation studio" })).toBeVisible();
  await page.evaluate(() => window.history.replaceState(null, "", "?menu=pt&lang=pt&id=2"));
  await expect(documentation(page).locator("[data-part=title]")).toHaveText("Visão geral do projeto");
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});
