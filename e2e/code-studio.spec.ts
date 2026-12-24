import { test, expect, type Page } from "@playwright/test";

/** The dev server compiles the page on its first visit. */
const CLIENT_READY_TIMEOUT_MS = 30_000;
/** Time the container takes to show a language that was chosen. */
const LANGUAGE_SHOWN_TIMEOUT_MS = 1_000;
const MAX_OVERFLOW_PX = 2;
const STUDIO_URL = "/code-studio?theme=aurora-dark&modetheme=dark";
/** The pages the search screen leads to, in the order it lists them. */
const SEARCH_ENTRIES = ["Introduction", "View code", "Write code", "Create docs"];

/**
 * The studio only exists in repository-search builds, so this spec runs in the
 * `guide-*` Playwright projects against the repository-search dev server.
 */
async function openStudio(page: Page, url = STUDIO_URL) {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("code-workbench")).toBeVisible({ timeout: CLIENT_READY_TIMEOUT_MS });
  // The page comes already drawn from the server: it takes what is typed only once React holds its form.
  await page.waitForFunction(
    () => Object.keys(document.querySelector('[data-testid="studio-form"]') ?? {}).some((key) => key.startsWith("__reactProps")),
    undefined,
    { timeout: CLIENT_READY_TIMEOUT_MS },
  );
}

/**
 * React holds the form a moment before it listens to it, and a choice made in
 * between is dropped and the list goes back: the choice is made again until
 * the container shows it.
 */
async function chooseLanguage(page: Page, language: string) {
  const languages = page.getByTestId("studio-form").getByRole("combobox", { name: "Language" });
  await expect(async () => {
    await languages.selectOption(language);
    await expect(page.getByTestId("code-workbench")).toHaveAttribute("data-language", language, { timeout: LANGUAGE_SHOWN_TIMEOUT_MS });
  }).toPass({ timeout: CLIENT_READY_TIMEOUT_MS });
}

test("runs in the browser the JavaScript program that is written and compares it with the expected output", async ({ page }) => {
  await openStudio(page);
  await page.getByTestId("studio-source").fill("console.log(40 + 2);\n");
  await page.getByTestId("studio-output").fill("42\n");

  const workbench = page.getByTestId("code-workbench");
  await workbench.getByTestId("code-run").click();
  await expect(workbench.getByTestId("code-verdict")).toHaveAttribute("data-matches", "true");

  await page.getByTestId("studio-output").fill("41\n");
  await page.getByTestId("code-workbench").getByTestId("code-run").click();
  await expect(page.getByTestId("code-workbench").getByTestId("code-verdict")).toHaveAttribute("data-matches", "false");
});

test("follows the steps written for a Java program and plays them to the end", async ({ page }) => {
  await openStudio(page);
  await chooseLanguage(page, "java");
  await expect(page.getByTestId("studio-source")).toHaveValue(/System\.out\.println\(a \+ b\);/);

  await page.getByTestId("studio-step-3-note").fill("The sum is printed");
  await page.getByTestId("code-workbench").getByTestId("code-run-to-end").click();
  await expect(page.getByTestId("code-workbench")).toContainText("The sum is printed");
  await expect(page.getByTestId("code-workbench").getByTestId("code-verdict")).toHaveAttribute("data-matches", "true");
});

test("downloads the configuration and the program of the chosen language", async ({ page }) => {
  await openStudio(page);
  await chooseLanguage(page, "rust");

  const [config] = await Promise.all([page.waitForEvent("download"), page.getByTestId("studio-download-config").click()]);
  expect(config.suggestedFilename()).toBe("code-rust.json");
  const [source] = await Promise.all([page.waitForEvent("download"), page.getByTestId("studio-download-source").click()]);
  expect(source.suggestedFilename()).toBe("main.rs");
});

test("keeps the page inside the screen and writes it in Portuguese", async ({ page }) => {
  await openStudio(page, `${STUDIO_URL}&lang=pt`);
  await expect(page.getByRole("heading", { level: 1, name: "Estúdio de código" })).toBeVisible();
  const overflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
  expect(overflow).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
});

