import { expect, test, type Page } from "@playwright/test";

const PLAYER_SCRIPT = "https://v8.js-dos.com/latest/js-dos.js";
const PLAYER_STYLES = "https://v8.js-dos.com/latest/js-dos.css";

test("the HTML example keeps its title outside the frame and offers only the native game controls", async ({ page }) => {
  const playerRequests: string[] = [];
  await page.route(PLAYER_STYLES, (route) => route.fulfill({ contentType: "text/css", body: "" }));
  await page.route(PLAYER_SCRIPT, (route) => {
    playerRequests.push(route.request().url());
    return route.fulfill({
      contentType: "text/javascript",
      body: `window.Dos = (element, options) => {
        if (options.autoStart !== false) throw new Error("The game must wait for Play");
        const play = document.createElement("button");
        play.textContent = "Play";
        play.addEventListener("click", () => {
          const canvas = document.createElement("canvas");
          canvas.setAttribute("aria-label", "DOOM display");
          element.append(canvas);
          play.remove();
        });
        element.append(play);
        return { stop: () => Promise.resolve(), setNoCloud: () => undefined };
      };`,
    });
  });
  await page.goto("/?menu=en&id=29");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "DOOM: HTML example", exact: true })).toBeVisible();
  await expect(main.getByText("Play DOOM in an HTML container using the player’s native controls.", { exact: true })).toBeVisible();
  const frame = main.frameLocator('iframe[title="HTML content"]');
  await expect(frame.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  await expect(frame.getByRole("heading")).toHaveCount(0);
  await expect(frame.getByRole("link")).toHaveCount(0);
  await expect(frame.locator("main > p")).toHaveCount(0);
  await expect(frame.locator("#doom-status")).toBeHidden();
  await expect(frame.getByLabel("DOOM display")).toHaveCount(0);
  await frame.getByRole("button", { name: "Play", exact: true }).click();
  await expect(frame.getByLabel("DOOM display")).toBeVisible();
  expect(playerRequests).toEqual([PLAYER_SCRIPT]);
  expect(await main.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(2);
  await main.screenshot({ path: `test-results/html-doom-${test.info().project.name}.png` });
});

test("the HTML example shows a message only when the player cannot load", async ({ page }) => {
  await page.route(PLAYER_STYLES, (route) => route.fulfill({ contentType: "text/css", body: "" }));
  await page.route(PLAYER_SCRIPT, (route) => route.abort("failed"));
  await page.goto("/?menu=en&id=29");
  const frame = page.getByRole("main").frameLocator('iframe[title="HTML content"]');
  await expect(frame.getByRole("status")).toContainText("The player could not load");
  await expect(frame.getByRole("status")).toContainText("reload this page to try again");
  await expect(frame.getByRole("heading")).toHaveCount(0);
  await expect(frame.getByRole("link")).toHaveCount(0);
  await expect(frame.getByRole("button")).toHaveCount(0);
});

const FRAMED_PAGE = "https://vidigal-code.github.io/git-page-docs/introduction-guide/";
/** A phone and a wide screen: the frame must be usable on both. */
const FRAME_VIEWPORTS = [{ width: 360, height: 780 }, { width: 1366, height: 768 }];
const LEAST_FRAME_HEIGHT = 480;

