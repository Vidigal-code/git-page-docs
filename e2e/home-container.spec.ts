import { expect, test, type Locator, type Page } from "@playwright/test";

/** The cover of the documentation. */
const COVER_ID = 100;
const READY_TIMEOUT_MS = 30_000;
const WIDE = { width: 1280, height: 720 };
const NARROW = { width: 360, height: 740 };
/** Room for rounding when two boxes are compared. */
const PIXEL = 1;

async function openCover(page: Page, id: number, query = "", language = "en"): Promise<Locator> {
  await page.goto(`/?lang=${language}&menu=${language}&id=${id}${query}`);
  const cover = page.getByTestId("home-container");
  await expect(cover.getByTestId("home-title")).toBeVisible({ timeout: READY_TIMEOUT_MS });
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  return cover;
}

type MarkedWindow = Window & { coverMark?: boolean };

/** Marks the document a cover is in: the mark is still there after a page is shown in place, and gone once the site is loaded again. */
const markDocument = (page: Page) => page.evaluate(() => { (window as MarkedWindow).coverMark = true; });
const isSameDocument = (page: Page) => page.evaluate(() => (window as MarkedWindow).coverMark === true);

const overflowOf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("the cover introduces the documentation and leads into it", async ({ page }) => {
  const cover = await openCover(page, COVER_ID);

  await expect(cover.getByRole("heading", { level: 1 })).toHaveText("GitPageDocs");
  await expect(cover.getByTestId("home-introduction")).toContainText("Write your pages in Markdown");
  await expect(cover.getByTestId("home-command")).toHaveText("npx @gitpagedocs/cli");
  await expect(cover.getByTestId("home-action")).toHaveText(["Open the documentation", "Project overview", "See it on GitHub"]);
  await expect(cover.getByTestId("home-feature")).toHaveCount(4);
  await expect(cover.getByTestId("home-video")).toHaveAttribute("src", /\/videos\/introduction-en\.mp4$/);
  await expect.poll(() => overflowOf(page)).toBeLessThanOrEqual(PIXEL);
});

test("the cover is as tall as the screen", async ({ page }) => {
  const cover = await openCover(page, COVER_ID);

  const { bottom, viewport } = await cover.evaluate((element) => ({ bottom: element.getBoundingClientRect().bottom + scrollY, viewport: innerHeight }));
  expect(bottom).toBeGreaterThanOrEqual(viewport - PIXEL);
});

test("the cover speaks the language of the reader", async ({ page }) => {
  const cover = await openCover(page, COVER_ID, "", "pt");

  await expect(cover.getByTestId("home-action")).toHaveText(["Abrir a documentação", "Visão geral do projeto", "Ver no GitHub"]);
  await expect(cover.getByTestId("home-video")).toHaveAttribute("src", /\/videos\/introduction-pt\.mp4$/);
});

test("the first action of the cover shows the documentation in place, in the same language", async ({ page }) => {
  const cover = await openCover(page, COVER_ID, "", "pt");

  await markDocument(page);
  await cover.getByTestId("home-action").first().click();

  await expect(page).toHaveURL(/[?&]id=1(&|$)/);
  await expect(page).toHaveURL(/[?&]menu=pt(&|$)/);
  await expect(page.getByTestId("home-container")).toHaveCount(0);
  expect(await isSameDocument(page)).toBe(true);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
});

test("an action that leaves the documentation opens beside it", async ({ page }) => {
  const cover = await openCover(page, COVER_ID);
  const repository = cover.getByTestId("home-action").last();

  await expect(repository).toHaveAttribute("href", "https://github.com/Vidigal-code/git-page-docs");
  await expect(repository).toHaveAttribute("target", "_blank");
  await expect(repository).toHaveAttribute("rel", /noopener/);
});

test("every part of the cover is shown once its entrance ends", async ({ page }) => {
  const cover = await openCover(page, COVER_ID);

  for (const part of ["home-title", "home-introduction", "home-command", "home-video"]) {
    await expect.poll(() => cover.getByTestId(part).evaluate((element) => {
      let opacity = 1;
      for (let node: Element | null = element; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
      return opacity;
    })).toBe(1);
  }
  await expect(cover.getByTestId("home-action").first()).toBeVisible();
});

test("on a wide screen the introduction and the video stand side by side", async ({ page }) => {
  await page.setViewportSize(WIDE);
  const cover = await openCover(page, COVER_ID);

  const title = await cover.getByTestId("home-title").boundingBox();
  const video = await cover.getByTestId("home-video").boundingBox();
  expect(video!.x).toBeGreaterThan(title!.x + title!.width - PIXEL);
  await expect(cover.getByTestId("home-video")).toHaveAttribute("playsinline", "");
});

test("on a narrow screen the video stands under the introduction and plays in fullscreen", async ({ page }) => {
  await page.setViewportSize(NARROW);
  const cover = await openCover(page, COVER_ID);

  const command = await cover.getByTestId("home-command").boundingBox();
  const video = await cover.getByTestId("home-video").boundingBox();
  expect(video!.y).toBeGreaterThan(command!.y);
  expect(video!.width).toBeLessThanOrEqual(NARROW.width);
  // Without `playsinline`, a phone browser opens the video in its own fullscreen player.
  await expect(cover.getByTestId("home-video")).not.toHaveAttribute("playsinline");
  await expect.poll(() => overflowOf(page)).toBeLessThanOrEqual(PIXEL);
});

test("the cover opens on its own, with nothing of the documentation around it", async ({ page }) => {
  const cover = await openCover(page, COVER_ID, "&only=home");

  await expect(cover.getByRole("heading", { level: 1 })).toHaveText("GitPageDocs");
  // The only navigation left on the page is the one the cover itself asks for.
  await expect(page.getByRole("navigation")).toHaveCount(1);
  await expect(cover.getByRole("navigation")).toHaveCount(1);
  await expect.poll(() => overflowOf(page)).toBeLessThanOrEqual(PIXEL);
});

test("an action of a cover opened on its own loads the documentation around the page", async ({ page }) => {
  const cover = await openCover(page, COVER_ID, "&only=home");

  await markDocument(page);
  await cover.getByTestId("home-action").first().click();

  await expect(page).toHaveURL(/[?&]id=1(&|$)/);
  await expect(page).not.toHaveURL(/[?&]only=/);
  await expect(page.getByTestId("standalone-view")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: READY_TIMEOUT_MS });
  expect(await isSameDocument(page)).toBe(false);
});

