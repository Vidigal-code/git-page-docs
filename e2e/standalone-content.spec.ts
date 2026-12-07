import { expect, test } from "@playwright/test";

const CONTENT = [
  { type: "md", routeId: 1 },
  { type: "source-viewer", routeId: 7 },
  { type: "html", routeId: 29 },
  { type: "video", routeId: 5 },
  { type: "audio", routeId: 12 },
  { type: "pdf", routeId: 23 },
  { type: "mmd", routeId: 71 },
] as const;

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
}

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

test("a page without the requested content says so", async ({ page }) => {
  await page.goto("/?menu=en&id=71&only=video");
  const view = page.getByTestId("standalone-view");
  await expect(view.getByTestId("standalone-unavailable")).toHaveText("This content is not available.", { timeout: 30_000 });
  await expect(page.getByRole("banner")).toHaveCount(0);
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
