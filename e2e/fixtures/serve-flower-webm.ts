import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";

const VIDEO_BYTES = readFileSync(path.resolve("e2e/fixtures/flower.webm"));
const BYTE_RANGE = /^bytes=(\d+)-(\d*)$/;

/** Serve the existing pagination example without depending on external media access. */
export async function installFlowerWebmRoute(page: Page): Promise<void> {
  await page.route("**/shared-assets/videos/flower.webm", (route) => {
    const match = BYTE_RANGE.exec(route.request().headers().range ?? "");
    const start = match ? Number(match[1]) : 0;
    const end = match && match[2] ? Math.min(Number(match[2]), VIDEO_BYTES.length - 1) : VIDEO_BYTES.length - 1;
    const body = VIDEO_BYTES.subarray(start, end + 1);
    return route.fulfill({
      status: match ? 206 : 200,
      contentType: "video/webm",
      headers: {
        "accept-ranges": "bytes",
        ...(match ? { "content-range": `bytes ${start}-${end}/${VIDEO_BYTES.length}` } : {}),
      },
      body,
    });
  });
}
