import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

const FILE = "contextjsondocs.json";
const VERSION = "0.0.60";
const FORMAT = "gitpagedocs-json-context";
const TITLES = { en: "JSON context", pt: "Contexto JSON", es: "Contexto JSON" } as const;
/** Room for rounding when a width is compared. */
const WIDTH_TOLERANCE = 1;
/** The most a browser leaves around a file it shows, and this view around its text. */
const FILE_MARGIN_PX = 16;
/** The development server builds a page the first time it is asked for. */
const READY_TIMEOUT_MS = 60_000;

interface ShownPage {
  id: number;
  type: string;
  text?: string;
  media?: { kind: string; url?: string };
}

interface ShownContext {
  format: string;
  language: string;
  version: string;
  menus: Array<{ id: number; title: string }>;
  pages: ShownPage[];
}

const view = (page: Page): Locator => page.getByTestId("json-context-view");
const fileText = (page: Page): Locator => page.getByTestId("json-context-text");
const addressOf = (language: string): string => `/?menu=${language}&lang=${language}&id=1&jsoncontext=${FILE}`;
/** The same file in a page of the site, with its title and its buttons. */
const pageAddressOf = (language: string): string => `${addressOf(language)}&jsoncontextview=page`;
const overflow = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

async function openAt(page: Page, address: string): Promise<void> {
  await page.goto(address, { waitUntil: "domcontentloaded" });
  await expect(view(page)).toHaveAttribute("data-status", "ready", { timeout: READY_TIMEOUT_MS });
}

/** Opens the file as a site shows it when nothing says how: the file itself. */
const openContext = (page: Page, language: string): Promise<void> => openAt(page, addressOf(language));
const openContextPage = (page: Page, language: string): Promise<void> => openAt(page, pageAddressOf(language));

/**
 * The text of a file of the site as it is now, asked for by the page as a reader's browser asks: a browser
 * asks again when the server closes the connection it was about to use, which a development server does.
 */
function fetchedText(page: Page, address: string): Promise<string> {
  return page.evaluate(async (target) => {
    const answer = await fetch(target, { cache: "no-store" });
    if (!answer.ok) throw new Error(`${target} answered ${answer.status}`);
    return answer.text();
  }, address);
}

/** The file as the site stores it. */
const storedText = (page: Page, language: string): Promise<string> =>
  fetchedText(page, `/gitpagedocs/docs/versions/${VERSION}/${language}/jsoncontext/${FILE}`);

/** A text as it was written: a system may keep the lines of what is copied apart in its own way. */
const withPlainLineEnds = (text: string): string => text.replaceAll("\r\n", "\n");

/** The file as the page shows it. */
async function shownContext(page: Page): Promise<ShownContext> {
  return JSON.parse((await fileText(page).textContent()) ?? "") as ShownContext;
}

test("shows the whole documentation of the language being read as one file, in place of the pages", async ({ page }) => {
  await openContext(page, "pt");
  await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);

  const context = await shownContext(page);
  expect(context).toMatchObject({ format: FORMAT, language: "pt", version: VERSION });
  expect(context.menus.length).toBeGreaterThan(10);
  expect(context.pages.length).toBeGreaterThan(50);
  expect(context.pages.find((shown) => shown.id === 1)?.text).toContain("#");
  expect(context.pages.some((shown) => shown.type === "video" && shown.media?.url?.startsWith("https://"))).toBe(true);
});

test("shows it as a browser shows a JSON file: the text of the file and nothing else, from the corner of the page", async ({ page }) => {
  await openContext(page, "pt");
  const stored = await storedText(page, "pt");

  await expect(view(page)).toHaveAttribute("data-view", "file");
  await expect(view(page)).toHaveAttribute("aria-label", `${TITLES.pt}: ${FILE}`);
  expect(await fileText(page).textContent()).toBe(stored);
  // Nothing of the site is drawn around the file: no heading, no button, no link, no word.
  await expect(page.getByRole("heading")).toHaveCount(0);
  await expect(view(page).getByRole("button")).toHaveCount(0);
  await expect(view(page).getByRole("link")).toHaveCount(0);
  expect(withPlainLineEnds(await page.locator("body").innerText()).trim()).toBe(stored.trim());
  const corner = await fileText(page).boundingBox();
  expect(corner?.x).toBeLessThanOrEqual(FILE_MARGIN_PX);
  expect(corner?.y).toBeLessThanOrEqual(FILE_MARGIN_PX);
});

test("gives the file, whole and as it is stored, to whoever selects the page and copies it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openContext(page, "en");
  const stored = await storedText(page, "en");

  await fileText(page).click({ position: { x: 4, y: 4 } });
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("ControlOrMeta+C");

  const copied = withPlainLineEnds(await page.evaluate(() => navigator.clipboard.readText()));
  expect(copied.trim()).toBe(stored.trim());
  expect((JSON.parse(copied) as ShownContext).format).toBe(FORMAT);
});

