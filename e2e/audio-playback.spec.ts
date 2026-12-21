import { test, expect, type Page } from "@playwright/test";

/**
 * Audio surfaces of the docs shell: the audio route's fullscreen view sits in
 * the middle of the viewport, and the route player and the header "radio"
 * (background music) never sound at the same time. Both media are YouTube
 * embeds in the shipped docs, so "playing" is observable as a mounted iframe.
 * A desktop viewport is forced so the header radio button is visible under
 * both projects; the arbitration logic is viewport-independent.
 */
const AUDIO_ROUTE_ID = 12;
const CENTER_TOLERANCE_PX = 48;

const routeMedia = 'iframe[title="Route audio"]';
const backgroundMedia = 'iframe[title="Background audio"]';

async function startBackgroundRadio(page: Page): Promise<void> {
  await page.locator('[data-testid="audio-player-toggle"]:visible').first().click();
  await page.getByTestId("audio-track-option").first().click();
}

test.describe("audio playback", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
  });

  test("audio fullscreen is centered in the viewport", async ({ page }) => {
    await page.goto(`/?audiofull=en&id=${AUDIO_ROUTE_ID}`);

    const dialog = page.getByRole("dialog");
    const card = dialog.locator("article").first();
    await expect(card.getByTestId("audio-route-toggle")).toBeVisible();

    const box = await card.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    const cardCenterY = box!.y + box!.height / 2;
    expect(Math.abs(cardCenterY - viewport!.height / 2)).toBeLessThanOrEqual(CENTER_TOLERANCE_PX);
  });

  test("route audio and background radio never play together", async ({ page }) => {
    await page.goto(`/?menu=en&id=${AUDIO_ROUTE_ID}`);
    const routeToggle = page.locator('[data-testid="audio-route-toggle"]:visible').first();
    await expect(routeToggle).toBeVisible();

    await routeToggle.click();
    await expect(page.locator(routeMedia)).toHaveCount(1);

    await startBackgroundRadio(page);
    await expect(page.locator(backgroundMedia)).toHaveCount(1);
    await expect(page.locator(routeMedia)).toHaveCount(0);

    await routeToggle.click();
    await expect(page.locator(routeMedia)).toHaveCount(1);
    await expect(page.locator(backgroundMedia)).toHaveCount(0);
  });
});

test("the mobile menu keeps equal radio and chat controls together above a deep selection", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 968 });
  await page.goto("/?lang=pt&menu=pt&id=11", { waitUntil: "domcontentloaded" });
  await page.getByRole("banner").getByRole("button", { name: "Menu", exact: true }).click();
  const drawer = page.locator("aside:visible").filter({ has: page.getByTestId("ai-chat-open") });
  const chat = drawer.getByTestId("ai-chat-open");
  const radio = drawer.getByTestId("audio-player-toggle");
  for (const width of [412, 320, 360, 600]) {
    await page.setViewportSize({ width, height: 968 });
    await expect(chat).toBeInViewport({ ratio: 1 });
    await expect(radio).toBeInViewport({ ratio: 1 });
    const [left, right] = await Promise.all([chat.boundingBox(), radio.boundingBox()]);
    if (!left || !right) throw new Error("Missing menu controls");
    expect(right).toMatchObject({ y: left.y, width: left.width, height: left.height });
    expect(left.width).toBe(left.height);
    expect(left.width).toBeGreaterThanOrEqual(44);
    const gap = right.x - left.x - left.width;
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(12);
  }
  await radio.click();
  await expect(page.getByTestId("audio-track-option").first()).toBeVisible();
});

for (const viewport of [{ width: 360, height: 760 }, { width: 600, height: 900 }]) {
  test(`the radio playlist opens in the middle of a ${viewport.width}px screen`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?menu=en&id=1", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main")).toBeVisible();
    const toggle = page.locator('[data-testid="audio-player-toggle"]:visible').first();
    // On a narrow screen the radio button is inside the menu.
    if (!(await toggle.isVisible().catch(() => false))) await page.getByRole("button", { name: /menu/i }).first().click();
    await page.locator('[data-testid="audio-player-toggle"]:visible').first().click();
    const playlist = page.locator("dialog[open]").filter({ has: page.getByTestId("audio-track-option") });
    await expect(playlist).toBeVisible();

    const box = await playlist.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs(box!.y + box!.height / 2 - viewport.height / 2)).toBeLessThanOrEqual(CENTER_TOLERANCE_PX);
    expect(Math.abs(box!.x + box!.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(CENTER_TOLERANCE_PX);
    expect(box!.y).toBeGreaterThanOrEqual(0);
  });
}
