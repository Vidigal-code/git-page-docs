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

test("the first action of the cover opens the documentation in the same language", async ({ page }) => {
  const cover = await openCover(page, COVER_ID, "", "pt");

  await cover.getByTestId("home-action").first().click();

  await expect(page).toHaveURL(/[?&]id=1(&|$)/);
  await expect(page).toHaveURL(/[?&]menu=pt(&|$)/);
  await expect(page.getByTestId("home-container")).toHaveCount(0);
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
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect.poll(() => overflowOf(page)).toBeLessThanOrEqual(PIXEL);
});
