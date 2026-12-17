import { test, expect } from "@playwright/test";

/** The /ai console: password gate + encrypted credential persistence. */
test.describe("AI console", () => {
  test("password gate and a key that a reload erases", async ({ page }) => {
    await page.goto("/ai");
    await expect(page.getByTestId("ai-console")).toBeVisible();

    // First run → create-password gate.
    await expect(page.getByTestId("password-input")).toBeVisible();
    await page.getByTestId("password-input").fill("hunter2");
    await page.getByTestId("unlock-button").click();

    // Unlocked → provider/model/key form.
    await expect(page.getByTestId("provider-select")).toBeVisible();
    await page.getByTestId("provider-select").selectOption("anthropic");
    await page.getByTestId("apikey-input").fill("sk-ant-secret-key");
    await page.getByTestId("save-key").click();

    // The key lives only in the memory of the page, so nothing is left for the next visit.
    const stored = await page.evaluate(() => JSON.stringify([{ ...window.localStorage }, { ...window.sessionStorage }]));
    expect(stored).not.toContain("gitpagedocs:vault");
    expect(stored).not.toContain("sk-ant-secret-key");
    await page.reload();
    await expect(page.getByText("Create a local password to encrypt your API keys.")).toBeVisible();
  });

  test("no horizontal overflow on the console", async ({ page }) => {
    await page.goto("/ai");
    await expect(page.getByTestId("ai-console")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
