import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";

/** Example routes: the same four files, listed by a configuration of each format. */
const ROUTES = { ".json": 90, ".config.js": 91, ".config.ts": 92, ".xml": 93 } as const;
const FILE_NAMES = ["getting-started.txt", "starter-config.json", "download-icon.png", "starter-kit.zip"];
const READY_TIMEOUT_MS = 30_000;
const NARROW_WIDTH = 360;
const WIDE_WIDTH = 1280;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];
const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04];
/** Room for rounding when two boxes are compared. */
const PIXEL = 1;

async function openDownloads(page: Page, id: number, query = ""): Promise<Locator> {
  await page.goto(`/?menu=en&id=${id}${query}`);
  const container = page.getByTestId("downloads-container");
  await expect(container.getByTestId("download-item")).toHaveCount(FILE_NAMES.length, { timeout: READY_TIMEOUT_MS });
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  return container;
}

async function boxesOf(locator: Locator) {
  return locator.evaluateAll((elements) => elements.map((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  }));
}

async function save(page: Page, button: Locator): Promise<{ name: string; bytes: Buffer }> {
  const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
  return { name: download.suggestedFilename(), bytes: await readFile(await download.path()) };
}

for (const [format, id] of Object.entries(ROUTES)) {
  test(`the downloads configured in ${format} show a title, a description and one card for each file`, async ({ page }) => {
    const container = await openDownloads(page, id);

    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(`Files to download (${format})`);
    await expect(container.getByTestId("download-file-name")).toHaveText(FILE_NAMES);
    await expect(container.getByRole("heading", { level: 3 })).toHaveText(["First steps", "First configuration", "Download icon", "Starter kit"]);
    await expect(container.getByTestId("download-button")).toHaveText(["Download", "Download", "Download", "Download the kit"]);
    await expect(container.getByTestId("download-size")).toHaveCount(FILE_NAMES.length);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(PIXEL);
  });
}

test("each button saves its file with its name, whatever the format: text, picture and archive", async ({ page }) => {
  const container = await openDownloads(page, ROUTES[".json"]);
  const buttons = container.getByTestId("download-button");

  const text = await save(page, buttons.nth(0));
  expect(text.name).toBe("getting-started.txt");
  expect(text.bytes.toString("utf-8")).toContain("First steps");

  const picture = await save(page, buttons.nth(2));
  expect(picture.name).toBe("download-icon.png");
  expect([...picture.bytes.subarray(0, PNG_SIGNATURE.length)]).toEqual(PNG_SIGNATURE);

  const archive = await save(page, buttons.nth(3));
  expect(archive.name).toBe("starter-kit.zip");
  expect([...archive.bytes.subarray(0, ZIP_SIGNATURE.length)]).toEqual(ZIP_SIGNATURE);

  await expect(container.getByTestId("download-status")).toHaveText(["", "", "", ""]);
  await expect(buttons.nth(3)).toBeEnabled();
});

test("the files are in the language of the reader", async ({ page }) => {
  await page.goto(`/?lang=pt&menu=pt&id=${ROUTES[".json"]}`);
  const container = page.getByTestId("downloads-container");
  await expect(container.getByTestId("download-item")).toHaveCount(FILE_NAMES.length, { timeout: READY_TIMEOUT_MS });

  await expect(container.getByRole("heading", { level: 3 }).first()).toHaveText("Primeiros passos");
  await expect(container.getByTestId("download-button")).toHaveText(["Baixar", "Baixar", "Baixar", "Baixar o kit"]);
  const text = await save(page, container.getByTestId("download-button").first());
  expect(text.bytes.toString("utf-8")).toContain("Primeiros passos");
});

test("a wide page puts two cards in a row, with the same height and the buttons on one line", async ({ page }) => {
  await page.setViewportSize({ width: WIDE_WIDTH, height: 800 });
  const container = await openDownloads(page, ROUTES[".json"]);

  const cards = await boxesOf(container.getByTestId("download-item"));
  const buttons = await boxesOf(container.getByTestId("download-button"));

  expect(Math.abs(cards[0].y - cards[1].y)).toBeLessThanOrEqual(PIXEL);
  expect(cards[1].x).toBeGreaterThan(cards[0].x + cards[0].width - PIXEL);
  expect(Math.abs(cards[0].height - cards[1].height)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(cards[0].width - cards[1].width)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(buttons[0].y - buttons[1].y)).toBeLessThanOrEqual(PIXEL);
  expect(cards[2].y).toBeGreaterThan(cards[0].y + cards[0].height - PIXEL);
});