test("is read to its end by scrolling the page, with no sideways scroll", async ({ page }) => {
  await openContext(page, "en");
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);

  const scrolled = await page.evaluate(() => {
    scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    return scrollY;
  });
  expect(scrolled).toBeGreaterThan(0);
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);
  await expect(fileText(page)).toBeInViewport();
});

test("shows the same file in a page of the site when the address asks for one", async ({ page }) => {
  await openContextPage(page, "pt");

  await expect(view(page)).toHaveAttribute("data-view", "page");
  await expect(page.getByRole("heading", { name: TITLES.pt, level: 1 })).toBeVisible();
  expect(await fileText(page).textContent()).toBe(await storedText(page, "pt"));
  const context = await shownContext(page);
  await expect(page.getByTestId("json-context-summary")).toContainText(`${FILE} · pt · versão ${VERSION} · ${context.pages.length} páginas`);
});

test("keeps the heading of that page and its actions in view while the page scrolls through the file, with no sideways scroll", async ({ page }) => {
  await openContextPage(page, "en");
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);

  const scrolled = await page.evaluate(() => {
    scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    return scrollY;
  });
  expect(scrolled).toBeGreaterThan(0);
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);
  // The end of the file is reached by scrolling the page, as any page is.
  await expect(fileText(page)).toBeInViewport();
  for (const control of ["json-context-back", "json-context-copy", "json-context-download", "json-context-open"]) {
    await expect(page.getByTestId(control)).toBeInViewport();
  }
});

for (const language of ["en", "es"] as const) {
  test(`reads the file of the language the address names: ${language}`, async ({ page }) => {
    await openContext(page, language);
    await expect(view(page)).toHaveAttribute("aria-label", `${TITLES[language]}: ${FILE}`);
    expect((await shownContext(page)).language).toBe(language);

    await openContextPage(page, language);
    await expect(page.getByRole("heading", { name: TITLES[language], level: 1 })).toBeVisible();
    expect((await shownContext(page)).language).toBe(language);
  });
}

test("copies the file from its page, saves it under its name and opens the stored file itself", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openContextPage(page, "en");
  const shown = (await fileText(page).textContent()) ?? "";

  await page.getByTestId("json-context-copy").click();
  await expect(page.getByTestId("json-context-copy")).toHaveAttribute("data-done", "");
  expect(withPlainLineEnds(await page.evaluate(() => navigator.clipboard.readText()))).toBe(shown);

  const saving = page.waitForEvent("download");
  await page.getByTestId("json-context-download").click();
  const saved = await saving;
  expect(saved.suggestedFilename()).toBe(FILE);
  expect(readFileSync(await saved.path(), "utf8")).toBe(shown);

  const stored = await page.getByTestId("json-context-open").getAttribute("href");
  expect(stored).toMatch(new RegExp(`/gitpagedocs/docs/versions/${VERSION}/en/jsoncontext/${FILE}$`));
  expect(await fetchedText(page, stored ?? "")).toBe(shown);
});

test("says how the file is written when the documentation has none with that name", async ({ page }) => {
  await page.goto("/?lang=en&jsoncontext=other-context.json", { waitUntil: "domcontentloaded" });
  await expect(view(page)).toHaveAttribute("data-status", "missing", { timeout: READY_TIMEOUT_MS });
  await expect(view(page).getByRole("alert")).toContainText("gitpagedocs context");
  await expect(fileText(page)).toHaveCount(0);
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);

  await page.goto("/?lang=en&jsoncontext=other-context.json&jsoncontextview=page", { waitUntil: "domcontentloaded" });
  await expect(view(page)).toHaveAttribute("data-status", "missing", { timeout: READY_TIMEOUT_MS });
  await expect(view(page).getByRole("alert")).toContainText("gitpagedocs context");
  await expect(page.getByTestId("json-context-copy")).toHaveCount(0);
  await expect(page.getByTestId("json-context-back")).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);
});