test("an HTML container shows a whole page of another address, which works as it does on its own", async ({ page }) => {
  await page.route(`${FRAMED_PAGE}**`, (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><title>API console</title><h1>API console</h1>
      <form onsubmit="event.preventDefault(); document.querySelector('output').textContent = 'Sent ' + new FormData(event.target).get('token');">
        <input name="token" aria-label="Token" /><button>Authorize</button>
      </form><output></output>`,
  }));
  await page.goto("/?menu=en&id=94");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "External page: HTML example", exact: true })).toBeVisible();
  const frame = main.locator('iframe[title="HTML content"]');
  await expect(frame).toHaveAttribute("src", FRAMED_PAGE);
  const sandbox = (await frame.getAttribute("sandbox"))?.split(" ") ?? [];
  expect(sandbox).toEqual(expect.arrayContaining(["allow-scripts", "allow-forms", "allow-modals", "allow-downloads"]));
  expect(sandbox).not.toContain("allow-top-navigation");

  // A form of the page is sent inside the frame.
  const framed = frame.contentFrame();
  await expect(framed.getByRole("heading", { name: "API console", exact: true })).toBeVisible();
  await framed.getByLabel("Token").fill("abc");
  await framed.getByRole("button", { name: "Authorize", exact: true }).click();
  await expect(framed.locator("output")).toHaveText("Sent abc");

  // The page can always be opened on its own, whatever its site answers to a frame.
  const link = main.getByTestId("html-open-page");
  await expect(link).toHaveAttribute("href", FRAMED_PAGE);
  await expect(link).toHaveAttribute("target", "_blank");

  for (const viewport of FRAME_VIEWPORTS) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => (await frame.boundingBox())?.height ?? 0, { message: `frame height at ${viewport.width}px` }).toBeGreaterThanOrEqual(LEAST_FRAME_HEIGHT);
    const box = await frame.boundingBox();
    expect(box && box.x >= 0 && box.x + box.width <= viewport.width + 1, `frame inside a ${viewport.width}px screen`).toBe(true);
  }
});

const SMALL_SCREENS = [{ width: 360, height: 780 }, { width: 412, height: 968 }];
const WIDE_SCREEN = { width: 1366, height: 768 };
/** Room for rounding when two boxes are compared. */
const BOX_TOLERANCE = 1;
const HTML_FRAME = 'iframe[title="HTML content"]';
const HTML_ROUTES = [{ routeId: 94, kind: "a page of another address" }, { routeId: 29, kind: "an inline page" }];

/** Answers for the sites the two examples ask: the framed address, and the player of the inline one, of no use here. */
async function stubExampleSites(page: Page): Promise<void> {
  await page.route(`${FRAMED_PAGE}**`, (route) => route.fulfill({
    contentType: "text/html",
    body: "<!doctype html><title>API console</title><h1>API console</h1><a href=\"#more\">More</a>",
  }));
  await page.route(`${new URL(PLAYER_SCRIPT).origin}/**`, (route) => route.abort());
}

for (const { routeId, kind } of HTML_ROUTES) {
  test(`${kind} fills its area on a small screen, with no scroll box around it`, async ({ page }) => {
    await stubExampleSites(page);
    await page.goto(`/?menu=en&id=${routeId}`);
    const frame = page.getByRole("main").locator(HTML_FRAME);
    await expect(frame).toBeVisible({ timeout: 30_000 });
    for (const viewport of SMALL_SCREENS) {
      await page.setViewportSize(viewport);
      // The page scrolls inside its own frame: an area that scrolled too would hold the finger of the reader for nothing.
      await expect.poll(() => frame.evaluate((element, tolerance) => {
        const wrapper = element.parentElement as HTMLElement;
        const frameBox = element.getBoundingClientRect();
        const wrapperBox = wrapper.getBoundingClientRect();
        return {
          asWideAsItsArea: Math.abs(frameBox.width - wrapperBox.width) <= tolerance,
          asTallAsItsArea: Math.abs(frameBox.height - wrapperBox.height) <= tolerance,
          scrollDown: wrapper.scrollHeight - wrapper.clientHeight,
          scrollAside: wrapper.scrollWidth - wrapper.clientWidth,
        };
      }, BOX_TOLERANCE), { message: `frame and its area at ${viewport.width}px` })
        .toEqual({ asWideAsItsArea: true, asTallAsItsArea: true, scrollDown: 0, scrollAside: 0 });
    }
  });

  test(`the content-only view of ${kind} is the page alone, as large as the screen`, async ({ page }) => {
    await stubExampleSites(page);
    await page.goto(`/?menu=en&id=${routeId}&only=html`);
    const view = page.getByTestId("standalone-view");
    const frame = view.locator(HTML_FRAME);
    await expect(frame).toBeVisible({ timeout: 30_000 });
    // Nothing beside the page: no title, link or button of the documentation.
    await expect(view.getByRole("heading")).toHaveCount(0);
    await expect(view.getByRole("link")).toHaveCount(0);
    await expect(view.getByRole("button")).toHaveCount(0);
    for (const viewport of [...SMALL_SCREENS, WIDE_SCREEN]) {
      await page.setViewportSize(viewport);
      await expect.poll(() => frame.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return {
          left: Math.round(box.left), top: Math.round(box.top), width: Math.round(box.width), height: Math.round(box.height),
          pageScroll: document.documentElement.scrollHeight - window.innerHeight,
        };
      }), { message: `frame over the whole ${viewport.width}px screen, with nothing to scroll to` }).toEqual({ left: 0, top: 0, ...viewport, pageScroll: 0 });
    }
  });
}
