import { expect, test, type Locator, type Page } from "@playwright/test";

const PLAIN_ROUTE = 70;
/** Mouse and wheel behavior: the mobile project leaves these tests out. */
const POINTER_ONLY = { tag: "@pointer" };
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

  const drawing = viewport.locator("svg").first();
  const width = async () => (await drawing.boundingBox())?.width ?? 0;
  const zoomLevel = main.getByTestId("mmd-zoom-level");
  // The diagram opens whole: at its own size, or smaller when the area is.
  const opening = await zoomLevel.inputValue();
  expect(Number.parseInt(opening, 10)).toBeGreaterThanOrEqual(50);
  expect(Number.parseInt(opening, 10)).toBeLessThanOrEqual(100);
  const natural = await width();
  await main.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(zoomLevel).not.toHaveValue(opening);
  await expect.poll(width).toBeCloseTo(natural * 1.25, 0);

  // Larger than its viewport, the diagram scrolls inside it in both directions.
  await zoomLevel.fill("800");
  await zoomLevel.press("Enter");
  await expect(zoomLevel).toHaveValue("800%");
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
  await expect(zoomLevel).toHaveValue(opening);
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

  // The page's clock is driven from here on, so the time a paused scenario stands still is passed at once.
  await page.clock.install();
  await scenario.getByRole("button", { name: "Play", exact: true }).click();
  await expect(scenario.getByText("Step 1/7", { exact: true })).toBeVisible();
  await scenario.getByRole("button", { name: "Pause", exact: true }).click();
  const paused = await scenario.getByText(/^Step \d\/7$/).textContent();
  await page.clock.fastForward(10_000);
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

