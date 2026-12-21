import { expect, test } from "@playwright/test";

test("creates a page and reopens the exported project", async ({ page }) => {
  await page.goto("/create-docs/");
  await expect(page.getByLabel("Source", { exact: true })).toHaveValue(/Getting Started/i);
  await expect(page.getByRole("article")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  page.once("dialog", dialog => dialog.accept("My new page"));
  await page.getByRole("button", { name: "+ Page" }).click();
  const source = page.getByLabel("Source", { exact: true });
  await expect(source).toHaveValue("# My new page\n");
  await source.fill("# Edited page");
  await expect(page.getByRole("heading", { name: "Edited page" })).toBeVisible();
  const ready = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const file = await ready;
  const saved = test.info().outputPath("workspace.zip");
  await file.saveAs(saved);
  await source.fill("# Temporary");
  page.once("dialog", dialog => dialog.accept());
  await page.locator('input[type="file"]').first().setInputFiles(saved);
  await expect(source).not.toHaveValue("# Temporary");
  await page.getByRole("searchbox").fill("my-new-page");
  await page.getByRole("button", { name: "en/md/my-new-page.md" }).click();
  await expect(source).toHaveValue("# Edited page");
});
