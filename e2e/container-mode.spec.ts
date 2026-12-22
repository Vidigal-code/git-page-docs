import { expect, test, type Locator, type Page } from "@playwright/test";

/** A page made of five containers, which shows what a style does to each of them. */
const PAGINATED_PAGE = "/v/0.0.13/?lang=en&menu=en&id=50";
const DOCUMENT_PAGE = "/?lang=en&menu=en&id=1";
/** The development server builds a page the first time it is asked for. */
const READY_TIMEOUT_MS = 60_000;
const TRANSPARENT = "rgba(0, 0, 0, 0)";
/** Room for rounding when a place or a width is compared. */
const TOLERANCE = 1;
/** What the Modern style starts as, in CSS pixels: the width of its menu and the rounding of its surfaces. */
const MODERN = { menuWidth: 300, surfaceRadius: "6.4px", controlRadius: "6.4px" };
/** What the Classic style draws: the rounding of its cards and the bar beside the entry of the outline being read. */
const CLASSIC = { cardRadius: "12px", readingBarWidth: "3px" };

const wrapper = (page: Page, mode: "classic" | "modern"): Locator => page.locator(`[data-container-mode="${mode}"]`);
/** The menu of the documentation: the first panel beside the page. */
const menu = (page: Page): Locator => page.locator("aside").first();
const overflow = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

async function open(page: Page, path: string, mode: "classic" | "modern"): Promise<void> {
  await page.goto(`${path}&containerMode=${mode}`, { waitUntil: "domcontentloaded" });
  await expect(wrapper(page, mode)).toBeVisible({ timeout: READY_TIMEOUT_MS });
  await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
}

/** What draws a surface of its own around an element. */
function surfaceOf(element: Element) {
  const style = getComputedStyle(element);
  return {
    background: style.backgroundColor,
    image: style.backgroundImage,
    border: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth].join(" "),
    shadow: style.boxShadow,
  };
}

const NO_SURFACE = { background: TRANSPARENT, image: "none", border: "0px 0px 0px 0px", shadow: "none" };

/** The entry of the outline being read, once another entry is opened. */
async function readingEntry(page: Page): Promise<Locator> {
  const entries = page.getByRole("main").getByRole("navigation", { name: "Table of contents" });
  await entries.getByRole("link").nth(1).click();
  const reading = entries.locator('[aria-current="location"]');
  await expect(reading).toHaveCount(1);
  return reading;
}

test("the style picker switches the style of the page and keeps the choice in an address that can be shared", async ({ page, isMobile }) => {
  // The page is opened three times, each built by the development server.
  test.slow();
  await page.goto(PAGINATED_PAGE, { waitUntil: "domcontentloaded" });
  const cards = page.getByRole("main").getByRole("article");
  await expect(cards).toHaveCount(5, { timeout: READY_TIMEOUT_MS });
  await expect(wrapper(page, "classic")).toBeVisible();
  await expect(cards.first()).toHaveCSS("border-top-width", "1px");

  if (isMobile) await page.getByRole("button", { name: "Menu", exact: true }).click();
  const name = "Container style";
  await page.getByRole("button", { name, exact: true }).click();
  const picker = page.getByRole(isMobile ? "dialog" : "list", { name });
  await expect(picker.getByRole("button", { name: "Classic" })).toHaveAttribute("aria-current", "true");
  await picker.getByRole("button", { name: "Modern" }).click();
  await expect(picker).toBeHidden();
  await expect(page).toHaveURL(/containerMode=modern/);
  await expect(wrapper(page, "modern")).toBeVisible();
  for (const card of await cards.all()) await expect(card).toHaveCSS("border-top-width", "0px");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(cards).toHaveCount(5, { timeout: READY_TIMEOUT_MS });
  await expect(wrapper(page, "modern")).toBeVisible();
  await expect(cards.last()).toHaveCSS("border-top-width", "0px");

  await page.goto(`${PAGINATED_PAGE}&containerMode=classic`, { waitUntil: "domcontentloaded" });
  await expect(wrapper(page, "classic")).toBeVisible({ timeout: READY_TIMEOUT_MS });
  await expect(cards.first()).toHaveCSS("border-top-width", "1px");
});

test("the Modern style draws the page, the header and what is read on one flat surface", async ({ page }) => {
  await open(page, DOCUMENT_PAGE, "modern");
  const main = page.getByRole("main");
  const page_ = await wrapper(page, "modern").evaluate(surfaceOf);
  expect(page_.image).toBe("none");

  // The header shares the surface of the page, set apart by a line; its buttons have no box of their own.
  const header = page.locator("header").first();
  await expect(header).toHaveCSS("background-color", page_.background);
  await expect(header).toHaveCSS("border-bottom-width", "1px");
  const control = header.getByRole("button").filter({ visible: true }).first();
  await expect(control).toHaveCSS("background-color", TRANSPARENT);
  await expect(control).toHaveCSS("border-top-width", "0px");
  await expect(control).toHaveCSS("border-top-left-radius", MODERN.controlRadius);

  // What is read has no card around it, and its headings stand out by their size alone.
  const article = main.getByRole("article").first();
  expect(await article.evaluate(surfaceOf)).toEqual(NO_SURFACE);
  const title = article.getByRole("heading", { level: 1 }).first();
  await expect(title).toHaveCSS("font-weight", "700");
  await expect(title).toHaveCSS("border-bottom-width", "0px");
  expect(await overflow(page)).toBeLessThanOrEqual(TOLERANCE);
});