for (const width of [390, 1280]) {
  test(`playing a scenario shows every step whole in a ${width}px page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const { main, viewport } = await openDiagram(page, 73);
    const scenario = main.getByRole("region", { name: "Scenario" });
    const stepText = scenario.getByText(/^Step \d+\/\d+$/);
    /** Whether every block of the step being shown lies inside the viewport, once it has stopped scrolling. */
    const stepInSight = () => viewport.evaluate(async (element) => {
      const position = () => `${element.scrollLeft},${element.scrollTop}`;
      let last = "";
      while (last !== position()) {
        last = position();
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      const frame = element.getBoundingClientRect();
      const blocks = [...element.querySelectorAll("g.node[data-mmd-current]")].map((part) => part.getBoundingClientRect());
      return blocks.length > 0 && blocks.every((rect) => rect.left >= frame.left - 1 && rect.right <= frame.right + 1 && rect.top >= frame.top - 1 && rect.bottom <= frame.bottom + 1);
    });

    const total = Number((await stepText.textContent())?.split("/")[1]);
    expect(total).toBeGreaterThan(2);
    for (let step = 1; step <= total; step += 1) {
      await scenario.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(stepText).toHaveText(`Step ${step}/${total}`);
      expect(await stepInSight(), `step ${step}`).toBe(true);
    }
    // The text of a walked connection is lit with it.
    await expect(viewport.locator("[data-mmd-label]")).not.toHaveCount(0);

    // Played from the start, the scenario ends on its last step, in sight.
    await scenario.getByRole("button", { name: "Restart", exact: true }).click();
    await scenario.getByRole("combobox").nth(1).selectOption({ index: (await scenario.getByRole("combobox").nth(1).locator("option").count()) - 1 });
    await scenario.getByRole("button", { name: "Play", exact: true }).click();
    await expect(stepText).toHaveText(`Step ${total}/${total}`, { timeout: 30_000 });
    expect(await stepInSight()).toBe(true);
  });
}

for (const routeId of [70, 71, 72, 73]) {
  test(`diagram ${routeId} stays inside its container, with its toolbar of equal squares`, async ({ page }) => {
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

    // Edit, source, copy, downloads, open on its own and fullscreen: none over another.
    const toolbar = main.getByTestId("mmd-toolbar");
    const boxes = await toolbar.locator("button, a").evaluateAll((elements) => elements.map((element) => {
      const { top, bottom, left, right, width, height } = element.getBoundingClientRect();
      return { top, bottom, left, right, width, height };
    }));
    expect(boxes).toHaveLength(7);
    for (const item of boxes) {
      expect(Math.abs(item.width - item.height)).toBeLessThanOrEqual(1);
      expect(Math.abs(item.width - boxes[0].width)).toBeLessThanOrEqual(1);
    }
    // Side by side, each beside the one before it or at the start of the next row.
    for (let index = 1; index < boxes.length; index += 1) {
      const [previous, item] = [boxes[index - 1], boxes[index]];
      expect(item.left >= previous.right || item.top >= previous.bottom).toBe(true);
    }
    expect(await toolbar.evaluate((element) => getComputedStyle(element).borderTopWidth)).toBe("0px");
    await expect(toolbar.getByTestId("standalone-link")).toHaveCount(1);

    // The four arrows, both magnifiers, the reset button and the percentage are inside the diagram area: the arrows
    // and the zoom side by side, or a row each where the area is narrow, and no control over another.
    const zoom = main.getByTestId("mmd-zoom");
    await expect(zoom.getByRole("button")).toHaveCount(7);
    await expect(zoom.getByTestId("mmd-pan").getByRole("button")).toHaveCount(4);
    await expect(zoom.getByRole("textbox")).toHaveValue(/^\d+%$/);
    const inside = await zoom.evaluate((bar, area) => {
      const frame = (area as Element).getBoundingClientRect();
      const own = bar.getBoundingClientRect();
      const middles = (group: Element) => [...group.children].map((child) => { const rect = child.getBoundingClientRect(); return rect.top + rect.height / 2; });
      const controls = [...bar.querySelectorAll("button, input")].map((control) => control.getBoundingClientRect());
      const apart = controls.every((one, index) => controls.slice(index + 1)
        .every((other) => one.right <= other.left || other.right <= one.left || one.bottom <= other.top || other.bottom <= one.top));
      return {
        contained: own.left >= frame.left && own.right <= frame.right && own.top >= frame.top && own.bottom <= frame.bottom,
        aligned: [...bar.children].every((group) => { const tops = middles(group); return Math.max(...tops) - Math.min(...tops) <= 1; }),
        apart,
        sizes: new Set([...bar.querySelectorAll("button")].map((button) => { const rect = button.getBoundingClientRect(); return `${Math.round(rect.width)}x${Math.round(rect.height)}`; })).size,
      };
    }, await viewport.elementHandle());
    expect(inside).toEqual({ contained: true, aligned: true, apart: true, sizes: 1 });
  });
}

test("on a phone every button of the player takes the row with its name and a select opens in a dialog at the center", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const { main } = await openDiagram(page, 73);
  const scenario = main.getByRole("region", { name: "Scenario" });

  // One button below the other, as wide as its row, with its name written on it.
  const buttons = await scenario.locator("button:not([aria-hidden]), a").evaluateAll((elements) => elements.map((element) => {
    const { top, bottom, width } = element.getBoundingClientRect();
    const name = getComputedStyle(element, "::after").content;
    return { top, bottom, width, named: name === JSON.stringify(element.getAttribute("aria-label")), row: (element.parentElement as HTMLElement).getBoundingClientRect().width };
  }));
  expect(buttons.length).toBeGreaterThanOrEqual(4);
  for (const button of buttons) {
    expect(button.named).toBe(true);
    expect(button.width).toBeGreaterThan(button.row - 12);
  }
  for (let index = 1; index < buttons.length; index += 1) expect(buttons[index].top).toBeGreaterThanOrEqual(buttons[index - 1].bottom);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  // A press on a select opens its options in a dialog at the center of the screen.
  const picker = scenario.getByRole("combobox").first();
  const box = await picker.boundingBox();
  if (!box) throw new Error("the scenario picker must be on screen");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const dialog = page.getByRole("dialog", { name: "Scenario", exact: true });
  await expect(dialog).toBeVisible();
  const offCenter = await dialog.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { x: Math.abs((left + right) / 2 - window.innerWidth / 2), y: Math.abs((top + bottom) / 2 - window.innerHeight / 2) };
  });
  expect(offCenter.x).toBeLessThanOrEqual(2);
  expect(offCenter.y).toBeLessThanOrEqual(2);
  // Drawn in the colors of the active layout.
  const surfaces = await dialog.evaluate((element) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--card-background)";
    (document.querySelector('[data-testid="mmd-toolbar"]') as Element).append(probe);
    const themed = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { dialog: getComputedStyle(element).backgroundColor, themed };
  });
  expect(surfaces.dialog).toBe(surfaces.themed);
  await dialog.getByRole("button", { name: "Wrong password", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(scenario.getByRole("combobox").first()).toHaveValue(/.+/);
  await expect(scenario.getByText("Failure", { exact: true })).toBeAttached();
});

interface ControlBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  height: number;
  radius: string;
  start: string;
}

/** Edges, height, corners and where the content starts for every control of `group` matched by `selector`. */
function controlBoxes(group: Locator, selector: string): Promise<ControlBox[]> {
  return group.locator(selector).evaluateAll((elements) => elements.map((element) => {
    const { left, right, top, bottom, height } = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return { left, right, top, bottom, height, radius: style.borderTopLeftRadius, start: style.justifyContent };
  }));
}

/** One column: the same edges, height and corners for every control, each below the one before it. */
function expectOneColumn(boxes: ControlBox[], count: number): void {
  expect(boxes.length).toBeGreaterThanOrEqual(count);
  const [first] = boxes;
  for (const box of boxes) {
    expect(Math.abs(box.left - first.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.right - first.right)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.height - first.height)).toBeLessThanOrEqual(1);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.radius).toBe(first.radius);
  }
  for (let index = 1; index < boxes.length; index += 1) expect(boxes[index].top).toBeGreaterThanOrEqual(boxes[index - 1].bottom);
}

for (const width of [320, 390]) {
  test(`in a ${width}px page the player and the editor line their controls up in one column`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const CONTROLS = "button:not([aria-hidden]), a, select";

    // Player: scenario, transport and speed share their edges, their height and their corners.
    const player = await openDiagram(page, 73);
    const scenario = player.main.getByRole("region", { name: "Scenario" });
    const playerBoxes = await controlBoxes(scenario, CONTROLS);
    expectOneColumn(playerBoxes, 6);
    // The names of the fields and the outcome of the scenario are written above them.
    await expect(scenario.getByText("Scenario", { exact: true })).toBeVisible();
    await expect(scenario.getByText("Speed", { exact: true })).toBeVisible();
    await expect(scenario.getByText("Success", { exact: true })).toBeVisible();
    // The actions above end at the same edge as the panel of the player.
    const toolbar = await player.main.getByTestId("mmd-toolbar").boundingBox();
    const panel = await scenario.boundingBox();
    if (!toolbar || !panel) throw new Error("the actions and the player must be on screen");
    expect(Math.abs(toolbar.x + toolbar.width - (panel.x + panel.width))).toBeLessThanOrEqual(1);

    // Editor: modes, direction and actions of the bar in one column, every button starting from the same side.
    const { main } = await openDiagram(page, PLAIN_ROUTE);
    await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
    const editor = main.getByTestId("mmd-editor");
    const barBoxes = await controlBoxes(editor.locator("> div").first(), CONTROLS);
    expectOneColumn(barBoxes, 5);
    await expect(editor.getByText("Direction", { exact: true })).toBeVisible();
    const buttons = await controlBoxes(editor, "button:not([aria-hidden]):not([aria-label])");
    for (const button of buttons) expect(button.start).toBe("flex-start");
    expect(barBoxes[0].radius).toBe(playerBoxes[0].radius);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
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

/** The space left around the drawing on each side of its area, and whether the area scrolls. */
function drawingMargins(viewport: Locator) {
  return viewport.evaluate((area) => {
    const frame = area.getBoundingClientRect();
    const drawn = (area.querySelector("svg") as SVGSVGElement).getBoundingClientRect();
    return {
      left: drawn.left - frame.left - area.clientLeft,
      right: frame.left + area.clientLeft + area.clientWidth - drawn.right,
      top: drawn.top - frame.top - area.clientTop,
      bottom: frame.top + area.clientTop + area.clientHeight - drawn.bottom,
      scrolls: area.scrollWidth > area.clientWidth + 1 || area.scrollHeight > area.clientHeight + 1,
    };
  });
}

for (const width of [1366, 820]) {
  test(`in a ${width}px page a diagram opens whole and centered, with room around it, and returns to that`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [PLAIN_ROUTE, 72]) {
      const { main, viewport } = await openDiagram(page, route);
      const zoomLevel = main.getByTestId("mmd-zoom-level");
      const opening = await zoomLevel.inputValue();

      const centered = async () => {
        const margins = await drawingMargins(viewport);
        expect(margins.scrolls).toBe(false);
        expect(Math.abs(margins.left - margins.right)).toBeLessThanOrEqual(2);
        expect(Math.abs(margins.top - margins.bottom)).toBeLessThanOrEqual(2);
        for (const side of [margins.left, margins.right, margins.top, margins.bottom]) expect(side).toBeGreaterThanOrEqual(16);
      };
      await centered();

      // Zoomed and moved away, the diagram comes back whole and centered.
      await zoomLevel.fill("400");
      await zoomLevel.press("Enter");
      await expect(zoomLevel).toHaveValue("400%");
      expect((await drawingMargins(viewport)).scrolls).toBe(true);
      await main.getByRole("button", { name: "Reset view", exact: true }).click();
      await expect(zoomLevel).toHaveValue(opening);
      await expect.poll(async () => (await drawingMargins(viewport)).scrolls).toBe(false);
      await centered();
    }
  });
}

test("a diagram wider than a phone opens readable and centered on its middle, with the same room at both ends", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const { main, viewport } = await openDiagram(page, 72);

  await expect(main.getByTestId("mmd-zoom-level")).toHaveValue("50%");
  const scroll = await viewport.evaluate((area) => ({ left: area.scrollLeft, most: area.scrollWidth - area.clientWidth }));
  expect(scroll.most).toBeGreaterThan(0);
  expect(Math.abs(scroll.left - scroll.most / 2)).toBeLessThanOrEqual(1);
  // Scrolled to either end, the drawing keeps a margin from the edge of its area.
  await viewport.evaluate((area) => area.scrollTo({ left: 0 }));
  expect((await drawingMargins(viewport)).left).toBeGreaterThanOrEqual(12);
  await viewport.evaluate((area) => area.scrollTo({ left: area.scrollWidth }));
  expect((await drawingMargins(viewport)).right).toBeGreaterThanOrEqual(12);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("the arrows move a diagram larger than its area, one step each way", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);
  const zoomLevel = main.getByTestId("mmd-zoom-level");
  await zoomLevel.fill("800");
  await zoomLevel.press("Enter");
  await expect(zoomLevel).toHaveValue("800%");
  const scroll = () => viewport.evaluate((area) => ({ left: Math.round(area.scrollLeft), top: Math.round(area.scrollTop) }));
  const press = (name: string) => main.getByRole("button", { name, exact: true }).click();
  await expect.poll(async () => (await scroll()).left).toBeGreaterThan(200);
  const start = await scroll();

  await press("Move right");
  await expect.poll(scroll).toEqual({ left: start.left + 96, top: start.top });
  await press("Move down");
  await expect.poll(scroll).toEqual({ left: start.left + 96, top: start.top + 96 });
  await press("Move left");
  await press("Move up");
  await expect.poll(scroll).toEqual(start);
});

test("the zoom is typed as a percentage, kept between 25% and 800%", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);
  const zoomLevel = main.getByTestId("mmd-zoom-level");
  const drawing = viewport.locator("svg").first();
  const width = async () => (await drawing.boundingBox())?.width ?? 0;
  const type = async (text: string) => {
    await zoomLevel.fill(text);
    await zoomLevel.press("Enter");
  };

  await type("100");
  await expect(zoomLevel).toHaveValue("100%");
  const natural = await width();
  await type("200%");
  await expect(zoomLevel).toHaveValue("200%");
  await expect.poll(width).toBeCloseTo(natural * 2, 0);

  await type("5000");
  await expect(zoomLevel).toHaveValue("800%");
  await expect(main.getByRole("button", { name: "Zoom in", exact: true })).toBeDisabled();
  await type("3");
  await expect(zoomLevel).toHaveValue("25%");
  await expect(main.getByRole("button", { name: "Zoom out", exact: true })).toBeDisabled();
  await expect.poll(width).toBeCloseTo(natural / 4, 0);

  // What is no percentage leaves the zoom as it was, and so does leaving the field with Escape.
  await type("big");
  await expect(zoomLevel).toHaveValue("25%");
  await zoomLevel.fill("300");
  await zoomLevel.press("Escape");
  await expect(zoomLevel).toHaveValue("25%");
  // Leaving the field applies what was typed.
  await zoomLevel.fill("150");
  await viewport.focus();
  await expect(zoomLevel).toHaveValue("150%");
});

test("on a wide page the controls of the editor bar have one size, and so have the shapes, all of one height", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  const { main } = await openDiagram(page, PLAIN_ROUTE);
  await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
  const editor = main.getByTestId("mmd-editor");
  await editor.getByRole("button", { name: "Drag and create", exact: true }).click();
  const sizes = (buttons: Locator) => buttons.evaluateAll((items) => items.map((item) => {
    const box = item.getBoundingClientRect();
    return `${Math.round(box.width)}x${Math.round(box.height)}`;
  }));

  const bar = await sizes(editor.getByRole("button", { name: /^(Form|Drag and create|Undo|Redo|New diagram|Restore the original)$/ }));
  expect(bar).toHaveLength(6);
  expect(new Set(bar).size).toBe(1);

  const shapes = await sizes(editor.locator("[data-shape]"));
  expect(shapes).toHaveLength(12);
  expect(new Set(shapes).size).toBe(1);
  // The shapes sit inside a frame of their own, so their cells are a little narrower: the height is the same everywhere.
  expect(new Set([...shapes, ...bar].map((size) => size.split("x")[1])).size).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

/** What is typed in, chosen from or pressed in a row of the editor, in the order it is written. */
const ROW_CONTROLS = "input, select, button:not([aria-hidden])";
const widthOf = (box: ControlBox): number => box.right - box.left;

/** The controls of a group, line by line, from the top. */
function linesOf(boxes: readonly ControlBox[]): ControlBox[][] {
  const lines = new Map<number, ControlBox[]>();
  for (const box of boxes) {
    const top = Math.round(box.top);
    lines.set(top, [...(lines.get(top) ?? []), box]);
  }
  return [...lines.entries()].sort(([first], [second]) => first - second).map(([, line]) => line);
}

/** Cell under cell: the controls of one row start and end where those of the other do. */
function expectSameEdges(first: readonly ControlBox[], second: readonly ControlBox[]): void {
  expect(second).toHaveLength(first.length);
  for (const [index, box] of first.entries()) {
    expect(Math.abs(box.left - second[index].left)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.right - second[index].right)).toBeLessThanOrEqual(1);
  }
}

/** The editor in its drag mode with the second block of the diagram selected: the rows of its fields and of the connection that leaves it. */
async function selectBlock(page: Page, width: number): Promise<Locator> {
  await page.setViewportSize({ width, height: 900 });
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);
  await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
  await main.getByTestId("mmd-editor").getByRole("button", { name: "Drag and create", exact: true }).click();
  await expect(viewport).toHaveAttribute("data-editing", "");
  await viewport.locator("g.node").nth(1).click({ force: true });
  const rows = main.getByTestId("mmd-selection").getByRole("listitem");
  await expect(rows).toHaveCount(2);
  return rows;
}

for (const width of [1366, 1130]) {
  test(`in a ${width}px page a block and its connection show their four fields and two buttons on one line, cell under cell`, POINTER_ONLY, async ({ page }) => {
    const rows = await selectBlock(page, width);
    const block = await controlBoxes(rows.nth(0), ROW_CONTROLS);
    const connection = await controlBoxes(rows.nth(1), ROW_CONTROLS);

    expect(block).toHaveLength(6);
    expect(linesOf(block)).toHaveLength(1);
    expect(linesOf(connection)).toHaveLength(1);
    expectSameEdges(block, connection);
    // Four fields of one width, then two square buttons.
    for (const field of block.slice(0, 4)) expect(Math.abs(widthOf(field) - widthOf(block[0]))).toBeLessThanOrEqual(1);
    for (const button of block.slice(4)) expect(Math.round(widthOf(button))).toBe(44);
  });
}

test("in a medium page a row takes two lines of two fields, with its two buttons one above the other at the end", POINTER_ONLY, async ({ page }) => {
  const rows = await selectBlock(page, 700);
  const block = await controlBoxes(rows.nth(0), ROW_CONTROLS);
  const connection = await controlBoxes(rows.nth(1), ROW_CONTROLS);
  expectSameEdges(block, connection);

  for (const row of [block, connection]) {
    const [first, second, third, fourth, upper, lower] = row;
    expect(linesOf(row)).toHaveLength(2);
    // Two columns of fields of one width.
    expect(Math.abs(widthOf(first) - widthOf(second))).toBeLessThanOrEqual(1);
    expect(Math.abs(first.left - third.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(second.left - fourth.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(second.right - fourth.right)).toBeLessThanOrEqual(1);
    // The buttons close each line, in a column of their own.
    expect(Math.abs(upper.top - first.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(lower.top - third.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(upper.left - lower.left)).toBeLessThanOrEqual(1);
    expect(upper.left).toBeGreaterThan(second.right);
  }
});

for (const width of [390, 320]) {
  test(`in a ${width}px page a row shows one field to a line, the last beside its two buttons, and the selected block stays in sight with its connection`, POINTER_ONLY, async ({ page }) => {
    const rows = await selectBlock(page, width);
    const block = await controlBoxes(rows.nth(0), ROW_CONTROLS);
    const connection = await controlBoxes(rows.nth(1), ROW_CONTROLS);
    expectSameEdges(block, connection);

    for (const row of [block, connection]) {
      const [first, second, third, fourth, , last] = row;
      expect(linesOf(row)).toHaveLength(4);
      for (const field of [second, third]) {
        expect(Math.abs(field.left - first.left)).toBeLessThanOrEqual(1);
        expect(Math.abs(field.right - first.right)).toBeLessThanOrEqual(1);
      }
      expect(Math.abs(fourth.left - first.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(last.top - fourth.top)).toBeLessThanOrEqual(1);
      expect(Math.abs(last.right - first.right)).toBeLessThanOrEqual(1);
    }
    // Both rows are read without scrolling inside the panel.
    const hidden = await rows.first().evaluate((row) => {
      const list = row.parentElement as HTMLElement;
      return list.scrollHeight - list.clientHeight;
    });
    expect(hidden).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

for (const [width, barLines] of [[1366, 2], [1130, 2], [700, 4], [390, 7], [320, 7]] as const) {
  test(`in a ${width}px page every line of the editor bar and of the shapes is full`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const { main } = await openDiagram(page, PLAIN_ROUTE);
    await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
    const editor = main.getByTestId("mmd-editor");
    await editor.getByRole("button", { name: "Drag and create", exact: true }).click();

    // The bar: the two modes, the direction and the four actions end every line at the same edge.
    const bar = linesOf(await controlBoxes(editor.locator("> div").first(), "select, button:not([aria-hidden])"));
    expect(bar).toHaveLength(barLines);
    const barEnd = Math.max(...bar.flat().map((box) => box.right));
    for (const line of bar) expect(Math.abs(Math.max(...line.map((box) => box.right)) - barEnd)).toBeLessThanOrEqual(1);

    // The shapes: twelve cells of one size, the same number on every line.
    const shapes = await controlBoxes(editor, "[data-shape]");
    expect(shapes).toHaveLength(12);
    const shapeLines = linesOf(shapes);
    for (const line of shapeLines) expect(line).toHaveLength(shapeLines[0].length);
    for (const shape of shapes) expect(Math.abs(widthOf(shape) - widthOf(shapes[0]))).toBeLessThanOrEqual(1);

    // What adds a group is not a shape: it comes below them, from the same side.
    const [addGroup] = await controlBoxes(editor.getByRole("button", { name: "Add group", exact: true }), ":scope");
    expect(addGroup.top).toBeGreaterThanOrEqual(Math.max(...shapes.map((shape) => shape.bottom)));
    expect(Math.abs(addGroup.left - shapes[0].left)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("in the lists of the form, blocks and connections share the same cells", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  const { main } = await openDiagram(page, PLAIN_ROUTE);
  await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
  const editor = main.getByTestId("mmd-editor");
  const block = await controlBoxes(editor.getByRole("group", { name: "Blocks", exact: true }).getByRole("listitem").first(), ROW_CONTROLS);
  const connection = await controlBoxes(editor.getByRole("group", { name: "Connections", exact: true }).getByRole("listitem").first(), ROW_CONTROLS);
  expect(block).toHaveLength(6);
  expectSameEdges(block, connection);
});

test("the wheel scrolls the page once the diagram cannot scroll further", POINTER_ONLY, async ({ page }) => {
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
  // One background color for the whole diagram: the group is outlined, never filled.
  await expect(viewport.locator("g.cluster rect").first()).toHaveCSS("fill", "rgba(0, 0, 0, 0)");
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

test("a flowchart takes colors, more shapes and a two-way arrow, and every step is undone and redone", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);
  await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
  const editor = main.getByTestId("mmd-editor");
  const source = editor.getByRole("textbox", { name: "Source", exact: true });
  const nodes = viewport.locator("g.node");

  await editor.getByRole("button", { name: "New diagram", exact: true }).click();
  await editor.getByRole("combobox", { name: "Shape: step1", exact: true }).selectOption("manual");
  await editor.getByRole("combobox", { name: "Color: step1", exact: true }).selectOption("yellow");
  await editor.getByRole("button", { name: "Duplicate: New block", exact: true }).first().click();
  await editor.getByRole("combobox", { name: "Shape: step2", exact: true }).selectOption("doubleCircle");
  await editor.getByRole("button", { name: "Add connection", exact: true }).click();
  await editor.getByRole("combobox", { name: "Line: 1", exact: true }).selectOption("both");
  const built = [
    "flowchart TD",
    String.raw`  step1[\"New block"/]`,
    '  step2((("New block")))',
    "  step1 <--> step2",
    "  style step1 fill:#FFF3B0,stroke:#B38F00,color:#1F1F1F",
    "  style step2 fill:#FFF3B0,stroke:#B38F00,color:#1F1F1F",
    "",
  ].join("\n");
  await expect(source).toHaveValue(built);

  // The renderer draws what the editor wrote: two blocks in their color, joined by one line.
  await expect(viewport).toHaveAttribute("data-status", "ready");
  await expect(nodes).toHaveCount(2);
  await expect(viewport.locator("path.flowchart-link")).toHaveCount(1);
  await expect(main.getByRole("alert")).toHaveCount(0);
  const yellow = await nodes.evaluateAll((drawn) => drawn.map((node) => [...node.querySelectorAll("polygon, rect, circle, path")]
    .some((part) => getComputedStyle(part).fill === "rgb(255, 243, 176)")));
  expect(yellow).toEqual([true, true]);

  // The connection is reversed, and each step goes back and comes again.
  await editor.getByRole("button", { name: "Reverse the direction: 1", exact: true }).click();
  await expect(source).toHaveValue(built.replace("step1 <--> step2", "step2 <--> step1"));
  await editor.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(source).toHaveValue(built);
  await editor.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(source).toHaveValue(built.replace("step1 <--> step2", "step2 <--> step1"));
  await expect(editor.getByRole("button", { name: "Redo", exact: true })).toBeDisabled();
});

test("a connection is picked on the diagram, removed with the keyboard and brought back", POINTER_ONLY, async ({ page }) => {
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);
  await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
  const editor = main.getByTestId("mmd-editor");
  await editor.getByRole("button", { name: "New diagram", exact: true }).click();
  await editor.getByRole("button", { name: "Add block", exact: true }).click();
  await editor.getByRole("button", { name: "Add connection", exact: true }).click();
  await editor.getByRole("button", { name: "Drag and create", exact: true }).click();
  await expect(viewport).toHaveAttribute("data-editing", "");
  const link = viewport.locator("path.flowchart-link");
  await expect(link).toHaveCount(1);

  // A press a few pixels beside the thin line still picks it.
  await viewport.scrollIntoViewIfNeeded();
  const beside = await link.evaluate((path) => {
    const line = path as SVGPathElement;
    const middle = line.getPointAtLength(line.getTotalLength() / 2);
    const matrix = line.getScreenCTM();
    if (!matrix) throw new Error("the connection must be drawn");
    const point = new DOMPoint(middle.x, middle.y).matrixTransform(matrix);
    return { x: point.x + 4, y: point.y };
  });
  await page.mouse.click(beside.x, beside.y);
  await expect(main.getByTestId("mmd-selection")).toContainText("Selected connection");
  await expect(link).toHaveAttribute("data-mmd-selected", "");

  await viewport.press("Delete");
  await expect(link).toHaveCount(0);
  await expect(viewport.locator("g.node")).toHaveCount(2);
  await viewport.press("Control+z");
  await expect(link).toHaveCount(1);
});

interface PagePoint {
  x: number;
  y: number;
}

async function middleOf(locator: Locator): Promise<PagePoint> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("the element must be laid out");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Drags with the mouse from the middle of `from` to the point `to` gives once `from` is on screen. */
async function dragTo(page: Page, from: Locator, to: () => Promise<PagePoint>): Promise<void> {
  await from.scrollIntoViewIfNeeded();
  const start = await middleOf(from);
  const end = await to();
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
}

test("a diagram is built by dragging on it", POINTER_ONLY, async ({ page }) => {
  // Tall enough to hold the shapes and the diagram at once: a drag goes from one to the other.
  await page.setViewportSize({ width: 1280, height: 1100 });
  const { main, viewport } = await openDiagram(page, PLAIN_ROUTE);
  await main.getByRole("button", { name: "Edit diagram", exact: true }).click();
  const editor = main.getByTestId("mmd-editor");
  await editor.getByRole("button", { name: "New diagram", exact: true }).click();
  await editor.getByRole("button", { name: "Drag and create", exact: true }).click();
  await expect(viewport).toHaveAttribute("data-editing", "");
  const nodes = viewport.locator("g.node");
  const links = viewport.locator("path.flowchart-link");
  await expect(nodes).toHaveCount(1);

  // A block dragged onto the empty area gets a connected block, whose text is typed at once.
  const emptyCorner = async (): Promise<PagePoint> => {
    const frame = await viewport.boundingBox();
    if (!frame) throw new Error("the viewport must be laid out");
    return { x: frame.x + 40, y: frame.y + frame.height - 30 };
  };
  await dragTo(page, nodes.first(), emptyCorner);
  await expect(nodes).toHaveCount(2);
  await expect(links).toHaveCount(1);
  await expect(editor.getByRole("textbox", { name: "Text: step2", exact: true })).toBeFocused();
  await page.keyboard.type("Review");
  await expect(nodes.filter({ hasText: "Review" })).toBeVisible();

  // A shape dropped on a block becomes a block connected to it.
  await dragTo(page, editor.getByRole("button", { name: "Decision", exact: true }), () => middleOf(nodes.filter({ hasText: "Review" })));
  await expect(nodes).toHaveCount(3);
  await expect(links).toHaveCount(2);
  await expect(editor.getByRole("combobox", { name: "Shape: step3", exact: true })).toHaveValue("decision");
  await page.keyboard.type("Approved?");
  await expect(nodes.filter({ hasText: "Approved?" })).toBeVisible();

  // One block dragged onto another connects them.
  await dragTo(page, nodes.filter({ hasText: "Approved?" }), () => middleOf(nodes.filter({ hasText: "New block" })));
  await expect(links).toHaveCount(3);
  // The source is edited in the form, which shows what was built by dragging.
  await expect(editor.getByRole("textbox", { name: "Source", exact: true })).toHaveCount(0);
  await editor.getByRole("button", { name: "Form", exact: true }).click();
  await expect(editor.getByRole("textbox", { name: "Source", exact: true })).toHaveValue([
    "flowchart TD",
    '  step1["New block"]',
    '  step2["Review"]',
    '  step3{"Approved?"}',
    "  step1 --> step2",
    "  step2 --> step3",
    "  step3 --> step1",
    "",
  ].join("\n"));
  await editor.getByRole("button", { name: "Drag and create", exact: true }).click();

  // A pressed block is selected; in a group, the group is selected by its frame and removed with the keyboard.
  await nodes.filter({ hasText: "Review" }).click();
  await expect(nodes.filter({ hasText: "Review" })).toHaveAttribute("data-mmd-selected", "");
  await editor.getByRole("button", { name: "Add group", exact: true }).click();
  await expect(main.getByTestId("mmd-selection")).toContainText("Selected group");
  await expect(viewport.locator("svg")).toContainText("New group");
  // A group without blocks is picked on the diagram too.
  await nodes.filter({ hasText: "Review" }).click();
  await expect(main.getByTestId("mmd-selection")).toContainText("Selected block");
  await viewport.locator("svg").getByText("New group", { exact: true }).click();
  await expect(main.getByTestId("mmd-selection")).toContainText("Selected group");
  await nodes.filter({ hasText: "Review" }).click();
  await editor.getByRole("combobox", { name: "Group: step2", exact: true }).selectOption("group1");
  const cluster = viewport.locator("g.cluster");
  await expect(cluster).toHaveCount(1);
  await cluster.click({ position: { x: 4, y: 4 } });
  await expect(main.getByTestId("mmd-selection")).toContainText("Selected group");
  await viewport.press("Delete");
  await expect(cluster).toHaveCount(0);
  await expect(nodes).toHaveCount(3);
  await expect(main.getByRole("alert")).toHaveCount(0);
});

/** From the narrowest phone, also on its side, to a desktop. */
const DETAIL_SCREENS = [[320, 568], [360, 740], [414, 896], [667, 375], [768, 1024], [1024, 768], [1280, 800], [1920, 1080]] as const;

/** How far (px) a dialog is from the middle of the window, and whether the window shows it whole. */
function centerOffset(dialog: Locator): Promise<{ x: number; y: number; inside: boolean }> {
  return dialog.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const offset = (start: number, end: number, size: number) => Math.trunc((start + end - size) / 2) + 0;
    return { x: offset(left, right, clientWidth), y: offset(top, bottom, clientHeight), inside: left >= 0 && top >= 0 && right <= clientWidth && bottom <= clientHeight };
  });
}

test("a node with information has a question mark that opens a dialog in the middle of the window, closed by its X, by Escape or by a click outside", async ({ page }) => {
  const { viewport } = await openDiagram(page, 71);
  const marks = viewport.locator("[data-mmd-detail]");
  await expect(marks).toHaveCount(3);
  const mark = viewport.locator('[data-mmd-detail="stock"]');
  await expect(mark).toHaveAccessibleName("More about: Stock check");
  await expect(mark.locator("text")).toHaveText("?");

  await mark.click();
  const dialog = page.getByRole("dialog", { name: "Stock check", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("paragraph")).toContainText("reserved for ten minutes");
  await expect(dialog.getByRole("paragraph")).toContainText("nothing is charged");
  for (const [width, height] of DETAIL_SCREENS) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => centerOffset(dialog), { message: `at ${width}x${height}` }).toEqual({ x: 0, y: 0, inside: true });
    await page.screenshot({ path: `test-results/detail-${test.info().project.name}-${width}.png` });
  }
  // The page is darker behind the dialog, which holds the focus, and does not scroll.
  expect(await dialog.evaluate((element) => getComputedStyle(element, "::backdrop").backgroundColor)).toBe("rgba(0, 0, 0, 0.4)");
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  expect(await page.evaluate(() => getComputedStyle(document.body).overflowY)).toBe("hidden");
  // A long text scrolls inside the dialog, under a heading that stays in sight.
  await page.setViewportSize({ width: 320, height: 480 });
  await dialog.getByRole("paragraph").evaluate((text) => { text.textContent = "A long explanation. ".repeat(200); });
  await expect.poll(() => centerOffset(dialog)).toEqual({ x: 0, y: 0, inside: true });
  expect(await dialog.getByRole("paragraph").evaluate((text) => text.scrollHeight > text.clientHeight && text.scrollWidth <= text.clientWidth)).toBe(true);
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 1280, height: 800 });
  // In the colors of the active layout.
  const surfaces = await dialog.evaluate((element) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--card-background)";
    (document.querySelector('[data-testid="mmd-toolbar"]') as Element).append(probe);
    const themed = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { dialog: getComputedStyle(element).backgroundColor, themed };
  });
  expect(surfaces.dialog).toBe(surfaces.themed);

  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toHaveCount(0);

  await mark.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(dialog).toHaveCount(0);

  // The keyboard opens the mark, Escape closes the dialog and the focus returns to the mark.
  await viewport.locator('[data-mmd-detail="payment"]').focus();
  await page.keyboard.press("Enter");
  const payment = page.getByRole("dialog");
  await expect(payment).toContainText("payment provider");
  await page.keyboard.press("Escape");
  await expect(payment).toHaveCount(0);
  await expect(viewport.locator('[data-mmd-detail="payment"]')).toBeFocused();
});

test("the marks stay on their nodes while a scenario is walked and are left out of the diagram saved as a file", async ({ page }) => {
  const { main, viewport } = await openDiagram(page, 71);
  await main.getByRole("button", { name: "Next step", exact: true }).click();
  const onNode = await viewport.locator('[data-mmd-detail="stock"]').evaluate((mark) => {
    const node = (mark.parentElement as Element).getBoundingClientRect();
    const box = mark.getBoundingClientRect();
    const center = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
    return center.x >= node.left && center.x <= node.right && center.y >= node.top && center.y <= node.bottom;
  });
  expect(onNode).toBe(true);

  const download = page.waitForEvent("download");
  await main.getByRole("button", { name: "Download SVG", exact: true }).click();
  const stream = await (await download).createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const saved = Buffer.concat(chunks).toString("utf8");
  expect(saved).toContain("<svg");
  expect(saved).not.toContain("data-mmd-detail");
});
