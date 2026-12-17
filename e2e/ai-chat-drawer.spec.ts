import { test, expect, type Page } from "@playwright/test";

/**
 * The in-docs AI chat drawer: password gate + encrypted credential storage,
 * mirroring the /ai console guarantees. A desktop-width viewport is forced so
 * the sidebar's AI button is reachable under both the desktop and mobile
 * projects — the gate/vault logic is viewport-independent.
 */
test.describe("AI chat drawer", () => {
  /** The site erases after ten idle seconds; the rest is margin for a busy machine. */
  const IDLE_LIMIT_MS = 20_000;
  const openButton = '[data-testid="ai-chat-open"]:visible';

  /** The desktop sidebar starts collapsed; its AI button lives in the expanded overlay. */
  async function openAiChat(page: Page): Promise<void> {
    await page.locator('[data-testid="sidebar-expand"]:visible').first().click();
    await page.locator(openButton).first().click();
  }

  test("password gate and a key that never touches the browser storage", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    await openAiChat(page);

    // The exclamation button opens the usage and risks guide even before a
    // password exists; closing it returns to the gate.
    await page.getByTestId("ai-chat-info").click();
    await expect(page.getByTestId("ai-chat-info-panel")).toBeVisible();
    await expect(page.getByTestId("ai-chat-info-risks").locator("li").first()).toBeVisible();
    await page.getByTestId("ai-chat-info").click();
    await expect(page.getByTestId("ai-chat-info-panel")).toHaveCount(0);

    // First run → create-password gate inside the drawer.
    await expect(page.getByTestId("ai-chat-gate")).toBeVisible();
    await page.getByTestId("drawer-password-input").fill("hunter2");
    await page.getByTestId("drawer-unlock-button").click();

    // Unlocked → the API-key form (no key yet for the default provider).
    await expect(page.getByTestId("drawer-apikey-input")).toBeVisible();
    await page.getByTestId("drawer-apikey-input").fill("sk-openai-drawer-secret");
    await page.getByTestId("drawer-save-key").click();

    await expect(page.getByTestId("ai-chat-gate")).toHaveCount(0);
    await expect(page.locator("textarea").last()).toBeVisible();

    // The key lives only in the memory of the page.
    const stored = await page.evaluate(() => JSON.stringify([{ ...window.localStorage }, { ...window.sessionStorage }, document.cookie]));
    expect(stored).not.toContain("gitpagedocs:vault");
    expect(stored).not.toContain("sk-openai-drawer-secret");

    // Idle → a countdown → everything is erased.
    await expect(page.getByTestId("ai-lock-dialog")).toBeVisible({ timeout: IDLE_LIMIT_MS });
    await expect(page.getByTestId("ai-chat-erased")).toBeVisible({ timeout: IDLE_LIMIT_MS });
    await expect(page.getByTestId("drawer-password-input")).toBeVisible();
    await expect(page.getByTestId("drawer-reset-password")).toHaveCount(0);
  });
});
