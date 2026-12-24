import { expect, test } from "@playwright/test";

/** A document, a diagram, a program and a list of files: each draws controls of its own, besides the ones of the header. */
const PAGES = [{ id: 2, name: "a document" }, { id: 70, name: "a diagram" }, { id: 80, name: "a program" }, { id: 90, name: "a list of files" }];
const CONTAINER_STYLES = ["classic", "modern"] as const;
/** Room for rounding, in pixels. */
const TOLERANCE = 0.75;

/** The controls that hold one icon and no text, with how far the icon stands from their middle. */
function iconsOffTheMiddle(tolerance: number): string[] {
  return [...document.querySelectorAll("button, a")].flatMap((control) => {
    const icons = control.querySelectorAll("svg, img");
    const isShown = control.getClientRects().length > 0 && getComputedStyle(control).visibility === "visible";
    if (icons.length !== 1 || !isShown || control.textContent?.trim()) return [];
    const [box, icon] = [control.getBoundingClientRect(), icons[0].getBoundingClientRect()];
    const across = (icon.left + icon.right - box.left - box.right) / 2;
    const down = (icon.top + icon.bottom - box.top - box.bottom) / 2;
    return Math.max(Math.abs(across), Math.abs(down)) > tolerance ? [`${control.getAttribute("aria-label")}: ${across.toFixed(1)}, ${down.toFixed(1)}`] : [];
  });
}

for (const style of CONTAINER_STYLES) {
  test(`draws each icon in the middle of its control, in the ${style} style`, async ({ page }) => {
    for (const { id, name } of PAGES) {
      await page.goto(`/?lang=en&menu=en&id=${id}&containerMode=${style}`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-part=actions]").first(), name).toBeVisible();
      await expect.poll(() => page.evaluate(iconsOffTheMiddle, TOLERANCE), name).toEqual([]);
    }
  });
}