/** Where an element is on the screen. */
async function placeOf(element: Locator) {
  const box = await element.boundingBox();
  if (!box) throw new Error("The element is not on the screen.");
  return box;
}

/** How far the boxes around what is read can be scrolled sideways: nothing, when everything fits. */
const sidewaysScroll = (article: Locator): Promise<number> => article.evaluate((element) => {
  let most = 0;
  for (let box: Element | null = element; box && box.tagName !== "MAIN"; box = box.parentElement) {
    const scrolls = ["auto", "scroll"].includes(getComputedStyle(box).overflowX);
    if (scrolls) most = Math.max(most, box.scrollWidth - box.clientWidth);
  }
  return most;
});

test("the Modern style keeps the proportions of the Classic one: what is read stands where it stood", async ({ page }) => {
  test.slow();
  await open(page, DOCUMENT_PAGE, "classic");
  const main = page.getByRole("main");
  const header = page.locator("header").first();
  const classic = { main: await placeOf(main), header: await placeOf(header) };

  await open(page, DOCUMENT_PAGE, "modern");
  expect(await wrapper(page, "modern").getAttribute("data-menu-docked")).toBe("false");
  const modern = { main: await placeOf(main), header: await placeOf(header) };
  expect(Math.abs(modern.main.x - classic.main.x)).toBeLessThanOrEqual(TOLERANCE);
  expect(Math.abs(modern.main.width - classic.main.width)).toBeLessThanOrEqual(TOLERANCE);
  expect(Math.abs(modern.header.x - classic.header.x)).toBeLessThanOrEqual(TOLERANCE);
  expect(Math.abs(modern.header.width - classic.header.width)).toBeLessThanOrEqual(TOLERANCE);
  expect(await overflow(page)).toBeLessThanOrEqual(TOLERANCE);
});

test("the Modern style opens the menu over the page, which stays where it is", async ({ page }) => {
  await open(page, DOCUMENT_PAGE, "modern");
  const main = page.getByRole("main");
  const closed = await placeOf(main);
  await expect(page.getByRole("button", { name: "Getting Started", exact: true }).first()).toBeHidden();

  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByRole("button", { name: "Getting Started", exact: true }).first()).toBeVisible();
  const opened = await placeOf(main);
  expect(opened.x).toBe(closed.x);
  expect(opened.width).toBe(closed.width);
  expect(await overflow(page)).toBeLessThanOrEqual(TOLERANCE);
});

test("nothing that is read scrolls sideways in either style", async ({ page }) => {
  test.slow();
  for (const mode of ["classic", "modern"] as const) {
    await open(page, DOCUMENT_PAGE, mode);
    const article = page.getByRole("main").getByRole("article").first();
    expect(await sidewaysScroll(article), mode).toBe(0);
    expect(await overflow(page), mode).toBeLessThanOrEqual(TOLERANCE);
  }
});

test("a site that docks the menu of the Modern style gets it beside the page on a wide screen, and over the page on a small one", async ({ page, isMobile }) => {
  await open(page, DOCUMENT_PAGE, "modern");
  // What `site.containerMode.modern.menu.docked` writes on the page.
  await wrapper(page, "modern").evaluate(element => element.setAttribute("data-menu-docked", "true"));
  const main = page.getByRole("main");
  const closed = await placeOf(main);
  await page.getByRole("button", { name: "Menu", exact: true }).click();

  if (isMobile) {
    // A small screen gives the whole width to the page: the menu opens over it, and the page stays where it is.
    await expect(page.getByRole("button", { name: "Getting Started", exact: true }).first()).toBeVisible();
    const under = await placeOf(main);
    expect(under.x).toBe(closed.x);
    expect(under.width).toBe(closed.width);
    expect(await overflow(page)).toBeLessThanOrEqual(TOLERANCE);
    return;
  }

  await expect(menu(page)).toBeVisible();
  const beside = await placeOf(menu(page));
  expect(beside.x).toBe(0);
  expect(Math.abs(beside.width - MODERN.menuWidth)).toBeLessThanOrEqual(TOLERANCE);
  expect((await placeOf(main)).x).toBeGreaterThanOrEqual(beside.width - TOLERANCE);
  // The page being read is marked in the menu, which stays in view while the page scrolls.
  await expect(menu(page).locator('[aria-current="page"]')).toHaveText("Getting Started");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  expect((await placeOf(menu(page))).y).toBe(0);
  expect(await overflow(page)).toBeLessThanOrEqual(TOLERANCE);
});

