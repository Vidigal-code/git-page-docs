import { expect, test, type Locator, type Page } from "@playwright/test";

/** Example routes: the same program in each language, in the four configuration formats. */
const ROUTES = {
  java: { id: 80, format: ".xml" },
  python: { id: 82, format: ".json" },
  typescript: { id: 85, format: ".config.ts" },
  javascript: { id: 86, format: ".config.js" },
} as const;
const LAST_STEP = 9;
const READY_TIMEOUT_MS = 30_000;

async function openProgram(page: Page, language: keyof typeof ROUTES, query = ""): Promise<Locator> {
  await page.goto(`/?menu=en&id=${ROUTES[language].id}${query}`);
  const workbench = page.getByTestId("code-workbench");
  await expect(workbench).toHaveAttribute("data-language", language, { timeout: READY_TIMEOUT_MS });
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  return workbench;
}

for (const [language, { format }] of Object.entries(ROUTES)) {
  test(`the ${language} example, configured in ${format}, shows its program, input, expected output and debugger`, async ({ page }) => {
    const workbench = await openProgram(page, language as keyof typeof ROUTES);

    await expect(workbench.getByTestId("code-listing").getByRole("listitem").first()).toBeVisible();
    await expect(workbench.getByTestId("code-input")).toHaveValue("3\n");
    await expect(workbench.getByTestId("code-expected")).toHaveText("6");
    await expect(workbench.getByTestId("code-debug-step")).toHaveText(`Step 0/${LAST_STEP}`);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}

test("JavaScript runs in the browser with the input typed and is compared with the expected output", async ({ page }) => {
  const workbench = await openProgram(page, "javascript");

  await workbench.getByTestId("code-run").click();
  await expect(workbench.getByTestId("code-stdout")).toHaveText("6");
  await expect(workbench.getByTestId("code-verdict")).toHaveAttribute("data-matches", "true");

  await workbench.getByTestId("code-input").fill("4\n");
  await workbench.getByTestId("code-run").click();
  await expect(workbench.getByTestId("code-stdout")).toHaveText("10");
  // Another input prints something else: the difference from the expected output is told as an error.
  await expect(workbench.getByTestId("code-verdict")).toHaveAttribute("data-matches", "false");
});

test("the reader writes a program, its input and its expected output, and gets the example back", async ({ page }) => {
  const workbench = await openProgram(page, "javascript");

  await workbench.getByTestId("code-edit").click();
  await workbench.getByTestId("code-source").fill('console.log("hello " + readLine());\n');
  await workbench.getByTestId("code-input").fill("world\n");
  await workbench.getByTestId("code-expected-field").fill("hello world");
  await workbench.getByTestId("code-run").click();
  await expect(workbench.getByTestId("code-stdout")).toHaveText("hello world");
  await expect(workbench.getByTestId("code-verdict")).toHaveText("The output matches the expected one.");

  await workbench.getByTestId("code-expected-field").fill("goodbye");
  await expect(workbench.getByTestId("code-verdict")).toHaveText("The output differs from the expected one.");

  await workbench.getByTestId("code-restore").click();
  await expect(workbench.getByTestId("code-input")).toHaveValue("3\n");
  await expect(workbench.getByTestId("code-expected")).toHaveText("6");
  await expect(workbench.getByTestId("code-listing")).toContainText("total");
  await expect(workbench.getByTestId("code-restore")).toHaveCount(0);
});

for (const language of ["java", "typescript"] as const) {
  test(`a changed ${language} example tells that it cannot be run without a service and comes back on restore`, async ({ page }) => {
    const workbench = await openProgram(page, language);
    const play = workbench.getByTestId("code-run-to-end");
    await expect(workbench.getByTestId("code-input")).not.toBeEditable();

    // The expected output can be changed alone: the steps still end, and the difference is an error.
    await workbench.getByTestId("code-edit").click();
    await workbench.getByTestId("code-expected-field").fill("7");
    await play.click();
    await expect(workbench.getByTestId("code-verdict")).toHaveText("The output differs from the expected one.");

    // A changed program or input has no steps, and this page has nothing to run it with.
    await workbench.getByTestId("code-input").fill("5\n");
    await expect(workbench.getByTestId("code-blocked")).toContainText("cannot be run in this page");
    await expect(play).toBeDisabled();

    await workbench.getByTestId("code-restore").click();
    await expect(workbench.getByTestId("code-blocked")).toHaveCount(0);
    await expect(workbench.getByTestId("code-input")).toHaveValue("3\n");
    await play.click();
    await expect(workbench.getByTestId("code-verdict")).toHaveText("The output matches the expected one.");
  });
}

test("a changed program runs with its changes and the original comes back on restore", async ({ page }) => {
  const workbench = await openProgram(page, "javascript");

  await workbench.getByTestId("code-edit").click();
  const source = workbench.getByTestId("code-source");
  await source.fill('console.log("changed " + readLine());\nthrow new Error("stopped here");\n');
  await workbench.getByTestId("code-run").click();
  await expect(workbench.getByTestId("code-stdout")).toHaveText("changed 3");
  await expect(workbench.getByTestId("code-stderr")).toContainText("stopped here");
  // The steps follow the original program: they wait until it is restored.
  await expect(workbench.getByTestId("code-debug-next")).toHaveCount(0);

  await workbench.getByTestId("code-restore").click();
  await expect(workbench.getByTestId("code-debug-next")).toBeEnabled();
});

test("a language without a run service is taken to the end of its steps by the play button beside Edit", async ({ page }) => {
  const workbench = await openProgram(page, "java");
  await expect(workbench.getByTestId("code-run")).toHaveCount(0);
  const play = workbench.getByTestId("code-run-to-end");
  await expect(play).toHaveAccessibleName("Run to the end");
  // Beside the edit button, with the same size.
  const [playBox, editBox] = await Promise.all([play.boundingBox(), workbench.getByTestId("code-edit").boundingBox()]);
  if (!playBox || !editBox) throw new Error("the play and edit buttons must be on screen");
  expect(Math.abs(playBox.height - editBox.height)).toBeLessThanOrEqual(1);
  expect(Math.abs(playBox.width - editBox.width)).toBeLessThanOrEqual(1);

  await play.click();
  await expect(workbench.getByTestId("code-debug-step")).toHaveText(`Step ${LAST_STEP}/${LAST_STEP}`);
  await expect(workbench.getByTestId("code-stdout")).toHaveText("6");
  await expect(workbench.getByTestId("code-variables").getByRole("row", { name: "total 6" })).toBeVisible();
  await expect(workbench.getByTestId("code-listing").locator('li[aria-current="step"]')).toHaveCount(1);
});

test("a language without a run service has no Run button and is still followed step by step", async ({ page }) => {
  const workbench = await openProgram(page, "python");
  await expect(workbench.getByTestId("code-run")).toHaveCount(0);

  const step = workbench.getByTestId("code-debug-step");
  const current = workbench.getByTestId("code-listing").locator('li[aria-current="step"]');
  await workbench.getByTestId("code-debug-next").click();
  await expect(step).toHaveText(`Step 1/${LAST_STEP}`);
  await expect(current).toHaveCount(1);
  await workbench.getByTestId("code-debug-next").click();
  await expect(workbench.getByTestId("code-variables").getByRole("row", { name: "n 3" })).toBeVisible();
  await workbench.getByTestId("code-debug-previous").click();
  await expect(step).toHaveText(`Step 1/${LAST_STEP}`);

  // Continue stops at the breakpoint of the example: the line that prints.
  await workbench.getByTestId("code-debug-continue").click();
  await expect(step).toHaveText(`Step ${LAST_STEP}/${LAST_STEP}`);
  await expect(current).toContainText("print(total)");
  await expect(workbench.getByTestId("code-stdout")).toHaveText("6");
  await expect(workbench.getByTestId("code-variables").getByRole("row", { name: "total 6" })).toBeVisible();
  await expect(workbench.getByTestId("code-debug-next")).toBeDisabled();

  await workbench.getByTestId("code-debug-stop").click();
  await expect(step).toHaveText(`Step 0/${LAST_STEP}`);
  await expect(current).toHaveCount(0);
});

test("the call stack names the function being run", async ({ page }) => {
  const workbench = await openProgram(page, "java");

  await workbench.getByTestId("code-debug-next").click();

  await expect(workbench.getByTestId("code-stack")).toContainText("main");
});

test("a breakpoint set on a line stops the program there", async ({ page }) => {
  const workbench = await openProgram(page, "python");
  const listing = workbench.getByTestId("code-listing");

  await listing.getByRole("button", { name: "Breakpoint on line 2", exact: true }).click();
  await workbench.getByTestId("code-debug-continue").click();

  await expect(listing.locator('li[aria-current="step"]')).toHaveAttribute("data-breakpoint", "");
  await expect(workbench.getByTestId("code-debug-step")).toHaveText(`Step 2/${LAST_STEP}`);
});

test("the steps play on their own and pause", async ({ page }) => {
  const workbench = await openProgram(page, "python");

  await workbench.getByTestId("code-debug-play").click();
  await expect(workbench.getByTestId("code-debug-step")).not.toHaveText(`Step 0/${LAST_STEP}`, { timeout: 10_000 });
  await workbench.getByTestId("code-debug-pause").click();
  await expect(workbench.getByTestId("code-debug-play")).toBeVisible();
});

test("the container opens on its own and fits a narrow screen in one column", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const workbench = await openProgram(page, "javascript", "&only=code");

  await workbench.getByTestId("code-run").click();
  await expect(workbench.getByTestId("code-stdout")).toHaveText("6");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  const listing = await workbench.getByTestId("code-listing").boundingBox();
  const input = await workbench.getByTestId("code-input-panel").boundingBox();
  // Stacked: the panels start below the program, each as wide as the container.
  expect(input!.y).toBeGreaterThanOrEqual(listing!.y + listing!.height - 1);
  expect(input!.x + input!.width).toBeLessThanOrEqual(360);
  for (const control of await workbench.getByTestId("code-debug-bar").getByRole("button").all()) {
    const box = await control.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  }
});

for (const width of [320, 390]) {
  test(`in a ${width}px page the debugger buttons go one below the other, all the same size, and the actions stay squares`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const workbench = await openProgram(page, "javascript");

    const boxes = await workbench.locator('[data-testid="code-debug-bar"] button[data-testid]').evaluateAll((elements) => elements.map((element) => {
      const { left, right, top, bottom, height } = element.getBoundingClientRect();
      return { left, right, top, bottom, height, radius: getComputedStyle(element).borderTopLeftRadius, text: element.textContent ?? "" };
    }));
    expect(boxes).toHaveLength(6);
    const [first] = boxes;
    for (const box of boxes) {
      expect(Math.abs(box.left - first.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.right - first.right)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.height - first.height)).toBeLessThanOrEqual(1);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.radius).toBe(first.radius);
      // Icons only: the name of a button is its label.
      expect(box.text).toBe("");
    }
    for (let index = 1; index < boxes.length; index += 1) expect(boxes[index].top).toBeGreaterThanOrEqual(boxes[index - 1].bottom);
    // Run, edit, copy, download, open and fullscreen.
    const actions = await workbench.getByTestId("code-toolbar").locator("button, a").evaluateAll((elements) => elements.map((element) => {
      const { width: side, height } = element.getBoundingClientRect();
      return `${Math.round(side)}x${Math.round(height)}`;
    }));
    expect(actions).toEqual(Array.from({ length: 6 }, () => "44x44"));
    // The speed takes a row of its own, between the same edges.
    const speed = await workbench.getByTestId("code-debug-bar").getByRole("combobox").evaluate((element) => {
      const { left, right, top, height } = element.getBoundingClientRect();
      return { left, right, top, height };
    });
    expect(Math.abs(speed.left - first.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(speed.right - first.right)).toBeLessThanOrEqual(1);
    expect(speed.height).toBeGreaterThanOrEqual(44);
    expect(speed.top).toBeGreaterThanOrEqual(boxes[boxes.length - 1].bottom);
    await expect(workbench.getByTestId("code-run")).toHaveAccessibleName("Run");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
