import { expect, test, type Locator, type Page } from "@playwright/test";

/** A page of the documentation whose text links to other documents by the names of their files. */
const PAGE_ID = 20;
const PAGE_TITLE = "Navigation and nested menus";
const LINK = { name: "Configure the document guide", id: 43 };
const HEADING = { id: "filter-by-an-element-id", name: "Filter by an element ID" };
const READY_TIMEOUT_MS = 30_000;

type MarkedWindow = Window & { linkMark?: boolean };

/** Marks the document of the browser: the mark is gone once the site is loaded again. */
const markDocument = (page: Page) => page.evaluate(() => { (window as MarkedWindow).linkMark = true; });
const isSameDocument = (page: Page) => page.evaluate(() => (window as MarkedWindow).linkMark === true);

const title = (page: Page): Locator => page.getByRole("main").locator("[data-markdown] h1").first();

async function openLinkedPage(page: Page): Promise<Locator> {
  await page.goto(`/?menu=en&lang=en&id=${PAGE_ID}`, { waitUntil: "domcontentloaded" });
  await expect(title(page)).toHaveText(PAGE_TITLE, { timeout: READY_TIMEOUT_MS });
  await markDocument(page);
  return page.getByRole("main").locator("[data-markdown]").getByRole("link", { name: LINK.name, exact: true });
}

test("a link from a document to another shows it in place, and Back returns to the one being read", async ({ page }) => {
  const link = await openLinkedPage(page);
  await link.click();

  await expect(title(page)).toHaveText(LINK.name);
  await expect(page).toHaveURL(new RegExp(`[?&]id=${LINK.id}(&|$)`));
  await page.goBack();
  await expect(title(page)).toHaveText(PAGE_TITLE);
  await page.goForward();
  await expect(title(page)).toHaveText(LINK.name);
  expect(await isSameDocument(page)).toBe(true);
});

test("Back returns to the page the site opened at, whose address names no page", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(title(page)).toBeVisible({ timeout: READY_TIMEOUT_MS });
  const opened = await title(page).innerText();
  expect(opened).not.toBe(LINK.name);
  await markDocument(page);
  const text = page.getByRole("main").locator("[data-markdown] p").first();
  await text.evaluate((element, { id, name }) => { element.innerHTML = `<a href="?menu=en&lang=en&id=${id}">${name}</a>`; }, LINK);
  await text.getByRole("link", { name: LINK.name, exact: true }).click();

  await expect(title(page)).toHaveText(LINK.name);
  await page.goBack();
  await expect(title(page)).toHaveText(opened);
  expect(await isSameDocument(page)).toBe(true);
});

test("the address of the link opens the same document in another tab", async ({ context, page }) => {
  const link = await openLinkedPage(page);
  const [tab] = await Promise.all([context.waitForEvent("page"), link.click({ modifiers: ["ControlOrMeta"] })]);

  await expect(title(tab)).toHaveText(LINK.name, { timeout: READY_TIMEOUT_MS });
  await expect(title(page)).toHaveText(PAGE_TITLE);
});

test("a link to a heading of another document stops at it, in one step", async ({ page }) => {
  const link = await openLinkedPage(page);
  await link.evaluate((element, id) => element.setAttribute("href", `${element.getAttribute("href")}#${id}`), HEADING.id);
  await link.click();

  await expect(page.getByRole("main").getByRole("heading", { name: HEADING.name, exact: true })).toBeInViewport();
  await expect(page).toHaveURL(new RegExp(`#${HEADING.id}$`));
  await page.goBack();
  await expect(title(page)).toHaveText(PAGE_TITLE);
});
