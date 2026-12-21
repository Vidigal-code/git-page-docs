import { expect, test } from "@playwright/test";

const PHONE = { width: 360, height: 660 };
const CENTER_TOLERANCE = 1;

for (const mode of ["classic", "modern"]) {
  test(`expanded Java actions stay centered on a phone in ${mode} mode`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/?menu=en&id=80&containerMode=${mode}`, { waitUntil: "domcontentloaded" });
    const program = page.getByTestId("code-workbench").first();
    await expect(program).toHaveAttribute("data-language", "java");
    await program.getByTestId("code-edit").locator("..").getByRole("button").last().click();
    const expanded = page.getByRole("dialog").getByTestId("code-workbench");
    await expect(expanded).toBeVisible();
    const offset = await expanded.getByTestId("code-edit").locator("..").evaluate(bar => {
      const boxes = Array.from(bar.children, child => child.getBoundingClientRect());
      const left = Math.min(...boxes.map(box => box.left));
      const right = Math.max(...boxes.map(box => box.right));
      return Math.abs((left + right - window.innerWidth) / 2);
    });
    expect(offset).toBeLessThanOrEqual(CENTER_TOLERANCE);
    expect(await expanded.evaluate(panel => panel.scrollWidth - panel.clientWidth)).toBe(0);
  });
}
