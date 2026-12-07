import { expect, test, type Locator, type Page } from "@playwright/test";

const PLAIN_ROUTE = 70;
const SCENARIO_ROUTES = [
  { id: 71, format: "JSON", scenarios: ["Order paid", "Payment declined", "Out of stock"] },
  { id: 72, format: "JavaScript", scenarios: ["Everything passes", "Tests fail", "Health check fails"] },
  { id: 73, format: "TypeScript", scenarios: ["Valid sign-in", "Wrong password", "Account locked"] },
];

async function openDiagram(page: Page, routeId: number): Promise<{ main: Locator; viewport: Locator }> {
  await page.goto(`/?menu=en&id=${routeId}`);
  const main = page.getByRole("main");
  const viewport = main.getByTestId("mmd-viewport");
  await expect(viewport).toHaveAttribute("data-status", "ready", { timeout: 30_000 });
  await expect(viewport.locator("svg")).toBeVisible();
  await expect(main.getByRole("alert")).toHaveCount(0);
  return { main, viewport };
}

/** The status the scenario gave to a node written as `id` in the diagram source. */
function nodeStatus(viewport: Locator, id: string): Promise<string | null> {
  return viewport.locator(`g.node[id*="-${id}-"]`).first().getAttribute("data-mmd-status");
}

test("a plain diagram renders, zooms, moves and shows its source", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);

  await expect(viewport.locator("g.node")).toHaveCount(8);
  await expect(main.getByRole("region", { name: "Scenario" })).toHaveCount(0);

  const canvas = viewport.locator("> div").first();
  const width = async () => (await canvas.boundingBox())?.width ?? 0;
  const natural = await width();
  await main.getByRole("button", { name: "Zoom in", exact: true }).click();
  const zoomLevel = main.getByTestId("mmd-zoom").locator("output");
  await expect(zoomLevel).toHaveText("125%");
  await expect.poll(width).toBeCloseTo(natural * 1.25, 0);

  // Larger than its viewport, the diagram scrolls inside it in both directions.
  for (let step = 0; step < 6; step += 1) await main.getByRole("button", { name: "Zoom in", exact: true }).click();
  const scrollable = () => viewport.evaluate((element) => ({
    x: element.scrollWidth > element.clientWidth, y: element.scrollHeight > element.clientHeight, left: element.scrollLeft, top: element.scrollTop,
  }));
  expect(await scrollable()).toMatchObject({ x: true, y: true });
  await viewport.evaluate((element) => element.scrollTo({ left: 0, top: 0 }));
  await viewport.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect.poll(async () => (await scrollable()).left).toBeGreaterThan(0);
  await expect.poll(async () => (await scrollable()).top).toBeGreaterThan(0);
  await page.keyboard.press("0");
  await expect(zoomLevel).toHaveText("100%");
  await expect.poll(width).toBeCloseTo(natural, 0);

  await main.getByRole("button", { name: "Show source", exact: true }).click();
  await expect(main.locator("pre").filter({ hasText: "flowchart TD" })).toBeVisible();
  await main.getByRole("button", { name: "Hide source", exact: true }).click();
  await expect(main.locator("pre").filter({ hasText: "flowchart TD" })).toHaveCount(0);

  const downloadPromise = page.waitForEvent("download");
  await main.getByRole("button", { name: "Download .mmd", exact: true }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("mermaid.mmd");
});

test("a scenario walks the diagram step by step and marks success and failure", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, 71);
  const scenario = main.getByRole("region", { name: "Scenario" });
  const next = scenario.getByRole("button", { name: "Next step", exact: true });

  await expect(scenario.getByText("Step 0/7", { exact: true })).toBeVisible();
  expect(await nodeStatus(viewport, "cart")).toBeNull();

  await next.click();
  expect(await nodeStatus(viewport, "cart")).toBe("active");
  await expect(scenario.getByText("Cart review", { exact: true })).toBeVisible();

  await next.click();
  expect(await nodeStatus(viewport, "stock")).toBe("success");
  await expect(viewport.locator('path[data-mmd-status="success"]')).toHaveCount(1);
  await expect(viewport.locator("svg")).toHaveAttribute("data-mmd-walking", "");

  await scenario.getByRole("button", { name: "Previous step", exact: true }).click();
  expect(await nodeStatus(viewport, "stock")).toBeNull();

  await scenario.getByRole("combobox").first().selectOption({ label: "Payment declined" });
  await expect(scenario.getByText("Failure", { exact: true })).toBeVisible();
  await expect(scenario.getByText("Step 0/5", { exact: true })).toBeVisible();
  expect(await nodeStatus(viewport, "cart")).toBeNull();
  for (let step = 0; step < 5; step++) await next.click();
  expect(await nodeStatus(viewport, "declined")).toBe("failure");
  expect(await nodeStatus(viewport, "approved")).toBe("warning");
  await expect(next).toBeDisabled();

  await scenario.getByRole("button", { name: "Restart", exact: true }).click();
  await expect(viewport.locator("[data-mmd-status]")).toHaveCount(0);
});