test("the search screen opens the studio and the studio goes back to the search", async ({ page }) => {
  await page.goto("/?theme=aurora-dark&modetheme=dark", { waitUntil: "domcontentloaded" });
  const openStudioLink = page.getByTestId("open-code-studio");
  await expect(openStudioLink).toBeVisible({ timeout: CLIENT_READY_TIMEOUT_MS });
  await expect(openStudioLink).toHaveText("Write code");

  await openStudioLink.click();
  await expect(page).toHaveURL(/\/code-studio\/?(\?|$)/, { timeout: CLIENT_READY_TIMEOUT_MS });
  await expect(page.getByTestId("code-studio")).toBeVisible({ timeout: CLIENT_READY_TIMEOUT_MS });

  const back = page.getByTestId("studio-back");
  await expect(back).toHaveText("Back to the search");
  await back.click();
  await expect(page.getByTestId("open-code-studio")).toBeVisible({ timeout: CLIENT_READY_TIMEOUT_MS });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
});

test("the entries of the search screen have one size and one line of text, side by side on a wide screen and two by two on a narrow one", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?theme=aurora-dark&modetheme=dark", { waitUntil: "domcontentloaded" });
  const entries = page.getByTestId("search-entries").locator("a");
  await expect(entries).toHaveText(SEARCH_ENTRIES, { timeout: CLIENT_READY_TIMEOUT_MS });
  await expect(page.getByTestId("search-entries").locator("p")).toHaveCount(0);

  const boxes = async () => {
    const all = await Promise.all(SEARCH_ENTRIES.map((_, index) => entries.nth(index).boundingBox()));
    return all.map((box) => {
      if (!box) throw new Error("the entries of the search screen are not laid out");
      return box;
    });
  };
  type Boxes = Awaited<ReturnType<typeof boxes>>;
  const spread = (values: number[]) => Math.max(...values) - Math.min(...values);
  const expectOneSize = (all: Boxes) => {
    expect(spread(all.map((box) => box.width))).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
    expect(spread(all.map((box) => box.height))).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
  };
  /** How many lines each text takes: a label that is cut in two makes its entry look unlike the others. */
  const linesOfText = () => entries.evaluateAll((all) => all.map((entry) => {
    const text = document.createRange();
    text.selectNodeContents(entry.lastElementChild as Element);
    return new Set([...text.getClientRects()].map((line) => Math.round(line.top))).size;
  }));
  const ONE_LINE_EACH = SEARCH_ENTRIES.map(() => 1);
  const rowsOf = (all: Boxes) => [all.slice(0, 2), all.slice(2)];

  const wide = await boxes();
  expect(spread(wide.map((box) => box.y))).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
  wide.slice(1).forEach((box, index) => expect(box.x).toBeGreaterThanOrEqual(wide[index].x + wide[index].width));
  expectOneSize(wide);
  expect(await linesOfText()).toEqual(ONE_LINE_EACH);

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await expect.poll(async () => { const all = await boxes(); return all[2].y - all[0].y; }).toBeGreaterThan(MAX_OVERFLOW_PX);
    const narrow = await boxes();
    for (const [first, second] of rowsOf(narrow)) {
      expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
      expect(second.x).toBeGreaterThanOrEqual(first.x + first.width);
    }
    expectOneSize(narrow);
    expect(await linesOfText()).toEqual(ONE_LINE_EACH);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
  }
});

test("the search screen opens the introduction", async ({ page }) => {
  await page.goto("/?theme=aurora-dark&modetheme=dark", { waitUntil: "domcontentloaded" });
  const introduction = page.getByTestId("open-introduction-guide");
  await expect(introduction).toBeVisible({ timeout: CLIENT_READY_TIMEOUT_MS });

  await introduction.click();
  await expect(page).toHaveURL(/\/introduction-guide\/?(\?|$)/, { timeout: CLIENT_READY_TIMEOUT_MS });
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: CLIENT_READY_TIMEOUT_MS });
});
