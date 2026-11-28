import { test, expect, type Page } from "@playwright/test";
import { installFlowerWebmRoute } from "./fixtures/serve-flower-webm";

/** The native route video and header radio share the page-wide playback rule. */
const DEMO_URL = "/v/0.0.17/?lang=en&menu=en&id=50";
const backgroundMedia = 'iframe[title="Background audio"]';

async function startBackgroundRadio(page: Page): Promise<void> {
  await page.locator('[data-testid="audio-player-toggle"]:visible').first().click();
  const playlist = page.getByRole("dialog", { name: "Choose track", exact: true });
  await expect(playlist).toBeVisible();
  await playlist.getByTestId("audio-track-option").first().click();
  await expect(playlist).toBeHidden();
}

test.use({ launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] } });

test.describe("media playback", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
  });

  test("playing the video pauses the radio, and playing the radio pauses the video", async ({ page }) => {
    await installFlowerWebmRoute(page);
    await page.goto(DEMO_URL, { waitUntil: "domcontentloaded" });
    const main = page.getByRole("main");
    await main.getByRole("navigation", { name: "Pages", exact: true }).nth(2).getByRole("button", { name: "Next page", exact: true }).click();
    const video = main.getByTestId("route-video");
    await expect(video).toHaveAttribute("src", /flower\.webm$/);
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.readyState)).toBeGreaterThanOrEqual(2);

    await startBackgroundRadio(page);
    await expect(page.locator(backgroundMedia)).toHaveCount(1);

    await video.evaluate((element: HTMLVideoElement) => element.play());
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(false);
    await expect(video).toHaveJSProperty("muted", false);
    expect(await video.evaluate((element: HTMLVideoElement) => element.volume)).toBeGreaterThan(0);
    await expect(page.locator(backgroundMedia)).toHaveCount(0);

    await startBackgroundRadio(page);
    await expect(page.locator(backgroundMedia)).toHaveCount(1);
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(true);
  });
});
