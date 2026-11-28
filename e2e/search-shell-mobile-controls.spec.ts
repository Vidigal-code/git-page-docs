import { expect, test, type Locator } from "@playwright/test";

const MOBILE_WIDTHS = [280, 320, 344, 390, 768];
const VIEWPORT_HEIGHT = 882;
const ALIGNMENT_TOLERANCE_PX = 1;
const DESKTOP_CONTROL_SIZE_PX = 44;
const SELECTORS = [
  { trigger: "Theme selector", dialog: "Theme" },
  { trigger: "Language selector", dialog: "Language" },
];

async function expectCenteredIcon(button: Locator): Promise<void> {
  await expect(button).toBeVisible();
  await expect.poll(() => button.evaluate((element) => {
    const icon = element.querySelector("svg");
    if (!icon) return Number.POSITIVE_INFINITY;
    const bounds = element.getBoundingClientRect();
    const iconBounds = icon.getBoundingClientRect();
    if (iconBounds.width === 0 || iconBounds.height === 0) return Number.POSITIVE_INFINITY;
    const horizontal = Math.abs(iconBounds.x + iconBounds.width / 2 - bounds.x - bounds.width / 2);
    const vertical = Math.abs(iconBounds.y + iconBounds.height / 2 - bounds.y - bounds.height / 2);
    return Math.max(horizontal, vertical);
  })).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_PX);
}

for (const width of MOBILE_WIDTHS) {
  test(`mobile menu controls fill their rows with centered icons at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
    await page.goto("/source-viewer/?theme=github-dark&modetheme=dark");
    const header = page.getByRole("banner");
    await header.getByRole("button", { name: "Open menu", exact: true }).click();
    const drawer = header.getByRole("complementary");
    const mode = drawer.getByRole("button", { name: /Light mode|Dark mode/ });
    const modeBounds = await mode.boundingBox();
    expect(modeBounds).not.toBeNull();
    expect(modeBounds!.width).toBeGreaterThan(Math.min(width, 320) / 2);
    await expectCenteredIcon(mode);

    for (const { trigger, dialog } of SELECTORS) {
      const selector = drawer.getByRole("button", { name: trigger, exact: true });
      await expect.poll(async () => (await selector.boundingBox())?.width).toBeCloseTo(modeBounds!.width, 0);
      const bounds = await selector.boundingBox();
      expect(Math.abs(bounds!.x - modeBounds!.x)).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_PX);
      await expectCenteredIcon(selector);
      await selector.click();
      const choices = page.getByRole("dialog", { name: dialog, exact: true });
      await expect(choices).toBeVisible();
      await choices.locator("button[aria-current]").focus();
      await page.keyboard.press("Escape");
      await expect(choices).toHaveCount(0);
      await expect(selector).toBeFocused();
    }

    const overflow = await drawer.evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(overflow).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_PX);
    await drawer.screenshot({ path: `test-results/search-menu-${width}-${test.info().project.name}.png` });
  });
}

test("desktop header keeps compact selectors with centered icons", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: VIEWPORT_HEIGHT });
  await page.goto("/source-viewer/?theme=github-dark&modetheme=dark");
  const header = page.getByRole("banner");
  await expect(header.getByRole("button", { name: "Open menu", exact: true })).toBeHidden();
  for (const { trigger } of SELECTORS) {
    const selector = header.getByRole("button", { name: trigger, exact: true });
    await expect(selector).toHaveCSS("width", `${DESKTOP_CONTROL_SIZE_PX}px`);
    await expectCenteredIcon(selector);
  }
});
