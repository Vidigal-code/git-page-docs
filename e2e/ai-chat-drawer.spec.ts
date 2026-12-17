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
    await expect(page.getByTestId("drawer-reset-password")).toBeVisible();
  });

  const MIN_CONVERSATION_HEIGHT = 120;
  const SCREENS = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
  ];

  for (const screen of SCREENS) {
    test(`password, conversations and history fit in ${screen.width}x${screen.height}`, async ({ page }, testInfo) => {
      const shot = (name: string) => page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
      await page.route("https://api.openai.com/**", (route) =>
        route.fulfill({ contentType: "text/event-stream", body: 'data: {"choices":[{"delta":{"content":"Resposta"}}]}\n\ndata: [DONE]\n\n' }));
      // The menu that opens the chat depends on the width, which is not what is tested here.
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/?lang=pt&menu=pt&id=1");
      await openAiChat(page);
      await page.setViewportSize(screen);

      const create = page.getByTestId("drawer-unlock-button");
      const reset = page.getByTestId("drawer-reset-password");
      await expect(create).toHaveText("Criar senha");
      await expect(reset).toHaveText("Redefinir senha");
      const [above, below] = [await create.boundingBox(), await reset.boundingBox()];
      expect(Math.abs(above!.width - below!.width)).toBeLessThan(1);
      expect(Math.abs(above!.height - below!.height)).toBeLessThan(1);
      expect(below!.y).toBeGreaterThanOrEqual(above!.y + above!.height);
      await shot("gate");

      await page.getByTestId("drawer-password-input").fill("senha-longa");
      await create.click();
      // The list of providers opens under a mouse at rest where the button was, and closes when the mouse leaves.
      await page.mouse.move(0, 0);
      await page.getByTestId("drawer-apikey-input").fill("sk-teste");
      await shot("settings");
      await page.getByTestId("drawer-save-key").click();

      const question = page.getByPlaceholder("Pergunte sobre a documentação...");
      await question.fill("Como instalar o projeto?");
      await question.press("Enter");
      await expect(page.getByTestId("ai-chat-messages")).toContainText("Resposta");
      await page.getByTestId("ai-chat-tabs").getByRole("button", { name: "Nova conversa" }).click();
      await question.fill("Como publicar?");
      await question.press("Enter");
      await expect(page.getByTestId("ai-chat-messages")).toContainText("Resposta");
      await shot("chat");

      // Every action of the header is inside the window, in one row, and room is left for the conversation.
      const actions = page.getByTestId("ai-chat-back").locator("..").getByRole("button");
      const rows = new Set<number>();
      for (const button of await actions.all()) {
        await expect(button).toBeInViewport({ ratio: 1 });
        const { y, height } = (await button.boundingBox())!;
        rows.add(Math.round(y + height / 2));
      }
      expect(rows.size).toBe(1);
      expect((await page.getByTestId("ai-chat-messages").locator("..").boundingBox())!.height).toBeGreaterThan(MIN_CONVERSATION_HEIGHT);

      await page.getByTestId("ai-chat-history-button").click();
      const history = page.getByTestId("ai-chat-history");
      await expect(history.getByTestId("ai-chat-history-entry")).toHaveCount(2);
      const box = (await history.boundingBox())!;
      expect(Math.abs(box.x + box.width / 2 - screen.width / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.y + box.height / 2 - screen.height / 2)).toBeLessThanOrEqual(1);
      expect(box.height).toBeLessThanOrEqual(screen.height);
      await expect(history.getByRole("heading", { name: "Histórico de conversas" })).toBeInViewport({ ratio: 1 });
      await shot("history");
      const last = history.getByTestId("ai-chat-history-entry").last();
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport({ ratio: 1 });
      await last.getByRole("button", { name: /^Como instalar/ }).click();
      await expect(history).toHaveCount(0);
      await expect(page.getByTestId("ai-chat-messages")).toContainText("Como instalar o projeto?");

      await page.getByRole("button", { name: "Bloquear", exact: true }).click();
      await page.getByTestId("drawer-password-input").fill("senha-longa");
      await page.getByTestId("drawer-unlock-button").click();
      await expect(page.getByTestId("ai-chat-messages")).toContainText("Como instalar o projeto?");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
});
