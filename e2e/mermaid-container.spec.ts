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
  await main.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(main.getByText("125%", { exact: true })).toBeVisible();
  await expect(canvas).toHaveAttribute("style", /scale\(1\.25\)/);

  await viewport.focus();
  await page.keyboard.press("ArrowRight");
  await expect(canvas).not.toHaveAttribute("style", /translate\(0px, 0px\)/);
  await page.keyboard.press("0");
  await expect(canvas).toHaveAttribute("style", /translate\(0px, 0px\) scale\(1\)/);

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
