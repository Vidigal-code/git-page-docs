import { expect, test } from "@playwright/test";

const CONTENT = [
  { type: "md", routeId: 1 },
  { type: "source-viewer", routeId: 7 },
  { type: "html", routeId: 29 },
  { type: "video", routeId: 5 },
  { type: "audio", routeId: 12 },
  { type: "pdf", routeId: 23 },
  { type: "mmd", routeId: 71 },
  { type: "code", routeId: 82 },
  { type: "downloads", routeId: 90 },
  { type: "links", routeId: 110 },
  { type: "home", routeId: 100 },
] as const;
/** Room for rounding when a middle is compared. */
const CENTER_TOLERANCE = 2;
/** Space the view keeps around its content. */
const VIEW_PADDING = 16;
/** Space kept at the left and at the right: a share of the width, never under the least nor over the most. */
const SIDE_SPACE = { least: 20, share: 0.04, most: 64 };
const COVER_ROUTE_ID = 100;
/** Space the cover of the documentation sets at each side of itself, on a phone, on a laptop and on a wide screen. */
const COVER_SIDE_SPACE = [
  { width: 360, height: 780, side: 24 },
  { width: 1366, height: 768, side: 81.96 },
  { width: 1920, height: 950, side: 112 },
];

/** Where the content of the view stands in the viewport: its edges, and the size of the viewport. */
function contentPlacement(view: Element) {
  const boxes = [...view.children].map((child) => child.getBoundingClientRect()).filter((box) => box.height > 0);
  return {
    top: Math.min(...boxes.map((box) => box.top)) + scrollY,
    bottom: Math.max(...boxes.map((box) => box.bottom)) + scrollY,
    left: Math.min(...boxes.map((box) => box.left)),
    right: Math.max(...boxes.map((box) => box.right)),
    viewportWidth: document.documentElement.clientWidth,
    viewportHeight: innerHeight,
  };
}

for (const { type, routeId } of CONTENT) {
  test(`${type}: the container links to a view with only that content`, async ({ page }) => {
    await page.goto(`/?menu=en&id=${routeId}`);
    const link = page.getByRole("main").getByTestId("standalone-link").first();
    await expect(link).toBeVisible({ timeout: 30_000 });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAccessibleName("Open only this content in a new tab");

    const href = await link.getAttribute("href");
    expect(href).not.toBeNull();
    const params = new URL(href as string, "http://localhost").searchParams;
    expect(Object.fromEntries(params)).toMatchObject({ menu: "en", id: String(routeId), only: type });

    await page.goto(href as string);
    const view = page.getByTestId("standalone-view");
    await expect(view).toBeVisible({ timeout: 30_000 });
    await expect(view).toHaveAttribute("data-content-type", type);
    // Nothing of the documentation around the content: no header, menu, footer or link back to this view.
    await expect(page.getByRole("banner")).toHaveCount(0);
    // Navigation that belongs to the content itself (a table of contents, a file tree) is the only one left.
    await expect(page.getByRole("navigation")).toHaveCount(await view.getByRole("navigation").count());
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveCount(0);
    await expect(page.getByRole("contentinfo")).toHaveCount(0);
    await expect(view.getByTestId("standalone-link")).toHaveCount(0);
    await expect(view.getByTestId("standalone-unavailable")).toHaveCount(0);
    await expect(view.locator("> *").first()).toBeVisible();
  });

  // An HTML page on its own takes the whole screen instead: see the HTML container scenarios.
  if (type === "html") continue;

  test(`${type} content on its own stands in the middle of the screen`, async ({ page }) => {
    await page.goto(`/?menu=en&id=${routeId}&only=${type}`);
    const view = page.getByTestId("standalone-view");
    await expect(view.locator("> *").first()).toBeVisible({ timeout: 30_000 });
    await page.evaluate(() => document.fonts.ready);

    await expect(async () => {
      const placement = await view.evaluate(contentPlacement);
      expect(Math.abs((placement.left + placement.right) / 2 - placement.viewportWidth / 2)).toBeLessThanOrEqual(CENTER_TOLERANCE);
      const sideSpace = Math.min(SIDE_SPACE.most, Math.max(SIDE_SPACE.least, placement.viewportWidth * SIDE_SPACE.share));
      expect(placement.left).toBeGreaterThanOrEqual(sideSpace - CENTER_TOLERANCE);
      expect(placement.right).toBeLessThanOrEqual(placement.viewportWidth - sideSpace + CENTER_TOLERANCE);
      const fits = placement.bottom - placement.top <= placement.viewportHeight - 2 * VIEW_PADDING;
      // A content taller than the screen starts at the top, so its beginning is never cut.
      if (fits) expect(Math.abs((placement.top + placement.bottom) / 2 - placement.viewportHeight / 2)).toBeLessThanOrEqual(CENTER_TOLERANCE);
      else expect(placement.top).toBeLessThanOrEqual(VIEW_PADDING + CENTER_TOLERANCE);
    }).toPass({ timeout: 15_000 });
  });
}

