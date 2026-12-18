import { expect, test, type Locator, type Page } from "@playwright/test";

/** Example routes: the same four links, listed by a configuration of each format. */
const ROUTES = { ".json": 110, ".config.js": 111, ".config.ts": 112, ".xml": 113 } as const;
const ADDRESSES = [
  "https://github.com/Vidigal-code/git-page-docs",
  "https://www.npmjs.com/package/@gitpagedocs/cli",
  "https://vidigal-code.github.io/git-page-docs/",
  "https://vidigal-code.github.io/git-page-docs/introduction-guide/",
];
const READY_TIMEOUT_MS = 30_000;
const NARROW_WIDTH = 360;
const WIDE_WIDTH = 1280;
/** Room for rounding when two boxes are compared. */
const PIXEL = 1;
const TOUCH_TARGET = 44;

async function openLinks(page: Page, id: number, query = ""): Promise<Locator> {
  await page.goto(`/?menu=en&id=${id}${query}`);
  const container = page.getByTestId("links-container");
  await expect(container.getByTestId("link-item")).toHaveCount(ADDRESSES.length, { timeout: READY_TIMEOUT_MS });
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  return container;
}

async function boxesOf(locator: Locator) {
  return locator.evaluateAll((elements) => elements.map((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  }));
}

const hrefsOf = (buttons: Locator) => buttons.evaluateAll((elements) => elements.map((element) => element.getAttribute("href")));

for (const [format, id] of Object.entries(ROUTES)) {
  test(`the links configured in ${format} show a title, a description and one card for each link`, async ({ page }) => {
    const container = await openLinks(page, id);

    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(`Useful links (${format})`);
    await expect(container.getByRole("heading", { level: 3 })).toHaveText(["Repository", "Command line", "Published site", "Introduction guide"]);
    const buttons = container.getByTestId("link-button");
    await expect(buttons).toHaveText(["Open in a new tab", "See the package", "Go to the site", "Start the guide"]);
    expect(await hrefsOf(buttons)).toEqual(ADDRESSES);
    // Two open beside the documentation, two in place of it; none is framed.
    expect(await buttons.evaluateAll((elements) => elements.map((element) => [element.getAttribute("target"), element.getAttribute("rel")]))).toEqual([
      ["_blank", "noopener noreferrer"], ["_blank", "noopener noreferrer"], [null, null], [null, null],
    ]);
    await expect(container.locator("iframe")).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(PIXEL);
  });
}

test("a link opens in a new tab, and another takes the place of the documentation", async ({ page, context }) => {
  // The destinations are other sites: they are answered here, so the test does not depend on them.
  for (const address of ADDRESSES) {
    await context.route(`${new URL(address).origin}/**`, (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Destination</title><h1>Destination</h1>" }));
  }
  const container = await openLinks(page, ROUTES[".json"]);
  const buttons = container.getByTestId("link-button");

  const [opened] = await Promise.all([context.waitForEvent("page"), buttons.nth(0).click()]);
  await opened.waitForLoadState("domcontentloaded");
  expect(opened.url()).toBe(ADDRESSES[0]);
  // The page it opens gets no way back to the documentation.
  expect(await opened.evaluate(() => window.opener)).toBeNull();
  expect(page.url()).toContain(`id=${ROUTES[".json"]}`);
  await opened.close();

  await buttons.nth(2).click();
  await page.waitForURL(ADDRESSES[2]);
  await expect(page.getByRole("heading", { name: "Destination", exact: true })).toBeVisible();
});

test("the links are in the language of the reader", async ({ page }) => {
  await page.goto(`/?lang=pt&menu=pt&id=${ROUTES[".json"]}`);
  const container = page.getByTestId("links-container");
  await expect(container.getByTestId("link-item")).toHaveCount(ADDRESSES.length, { timeout: READY_TIMEOUT_MS });

  await expect(container.getByRole("heading", { level: 3 }).first()).toHaveText("Repositório");
  await expect(container.getByTestId("link-button")).toHaveText(["Abrir em nova aba", "Ver o pacote", "Ir para o site", "Começar o guia"]);
});

test("a wide page puts two cards in a row, with the same height and the buttons on one line", async ({ page }) => {
  await page.setViewportSize({ width: WIDE_WIDTH, height: 800 });
  const container = await openLinks(page, ROUTES[".json"]);

  const cards = await boxesOf(container.getByTestId("link-item"));
  const buttons = await boxesOf(container.getByTestId("link-button"));

  expect(Math.abs(cards[0].y - cards[1].y)).toBeLessThanOrEqual(PIXEL);
  expect(cards[1].x).toBeGreaterThan(cards[0].x + cards[0].width - PIXEL);
  expect(Math.abs(cards[0].height - cards[1].height)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(cards[0].width - cards[1].width)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(buttons[0].y - buttons[1].y)).toBeLessThanOrEqual(PIXEL);
  expect(cards[2].y).toBeGreaterThan(cards[0].y + cards[0].height - PIXEL);
});

test("a narrow screen puts one card under the other, centered, with buttons as wide as the card", async ({ page }) => {
  await page.setViewportSize({ width: NARROW_WIDTH, height: 740 });
  const container = await openLinks(page, ROUTES[".json"]);

  const cards = await boxesOf(container.getByTestId("link-item"));
  const buttons = await boxesOf(container.getByTestId("link-button"));
  const titles = await boxesOf(container.getByRole("heading", { level: 3 }));

  for (const [index, card] of cards.entries()) {
    expect(card.x, `card ${index} starts where the first does`).toBeCloseTo(cards[0].x, 0);
    expect(card.width, `card ${index} is as wide as the first`).toBeCloseTo(cards[0].width, 0);
    expect(card.x + card.width).toBeLessThanOrEqual(NARROW_WIDTH);
    if (index > 0) expect(card.y).toBeGreaterThan(cards[index - 1].y + cards[index - 1].height - PIXEL);
    // The title and the button are centered in the card.
    const center = card.x + card.width / 2;
    expect(Math.abs(titles[index].x + titles[index].width / 2 - center)).toBeLessThanOrEqual(PIXEL);
    expect(Math.abs(buttons[index].x + buttons[index].width / 2 - center)).toBeLessThanOrEqual(PIXEL);
    expect(buttons[index].width).toBeGreaterThan(card.width * 0.75);
    expect(buttons[index].height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(PIXEL);
});

test("the cards of links are laid out as the cards of downloads are, on a wide and on a narrow screen", async ({ page }) => {
  for (const width of [WIDE_WIDTH, NARROW_WIDTH]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/?menu=en&id=90");
    const downloads = page.getByTestId("downloads-container").getByTestId("download-item");
    await expect(downloads).toHaveCount(4, { timeout: READY_TIMEOUT_MS });
    const fileCards = await boxesOf(downloads);
    const container = await openLinks(page, ROUTES[".json"]);
    const linkCards = await boxesOf(container.getByTestId("link-item"));
    for (const [index, card] of linkCards.entries()) {
      expect(Math.abs(card.x - fileCards[index].x), `card ${index} starts at the same place at ${width}px`).toBeLessThanOrEqual(PIXEL);
      expect(Math.abs(card.width - fileCards[index].width), `card ${index} is as wide at ${width}px`).toBeLessThanOrEqual(PIXEL);
    }
  }
});

test("the container opens on its own", async ({ page }) => {
  const container = await openLinks(page, ROUTES[".xml"], "&only=links");

  await expect(container).toBeVisible();
  await expect(page.getByTestId("link-button")).toHaveCount(ADDRESSES.length);
});