test("leads back, from its page, to the page of the documentation the address names", async ({ page }) => {
  await openContextPage(page, "en");
  await page.getByTestId("json-context-back").click();
  await expect(view(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Getting Started", level: 1 }).first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
  const address = new URL(page.url());
  expect(address.searchParams.has("jsoncontext")).toBe(false);
  expect(address.searchParams.has("jsoncontextview")).toBe(false);
  expect(address.searchParams.get("id")).toBe("1");
});

test("shows the documentation when the name asked for is no file name", async ({ page }) => {
  await page.goto("/?menu=en&lang=en&id=1&jsoncontext=../config.json", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Getting Started", level: 1 }).first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
  await expect(view(page)).toHaveCount(0);
});

for (const [name, address] of [["the file", addressOf("en")], ["its page", pageAddressOf("en")]] as const) {
  test(`draws ${name} in the Modern style when the address asks for that style`, async ({ page }) => {
    await openAt(page, `${address}&containerMode=modern`);
    await expect(page.locator('[data-container-mode="modern"]').getByTestId("json-context-view")).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);
  });
}

test("frames the file only in its page: as a file the text has no border and no background of its own", async ({ page }) => {
  const frameOf = () => fileText(page).evaluate((text) => {
    const style = getComputedStyle(text);
    return { border: style.borderTopWidth, background: style.backgroundColor, radius: style.borderTopLeftRadius };
  });

  await openAt(page, `${addressOf("en")}&containerMode=modern`);
  expect(await frameOf()).toEqual({ border: "0px", background: "rgba(0, 0, 0, 0)", radius: "0px" });

  await openContext(page, "en");
  expect(await frameOf()).toEqual({ border: "0px", background: "rgba(0, 0, 0, 0)", radius: "0px" });

  await openContextPage(page, "en");
  expect((await frameOf()).border).not.toBe("0px");
});

/** The names the languages of the documentation have for who reads it in Portuguese, in the order they are offered. */
const LANGUAGE_TABS = ["Inglês", "Português", "Espanhol"] as const;
const dialogOf = (page: Page): Locator => page.getByRole("dialog", { name: TITLES.pt, exact: true });
const dialogFile = (page: Page): Locator => dialogOf(page).getByTestId("json-context-dialog-file");

/** The file the dialog shows, once it arrived. */
async function dialogContext(page: Page): Promise<{ text: string; context: ShownContext }> {
  await expect(dialogFile(page)).toHaveAttribute("data-status", "ready", { timeout: READY_TIMEOUT_MS });
  const text = (await dialogOf(page).getByTestId("json-context-dialog-text").textContent()) ?? "";
  return { text, context: JSON.parse(text) as ShownContext };
}

/** Presses the button of the header; a small screen keeps the controls of the header in its menu. */
async function pressJsonContextButton(page: Page, isMobile: boolean): Promise<void> {
  if (isMobile) await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: TITLES.pt, exact: true }).click();
  await expect(dialogOf(page)).toBeVisible({ timeout: READY_TIMEOUT_MS });
}

test("opens, from the button of the header, the file of each language in a dialog over the documentation, on every screen", async ({ page, isMobile }) => {
  await page.goto("/?menu=pt&lang=pt&id=1", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
  await pressJsonContextButton(page, isMobile);
  const dialog = dialogOf(page);

  // The file of the language being read comes first, whole and as it is stored.
  await expect(dialog.getByRole("tab")).toHaveText([...LANGUAGE_TABS]);
  await expect(dialog.getByRole("tab", { selected: true })).toHaveText("Português");
  const portuguese = await dialogContext(page);
  expect(portuguese.context).toMatchObject({ format: FORMAT, language: "pt", version: VERSION });
  expect(portuguese.text).toBe(await storedText(page, "pt"));

  // Its link is the stored file itself, which a browser opens as a JSON file.
  const link = dialog.getByTestId("json-context-open");
  await expect(link).toHaveAttribute("href", new RegExp(`/versions/${VERSION}/pt/jsoncontext/${FILE}$`));
  await expect(link).toHaveAttribute("target", "_blank");
  const stored = await page.request.get((await link.getAttribute("href")) ?? "");
  expect(stored.headers()["content-type"]).toContain("application/json");

  // Another language is one press away, and the documentation stays where it was.
  await dialog.getByRole("tab", { name: "Espanhol", exact: true }).click();
  expect((await dialogContext(page)).context).toMatchObject({ language: "es", version: VERSION });
  await expect(link).toHaveAttribute("href", new RegExp(`/es/jsoncontext/${FILE}$`));
  await expect(page).toHaveURL(/lang=pt/);

  // The dialog fits the window, and the file is read to its end inside it with no sideways scroll.
  const frame = await dialog.boundingBox();
  const window = page.viewportSize();
  expect(frame && window && frame.x >= 0 && frame.y >= 0 && frame.x + frame.width <= window.width + WIDTH_TOLERANCE && frame.y + frame.height <= window.height + WIDTH_TOLERANCE).toBe(true);
  const scroll = await dialogFile(page).evaluate((file) => {
    file.scrollTop = file.scrollHeight;
    return { sideways: file.scrollWidth - file.clientWidth, down: file.scrollTop };
  });
  expect(scroll.sideways).toBeLessThanOrEqual(WIDTH_TOLERANCE);
  expect(scroll.down).toBeGreaterThan(0);
  await expect(dialog.getByTestId("json-context-copy")).toBeInViewport();
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);

  // The key that leaves a dialog closes it.
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("draws the button and its dialog in the Modern style too, with no sideways scroll", async ({ page, isMobile }) => {
  await page.goto("/?menu=pt&lang=pt&id=1&containerMode=modern", { waitUntil: "domcontentloaded" });
  await expect(page.locator('[data-container-mode="modern"]').first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
  await pressJsonContextButton(page, isMobile);

  expect((await dialogContext(page)).context).toMatchObject({ language: "pt", version: VERSION });
  expect(await overflow(page)).toBeLessThanOrEqual(WIDTH_TOLERANCE);
  await dialogOf(page).getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(dialogOf(page)).toBeHidden();
});