test("the cover on its own keeps at both sides the room its configuration sets, more than other content", async ({ page }) => {
  await page.goto(`/?menu=en&id=${COVER_ROUTE_ID}&only=home`);
  const view = page.getByTestId("standalone-view");
  await expect(view.locator("> *").first()).toBeVisible({ timeout: 30_000 });

  for (const { width, height, side } of COVER_SIDE_SPACE) {
    await page.setViewportSize({ width, height });
    await expect(async () => {
      const placement = await view.evaluate(contentPlacement);
      expect(Math.abs(placement.left - side), `left side at ${width}px`).toBeLessThanOrEqual(CENTER_TOLERANCE);
      expect(Math.abs(placement.viewportWidth - placement.right - side), `right side at ${width}px`).toBeLessThanOrEqual(CENTER_TOLERANCE);
      const otherContent = Math.min(SIDE_SPACE.most, Math.max(SIDE_SPACE.least, placement.viewportWidth * SIDE_SPACE.share));
      expect(placement.left).toBeGreaterThan(otherContent);
    }).toPass({ timeout: 15_000 });
  }
});

test("the fullscreen button stays beside the new link", async ({ page }) => {
  await page.goto("/?menu=en&id=5");
  const main = page.getByRole("main");
  await expect(main.getByTestId("standalone-link").first()).toBeVisible({ timeout: 30_000 });
  const fullscreen = main.locator("button[aria-controls]").first();
  await expect(fullscreen).toBeVisible();
  const [linkBox, buttonBox] = await Promise.all([main.getByTestId("standalone-link").first().boundingBox(), fullscreen.boundingBox()]);
  if (!linkBox || !buttonBox) throw new Error("both actions must be laid out");
  // Side by side on the same row, without covering each other.
  expect(Math.abs(linkBox.y - buttonBox.y)).toBeLessThan(2);
  expect(linkBox.x + linkBox.width).toBeLessThanOrEqual(buttonBox.x);
});

test("a page without the requested content opens in the documentation as usual", async ({ page }) => {
  await page.goto("/?menu=en&id=71&only=video");
  await expect(page.getByRole("banner")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("standalone-view")).toHaveCount(0);
  // What the page does have is there to be read, with the documentation around it.
  await expect(page.getByRole("main").getByTestId("mmd-viewport")).toBeVisible({ timeout: 30_000 });
});

test("a cover asked for as a document opens as the home page of the documentation", async ({ page }) => {
  await page.goto(`/?menu=en&id=${COVER_ROUTE_ID}&only=md`);
  await expect(page.getByRole("banner")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("standalone-view")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 30_000 });
});

test("the way home from a document opened on its own opens the home page in the documentation", async ({ page }) => {
  await page.goto("/?menu=en&id=1&only=md");
  const view = page.getByTestId("standalone-view");
  const home = view.getByRole("navigation", { name: "Breadcrumb" }).getByRole("button", { name: "Home", exact: true });
  await expect(home).toBeVisible({ timeout: 30_000 });
  await home.click();

  // Another page is not the content that was opened on its own: it comes with the documentation around it.
  await expect(page).toHaveURL(new RegExp(`[?&]id=${COVER_ROUTE_ID}(&|$)`));
  await expect(page).not.toHaveURL(/[?&]only=/);
  await expect(page.getByTestId("standalone-view")).toHaveCount(0);
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("main").getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 30_000 });
});

test("an unknown content type opens the documentation as usual", async ({ page }) => {
  await page.goto("/?menu=en&id=71&only=everything");
  await expect(page.getByRole("banner")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("standalone-view")).toHaveCount(0);
});

test("the source viewer link does not cover the GitHub link", async ({ page }) => {
  await page.goto("/?menu=en&id=7");
  const main = page.getByRole("main");
  const link = main.getByTestId("standalone-link").first();
  await expect(link).toBeVisible({ timeout: 30_000 });
  const github = main.getByRole("link", { name: "GitHub", exact: true }).first();
  const [linkBox, githubBox] = await Promise.all([link.boundingBox(), github.boundingBox()]);
  if (!linkBox || !githubBox) throw new Error("both links must be laid out");
  const apart = linkBox.x >= githubBox.x + githubBox.width || githubBox.x >= linkBox.x + linkBox.width
    || linkBox.y >= githubBox.y + githubBox.height || githubBox.y >= linkBox.y + linkBox.height;
  expect(apart).toBe(true);
});