test("the sections come under the first screen, in the order the configuration writes them", async ({ page }) => {
  await page.setViewportSize(WIDE);
  const cover = await openCover(page, COVER_ID);
  const sections = cover.getByTestId("home-section");

  await expect(sections).toHaveCount(2);
  await expect(sections.nth(0)).toHaveAttribute("data-type", "cards");
  await expect(sections.nth(1)).toHaveAttribute("data-type", "images");
  await expect(sections.nth(0).getByRole("heading", { level: 2 })).toHaveText("Where to start");
  const firstSectionTop = await sections.first().evaluate((element) => element.getBoundingClientRect().top + scrollY);
  expect(firstSectionTop).toBeGreaterThanOrEqual(WIDE.height / 2);
});

test("a section enters when it reaches the screen and its cards open pages of the documentation", async ({ page }) => {
  const cover = await openCover(page, COVER_ID, "", "pt");
  const cards = cover.getByTestId("home-card");

  await cards.first().scrollIntoViewIfNeeded();
  await expect.poll(() => cards.first().evaluate((element) => {
    let opacity = 1;
    for (let node: Element | null = element; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
    return opacity;
  })).toBe(1);
  await expect(cards).toHaveCount(3);
  await expect(cards.locator("h3")).toHaveText(["Primeiros passos", "Visão geral", "A sua capa"]);

  await markDocument(page);
  await cards.last().getByRole("link").click();

  await expect(page).toHaveURL(/[?&]id=48(&|$)/);
  await expect(page).toHaveURL(/[?&]menu=pt(&|$)/);
  await expect(page.getByTestId("home-container")).toHaveCount(0);
  expect(await isSameDocument(page)).toBe(true);
});

test("the picture of a section says what it shows and stays inside the cover on a narrow screen", async ({ page }) => {
  await page.setViewportSize(NARROW);
  const cover = await openCover(page, COVER_ID);
  const picture = cover.getByTestId("home-section-image");

  await picture.scrollIntoViewIfNeeded();
  await expect(picture).toHaveAttribute("alt", "The documentation site open in a browser");
  await expect(picture).toHaveAttribute("src", /\/videos\/introduction-en\.jpg$/);
  await expect(cover.getByRole("figure")).toContainText("The first steps page");
  const box = await picture.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(NARROW.width);
  const cards = cover.getByTestId("home-card");
  const [first, second] = await Promise.all([cards.nth(0).boundingBox(), cards.nth(1).boundingBox()]);
  expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height - PIXEL);
  await expect.poll(() => overflowOf(page)).toBeLessThanOrEqual(PIXEL);
});

test("the navigation of the cover leads forward, with the look of the buttons of the documentation", async ({ page }) => {
  await page.setViewportSize(WIDE);
  const cover = await openCover(page, COVER_ID, "", "pt");
  const navigation = cover.getByTestId("home-navigation");
  const next = cover.getByTestId("home-navigation-next");

  await expect(navigation).toHaveCount(1);
  await expect(navigation).toHaveAttribute("aria-label", "Navegação da capa");
  await expect(cover.getByTestId("home-navigation-previous")).toHaveCount(0);
  await expect(next).toHaveText("Primeiros passos");
  await next.scrollIntoViewIfNeeded();
  const [bar, link, lastSection] = await Promise.all([navigation.boundingBox(), next.boundingBox(), cover.getByTestId("home-section").last().boundingBox()]);
  expect(link!.y).toBeGreaterThanOrEqual(lastSection!.y + lastSection!.height - PIXEL);
  expect(bar!.x + bar!.width - (link!.x + link!.width)).toBeLessThanOrEqual(PIXEL);
  expect(link!.height).toBeGreaterThanOrEqual(44 - PIXEL);

  await markDocument(page);
  await next.click();

  await expect(page).toHaveURL(/[?&]id=1(&|$)/);
  await expect(page).toHaveURL(/[?&]menu=pt(&|$)/);
  await expect(page.getByTestId("home-container")).toHaveCount(0);
  expect(await isSameDocument(page)).toBe(true);
});

test("the navigation stays inside the cover on a narrow screen", async ({ page }) => {
  await page.setViewportSize(NARROW);
  const cover = await openCover(page, COVER_ID);
  const next = cover.getByTestId("home-navigation-next");

  await next.scrollIntoViewIfNeeded();
  const link = await next.boundingBox();
  expect(link!.x).toBeGreaterThanOrEqual(0);
  expect(link!.x + link!.width).toBeLessThanOrEqual(NARROW.width + PIXEL);
  await expect.poll(() => overflowOf(page)).toBeLessThanOrEqual(PIXEL);
});