test("a narrow screen puts one card under the other, centered, with buttons as wide as the card", async ({ page }) => {
  await page.setViewportSize({ width: NARROW_WIDTH, height: 740 });
  const container = await openDownloads(page, ROUTES[".json"]);

  const cards = await boxesOf(container.getByTestId("download-item"));
  const buttons = await boxesOf(container.getByTestId("download-button"));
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
    expect(buttons[index].height).toBeGreaterThanOrEqual(44);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(PIXEL);
});

test("the container opens on its own", async ({ page }) => {
  const container = await openDownloads(page, ROUTES[".xml"], "&only=downloads");

  await expect(container).toBeVisible();
  await expect(page.getByTestId("download-button")).toHaveCount(FILE_NAMES.length);
});

/** Shows `count` cards in `columns` columns, by removing or repeating the cards of the example. */
async function showCards(container: Locator, count: number, columns: number) {
  await container.getByRole("list").evaluate((list, { count, columns }) => {
    const cards = [...list.children];
    for (const card of cards.slice(count)) card.remove();
    for (let index = cards.length; index < count; index += 1) list.append(cards[index % cards.length].cloneNode(true));
    (list as HTMLElement).style.setProperty("--downloads-columns", String(columns));
  }, { count, columns });
  return boxesOf(container.getByTestId("download-item"));
}

test("two files stand side by side and three are two above and one below, as wide as both", async ({ page }) => {
  await page.setViewportSize({ width: WIDE_WIDTH, height: 800 });
  const container = await openDownloads(page, ROUTES[".json"]);

  const three = await showCards(container, 3, 2);
  expect(Math.abs(three[0].y - three[1].y)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(three[0].width - three[1].width)).toBeLessThanOrEqual(PIXEL);
  expect(three[2].y).toBeGreaterThan(three[0].y + three[0].height - PIXEL);
  expect(Math.abs(three[2].x - three[0].x)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(three[2].x + three[2].width - (three[1].x + three[1].width))).toBeLessThanOrEqual(PIXEL);

  const two = await showCards(container, 2, 2);
  expect(Math.abs(two[0].y - two[1].y)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(two[0].width - two[1].width)).toBeLessThanOrEqual(PIXEL);
  expect(Math.abs(two[0].height - two[1].height)).toBeLessThanOrEqual(PIXEL);
});

test("nine files are three rows of three, and one file takes the whole width", async ({ page }) => {
  await page.setViewportSize({ width: WIDE_WIDTH, height: 800 });
  const container = await openDownloads(page, ROUTES[".json"]);
  const list = (await boxesOf(container.getByRole("list")))[0];

  const nine = await showCards(container, 9, 3);
  for (const row of [0, 3, 6]) {
    expect(Math.abs(nine[row].y - nine[row + 2].y), `row of card ${row}`).toBeLessThanOrEqual(PIXEL);
    expect(Math.abs(nine[row].width - nine[row + 2].width)).toBeLessThanOrEqual(PIXEL);
    expect(Math.abs(nine[row].x - nine[0].x)).toBeLessThanOrEqual(PIXEL);
  }
  expect(nine[3].y).toBeGreaterThan(nine[0].y + nine[0].height - PIXEL);
  expect(nine[6].y).toBeGreaterThan(nine[3].y + nine[3].height - PIXEL);

  const one = await showCards(container, 1, 1);
  expect(Math.abs(one[0].width - list.width)).toBeLessThanOrEqual(PIXEL);
});

test("four files need no pages, on any screen", async ({ page }) => {
  await page.setViewportSize({ width: NARROW_WIDTH, height: 740 });
  const container = await openDownloads(page, ROUTES[".json"]);

  await expect(container.getByTestId("download-item")).toHaveCount(FILE_NAMES.length);
  await expect(container.getByTestId("downloads-pages")).toHaveCount(0);
});
