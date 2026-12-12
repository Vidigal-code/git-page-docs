import { expect, test, type Page } from "@playwright/test";

const READY_TIMEOUT_MS = 30_000;
const NARROW = { width: 360, height: 740 };
const MAX_OVERFLOW_PX = 2;
/** Shortest introduction, in seconds: a file with no duration in its header reports a fraction of a second. */
const MIN_DURATION_S = 15;

async function openGuide(page: Page, language: string) {
  await page.goto(`/introduction-guide?lang=${language}&theme=aurora-dark&modetheme=dark`, { waitUntil: "domcontentloaded" });
  const video = page.getByTestId("guide-video");
  await expect(video).toBeVisible({ timeout: READY_TIMEOUT_MS });
  return video;
}

for (const [language, heading, narration] of [
  ["en", "The project in 21 seconds", "en"],
  ["pt", "O projeto em 21 segundos", "pt"],
  ["es", "El proyecto en 21 segundos", "en"],
] as const) {
  test(`${language}: the guide shows the narrated introduction with captions in the language of the reader`, async ({ page }) => {
    const video = await openGuide(page, language);

    await expect(page.getByTestId("guide-video-section").getByRole("heading", { level: 2 })).toHaveText(heading);
    await expect(video).toHaveAttribute("src", new RegExp(`/videos/introduction-${narration}\.mp4$`));
    await expect(video.locator("track")).toHaveAttribute("src", new RegExp(`/videos/introduction-${language}\.vtt$`));
    // The file is served, is a video the browser reads and knows how long it is.
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.duration), { timeout: READY_TIMEOUT_MS }).toBeGreaterThan(MIN_DURATION_S);
    expect(await video.evaluate((element: HTMLVideoElement) => element.videoWidth)).toBeGreaterThan(0);
    const captions = await page.request.get((await video.locator("track").getAttribute("src"))!);
    expect(captions.ok()).toBe(true);
    expect(await captions.text()).toMatch(/^WEBVTT/);
  });
}

test("on a narrow screen the video of the guide fits the page and plays in fullscreen", async ({ page }) => {
  await page.setViewportSize(NARROW);
  const video = await openGuide(page, "en");

  const box = await video.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(NARROW.width);
  await expect(video).not.toHaveAttribute("playsinline");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
});