test("play runs the scenario to its end at the chosen speed and pause stops it", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, 71);
  const scenario = main.getByRole("region", { name: "Scenario" });

  await scenario.getByRole("combobox").nth(1).selectOption({ label: "2×" });
  await scenario.getByRole("button", { name: "Play", exact: true }).click();
  await expect(scenario.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await expect(scenario.getByText("Step 7/7", { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(scenario.getByRole("button", { name: "Play", exact: true })).toBeVisible({ timeout: 5_000 });
  expect(await nodeStatus(viewport, "done")).toBe("success");

  await scenario.getByRole("button", { name: "Play", exact: true }).click();
  await expect(scenario.getByText("Step 1/7", { exact: true })).toBeVisible();
  await scenario.getByRole("button", { name: "Pause", exact: true }).click();
  const paused = await scenario.getByText(/^Step \d\/7$/).textContent();
  await page.waitForTimeout(1_500);
  await expect(scenario.getByText(/^Step \d\/7$/)).toHaveText(paused ?? "");
});

for (const route of SCENARIO_ROUTES) {
  test(`the ${route.format} configuration offers its scenarios`, async ({ page }) => {
    const { main, viewport } = await openDiagram(page, route.id);
    const picker = main.getByRole("region", { name: "Scenario" }).getByRole("combobox").first();
    await expect(picker.locator("option")).toHaveText(route.scenarios);
    await main.getByRole("region", { name: "Scenario" }).getByRole("button", { name: "Next step", exact: true }).click();
    await expect(viewport.locator("[data-mmd-current]")).not.toHaveCount(0);
  });
}

test("the diagram uses the colors of the active layout", async ({ page }) => {
  const { viewport } = await openDiagram(page, PLAIN_ROUTE);
  const surface = await viewport.evaluate((element) => getComputedStyle(element).getPropertyValue("--card-background").trim());
  const nodeFill = await viewport.locator("g.node rect").first().evaluate((element) => getComputedStyle(element).fill);
  const expected = await page.evaluate((color) => {
    const probe = document.createElement("span");
    probe.style.color = color;
    document.body.append(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    return resolved;
  }, surface);
  expect(nodeFill).toBe(expected);
});

test("the viewport follows the step of the scenario", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const { main, viewport } = await openDiagram(page, 71);
  const next = main.getByRole("region", { name: "Scenario" }).getByRole("button", { name: "Next step", exact: true });
  /** How far the middle of the current step is from the middle of the viewport, as a share of its size. */
  const offCenter = () => viewport.evaluate((element) => {
    const frame = element.getBoundingClientRect();
    const current = [...element.querySelectorAll("[data-mmd-current]")].map((part) => part.getBoundingClientRect());
    if (current.length === 0) return null;
    const left = Math.min(...current.map((rect) => rect.left));
    const right = Math.max(...current.map((rect) => rect.right));
    return Math.abs((left + right) / 2 - (frame.left + frame.width / 2)) / frame.width;
  });
  const scrollLeft = () => viewport.evaluate((element) => element.scrollLeft);

  // The diagram is wider than a phone: later steps are outside the viewport until it follows them.
  expect(await viewport.evaluate((element) => element.scrollWidth > element.clientWidth * 2)).toBe(true);
  for (let step = 0; step < 6; step += 1) await next.click();
  await expect.poll(scrollLeft).toBeGreaterThan(200);
  await expect.poll(async () => (await offCenter()) ?? 1).toBeLessThan(0.35);

  await main.getByRole("region", { name: "Scenario" }).getByRole("button", { name: "Restart", exact: true }).click();
  await expect.poll(scrollLeft).toBe(0);
});

for (const routeId of [70, 71, 72, 73]) {
  test(`diagram ${routeId} stays inside its container, with every toolbar button on one row`, async ({ page }) => {
    const { main, viewport } = await openDiagram(page, routeId);
    const box = await viewport.evaluate((element) => {
      const parent = element.parentElement as HTMLElement;
      const style = getComputedStyle(parent);
      const available = parent.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
      const own = element.getBoundingClientRect();
      return { width: own.width, available, height: own.height, windowHeight: window.innerHeight, overflow: getComputedStyle(element).overflow };
    });
    expect(Math.abs(box.width - box.available)).toBeLessThanOrEqual(1);
    expect(box.height).toBeLessThanOrEqual(box.windowHeight * 0.75 + 1);
    expect(box.overflow).toBe("auto");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

    // Edit, source, copy, downloads, open on its own and fullscreen: side by side, none over another.
    const toolbar = main.getByTestId("mmd-toolbar");
    const boxes = await toolbar.locator("button, a").evaluateAll((elements) => elements.map((element) => {
      const { top, left, right, height } = element.getBoundingClientRect();
      return { top, left, right, height };
    }));
    expect(boxes).toHaveLength(7);
    for (const item of boxes) expect(Math.abs(item.top - boxes[0].top)).toBeLessThanOrEqual(1);
    for (let index = 1; index < boxes.length; index += 1) expect(boxes[index].left).toBeGreaterThanOrEqual(boxes[index - 1].right);
    // One group on one side, with nothing drawn around the row.
    for (let index = 1; index < boxes.length; index += 1) expect(boxes[index].left - boxes[index - 1].right).toBeLessThan(80);
    expect(await toolbar.evaluate((element) => getComputedStyle(element).borderTopWidth)).toBe("0px");
    await expect(toolbar.getByTestId("standalone-link")).toHaveCount(1);

    // Both magnifiers, the reset button and the percentage are inside the diagram area, on one row.
    const zoom = main.getByTestId("mmd-zoom");
    await expect(zoom.getByRole("button")).toHaveCount(3);
    await expect(zoom.locator("output")).toHaveText("100%");
    const inside = await zoom.evaluate((bar, area) => {
      const frame = (area as Element).getBoundingClientRect();
      const own = bar.getBoundingClientRect();
      const tops = [...bar.children].map((child) => { const rect = child.getBoundingClientRect(); return rect.top + rect.height / 2; });
      return {
        contained: own.left >= frame.left && own.right <= frame.right && own.top >= frame.top && own.bottom <= frame.bottom,
        aligned: Math.max(...tops) - Math.min(...tops) <= 1,
      };
    }, await viewport.elementHandle());
    expect(inside).toEqual({ contained: true, aligned: true });
  });
}

test("a diagram written in a Markdown page is drawn inside the page width", async ({ page }) => {
  await page.goto("/?menu=en&id=45");
  const diagram = page.getByRole("main").locator("[data-markdown-diagram-image] svg").first();
  await expect(diagram).toBeVisible({ timeout: 30_000 });
  await expect(diagram).toContainText("Add a mermaid fence");
  const fits = await diagram.evaluate((svg) => {
    const holder = svg.parentElement as HTMLElement;
    return svg.getBoundingClientRect().width <= holder.clientWidth + 1 && holder.scrollWidth <= holder.clientWidth + 1;
  });
  expect(fits).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("the wheel scrolls the page once the diagram cannot scroll further", async ({ page, isMobile }) => {
  test.skip(isMobile, "wheel scrolling is a pointer-device behavior");
  await page.setViewportSize({ width: 1280, height: 600 });
  const { viewport } = await openDiagram(page, 71);
  await viewport.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const box = await viewport.boundingBox();
  if (!box) throw new Error("the viewport must be laid out");
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let turn = 0; turn < 6; turn += 1) await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
});

test("an editable diagram is changed, rebuilt from nothing and downloaded", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);
  await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
  const editor = main.getByTestId("mmd-editor");
  await expect(editor.getByRole("textbox", { name: "Text: write", exact: true })).toHaveValue("Write Markdown, HTML and diagrams");

  // The diagram is drawn again as its blocks change.
  await editor.getByRole("textbox", { name: "Text: write", exact: true }).fill("Draft the pages");
  await expect(viewport.locator("g.node").filter({ hasText: "Draft the pages" })).toBeVisible();

  // A new diagram: three blocks, two connections, one decision and one group.
  await editor.getByRole("button", { name: "New diagram", exact: true }).click();
  await expect(viewport.locator("g.node")).toHaveCount(1);
  await editor.getByRole("textbox", { name: "Text: step1", exact: true }).fill("Start");
  await editor.getByRole("combobox", { name: "Shape: step1", exact: true }).selectOption("stadium");
  await editor.getByRole("button", { name: "Add block", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text: step2", exact: true }).fill("Ready?");
  await editor.getByRole("combobox", { name: "Shape: step2", exact: true }).selectOption("decision");
  await editor.getByRole("button", { name: "Add connection", exact: true }).click();
  await editor.getByRole("button", { name: "Add block", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text: step3", exact: true }).fill("Ship");
  await editor.getByRole("button", { name: "Add connection", exact: true }).click();
  await editor.getByRole("textbox", { name: "Text: 2", exact: true }).fill("yes");
  await editor.getByRole("button", { name: "Add group", exact: true }).click();
  await editor.getByRole("combobox", { name: "Group: step3", exact: true }).selectOption("group1");
  await editor.getByRole("combobox", { name: "Direction", exact: true }).selectOption("LR");

  await expect(viewport).toHaveAttribute("data-status", "ready");
  await expect(viewport.locator("g.node")).toHaveCount(3);
  await expect(viewport.locator("g.cluster")).toHaveCount(1);
  await expect(viewport.locator("svg")).toContainText("yes");
  await expect(main.getByRole("alert")).toHaveCount(0);

  const downloadPromise = page.waitForEvent("download");
  await main.getByRole("button", { name: "Download .mmd", exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("mermaid.mmd");
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  expect(Buffer.concat(chunks).toString("utf8")).toBe([
    "flowchart LR",
    '  subgraph group1["New group"]',
    '    step3["Ship"]',
    "  end",
    '  step1(["Start"])',
    '  step2{"Ready?"}',
    "  step1 --> step2",
    '  step2 -->|"yes"| step3',
    "",
  ].join("\n"));

  // The editor never makes the page wider than the screen.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await editor.getByRole("button", { name: "Restore the original", exact: true }).click();
  await expect(viewport.locator("g.node")).toHaveCount(8);
});
