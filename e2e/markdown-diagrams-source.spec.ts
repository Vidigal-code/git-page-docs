import { expect, test, type Page } from "@playwright/test";
import { DIAGRAM_MARKDOWN } from "./fixtures/markdown-diagrams";

const TREE_URL = "https://api.github.com/repos/Vidigal-code/git-page-docs/git/trees/main?recursive=1";
const SOURCE_URL = "https://raw.githubusercontent.com/Vidigal-code/git-page-docs/main/README.md";
const RENDER_TIMEOUT_MS = 30_000;

async function mockMarkdown(page: Page, markdown: string): Promise<void> {
  await page.route(TREE_URL, route => route.fulfill({
    json: { tree: [{ path: "README.md", type: "blob", size: Buffer.byteLength(markdown) }] },
  }));
  await page.route(SOURCE_URL, route => route.fulfill({ contentType: "text/plain; charset=utf-8", body: markdown }));
}

test("repository Markdown previews render diagrams again after switching between code and preview", async ({ page }) => {
  await mockMarkdown(page, DIAGRAM_MARKDOWN);
  await page.goto("/source-viewer/?theme=vscode-dark&modetheme=dark");
  const main = page.getByRole("main");
  const diagram = main.locator("svg").filter({ has: page.locator("title", { hasText: "Documentation delivery" }) });
  await expect(diagram).toBeVisible({ timeout: RENDER_TIMEOUT_MS });
  await main.getByRole("button", { name: "Code", exact: true }).click();
  await expect(diagram).toHaveCount(0);
  await expect(main).toContainText("flowchart LR");
  await main.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(diagram).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await main.screenshot({ path: test.info().outputPath("mermaid-source-preview.png") });
});

test("untrusted diagram configuration cannot enable HTML, callbacks or page-wide CSS", async ({ page }) => {
  const unexpectedRequests: string[] = [];
  const dialogs: string[] = [];
  page.on("dialog", async dialog => { dialogs.push(dialog.message()); await dialog.dismiss(); });
  await page.route("https://diagram-attack.invalid/**", route => {
    unexpectedRequests.push(route.request().url());
    return route.abort();
  });
  const unsafeDiagram = [
    "---", "config:", "  securityLevel: loose", "  htmlLabels: true",
    '  themeCSS: "body { --diagram-config-leak: applied; }"',
    "  dompurifyConfig:", "    ADD_TAGS: [script]", "    ADD_ATTR: [onerror]", "---",
    "flowchart LR", "  accTitle: Protected diagram",
    '  A["<img src=https://diagram-attack.invalid/image onerror=alert(1)>"] --> B[Safe]',
    '  click B href "https://diagram-attack.invalid/click"',
  ].join("\n");
  await mockMarkdown(page, `# Secure diagrams\n\n\`\`\`mermaid\n${unsafeDiagram}\n\`\`\``);
  await page.goto("/source-viewer/?theme=github-light&modetheme=light");
  const diagram = page.getByRole("main").locator("svg").filter({ has: page.locator("title", { hasText: "Protected diagram" }) });
  await expect(diagram).toBeVisible({ timeout: RENDER_TIMEOUT_MS });
  await expect(diagram.locator("script, iframe, foreignObject, img, a, [onerror], [onclick]")).toHaveCount(0);
  await diagram.getByText("Safe", { exact: true }).click();
  expect(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue("--diagram-config-leak"))).toBe("");
  expect(dialogs).toEqual([]);
  expect(unexpectedRequests).toEqual([]);
});

test("a malformed diagram keeps readable code and does not prevent the next diagram from rendering", async ({ page }) => {
  const malformed = "flowchart LR\n  Start[Unclosed";
  const sequence = [
    "sequenceDiagram", "accTitle: Publishing sequence",
    "Author->>Docs: Write Markdown", "Docs-->>Author: Render diagram",
  ].join("\n");
  const markdown = `# Diagram recovery\n\n\`\`\`mermaid\n${malformed}\n\`\`\`\n\n\`\`\`mermaid\n${sequence}\n\`\`\`\n\nThe remaining document is available.`;
  const browserErrors: string[] = [];
  page.on("pageerror", error => browserErrors.push(error.message));
  await mockMarkdown(page, markdown);
  await page.goto("/source-viewer/?theme=vscode-dark&modetheme=dark");
  const main = page.getByRole("main");
  const diagram = main.locator("svg").filter({ has: page.locator("title", { hasText: "Publishing sequence" }) });
  await expect(diagram).toBeVisible({ timeout: RENDER_TIMEOUT_MS });
  const fallback = main.locator("code.language-mermaid").filter({ hasText: malformed });
  await expect(fallback).toBeVisible();
  expect(await fallback.textContent()).toBe(`${malformed}\n`);
  await expect(main.getByText("The remaining document is available.", { exact: true })).toBeVisible();
  await expect(main.locator("svg.error-icon")).toHaveCount(0);
  expect(browserErrors).toEqual([]);
});