test("the Modern style marks the outline of a page with a line at its side and the entry being read with its color", async ({ page, isMobile }) => {
  test.slow(!isMobile, "A large screen opens the page in both styles.");
  await open(page, DOCUMENT_PAGE, "modern");
  const main = page.getByRole("main");
  const guide = main.getByRole("complementary", { name: "Table of contents" });
  const entries = main.getByRole("navigation", { name: "Table of contents" });
  await expect(entries.getByRole("link").first()).toBeVisible();
  await expect(guide).toHaveCSS("background-color", TRANSPARENT);
  await expect(guide).toHaveCSS("border-left-width", "1px");
  await expect(guide).toHaveCSS("border-top-width", "0px");
  await expect(guide).toHaveCSS("box-shadow", "none");
  for (const entry of await entries.getByRole("link").all()) await expect(entry).toHaveCSS("text-align", "left");
  // A large screen follows the heading being read.
  if (isMobile) return;

  const reading = await readingEntry(page);
  const other = entries.getByRole("link").first();
  await expect(reading).toHaveCSS("font-weight", "600");
  expect(await reading.evaluate(element => getComputedStyle(element).color)).not.toBe(await other.evaluate(element => getComputedStyle(element).color));
  // The Modern style draws no bar beside it; the Classic one keeps its bar and its centered entries.
  expect(await reading.evaluate(element => getComputedStyle(element, "::before").width)).toBe("0px");
  await open(page, DOCUMENT_PAGE, "classic");
  const classicReading = await readingEntry(page);
  expect(await classicReading.evaluate(element => getComputedStyle(element, "::before").width)).toBe(CLASSIC.readingBarWidth);
  await expect(classicReading).toHaveCSS("text-align", "center");
});

for (const [id, card] of [[90, "download-item"], [110, "link-item"]] as const) {
  test(`the Modern style draws the cards of a list as light surfaces: ${card}`, async ({ page }) => {
    await open(page, `/?lang=en&menu=en&id=${id}`, "modern");
    const cards = page.getByRole("main").getByTestId(card);
    await expect(cards.first()).toBeVisible();
    for (const item of await cards.all()) {
      await expect(item).toHaveCSS("border-top-width", "1px");
      await expect(item).toHaveCSS("border-top-left-radius", MODERN.surfaceRadius);
      await expect(item).not.toHaveCSS("box-shadow", "none");
    }
    expect(await overflow(page)).toBeLessThanOrEqual(TOLERANCE);
  });
}

test("the Modern style rounds the media of a cover as it rounds its surfaces", async ({ page }) => {
  await open(page, "/?lang=en&menu=en&id=100", "modern");
  const cover = page.getByRole("main");
  await expect(cover.getByTestId("home-video")).toBeVisible();
  await expect(cover.getByTestId("home-video")).toHaveCSS("border-top-left-radius", MODERN.surfaceRadius);
  const pictures = cover.getByTestId("home-section-image");
  await expect(pictures.first()).toBeAttached();
  for (const picture of await pictures.all()) await expect(picture).toHaveCSS("border-top-left-radius", MODERN.surfaceRadius);
  expect(await overflow(page)).toBeLessThanOrEqual(TOLERANCE);
});

test("every measure of the Modern style is a variable of the page, which changes what is drawn", async ({ page, isMobile }) => {
  await open(page, DOCUMENT_PAGE, "modern");
  const modern = wrapper(page, "modern");
  expect(await modern.evaluate(element => element.style.getPropertyValue("--modern-menu-width"))).toBe(`${MODERN.menuWidth}px`);

  const title = page.getByRole("main").getByRole("article").first().getByRole("heading", { level: 1 }).first();
  await modern.evaluate(element => element.style.setProperty("--modern-heading-h1-size", "20px"));
  await expect(title).toHaveCSS("font-size", "20px");
  await modern.evaluate(element => element.style.setProperty("--modern-header-border-width", "4px"));
  await expect(page.locator("header").first()).toHaveCSS("border-bottom-width", "4px");
  if (isMobile) return;
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await modern.evaluate(element => element.style.setProperty("--modern-menu-width", "360px"));
  await expect(menu(page)).toHaveCSS("width", "360px");
});

test("the Classic style reads no variable of the Modern one and keeps its cards, its buttons and its outline", async ({ page }) => {
  test.slow();
  await open(page, DOCUMENT_PAGE, "classic");
  const classic = wrapper(page, "classic");
  expect(await classic.evaluate(element => Array.from(element.style).filter(name => name.startsWith("--modern-")))).toEqual([]);
  expect(await classic.getAttribute("data-menu-docked")).toBe("false");

  const main = page.getByRole("main");
  await expect(main.getByRole("article").first()).toHaveCSS("border-top-width", "1px");
  const control = page.locator("header").first().getByRole("button").filter({ visible: true }).first();
  await expect(control).toHaveCSS("border-top-width", "1px");
  const guide = main.getByRole("complementary", { name: "Table of contents" });
  await expect(guide).toHaveCSS("border-top-width", "1px");
  await expect(guide).not.toHaveCSS("background-color", TRANSPARENT);

  await open(page, "/?lang=en&menu=en&id=90", "classic");
  const card = page.getByRole("main").getByTestId("download-item").first();
  await expect(card).toHaveCSS("border-top-left-radius", CLASSIC.cardRadius);
  await expect(card).toHaveCSS("box-shadow", "none");
});
