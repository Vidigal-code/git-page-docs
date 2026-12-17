import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { LayoutsConfig, ThemeTemplate } from "../frontend/src/entities/docs/model/types";

const REPOSITORY_PATH = "/someone/custom-folders/";
const LOAD_TIMEOUT_MS = 30_000;
const THEME_ID = "violet-dark";
const CUSTOM_BACKGROUND = "#123456";
const LAYOUTS_ALERT = "The layouts of this project were not rendered";
/** Written by the generator: paths name the standard folder, whatever the docs folder is called. */
const DOCUMENT_PATH = "gitpagedocs/docs/versions/1.0.0/en/reference.md";

const PROJECT_FILES = {
  "gitpagedocsconfig.json": '{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }',
  "gitpagedocsconfig.xml": "<gitpagedocsconfig><gitpagedocs>docs</gitpagedocs><gitpagelayouts>layouts</gitpagelayouts></gitpagedocsconfig>",
  "gitpagedocsconfig.js": 'export default { gitpagedocs: "docs", gitpagelayouts: "layouts" };',
  "gitpagedocsconfig.ts": 'const folders = { gitpagedocs: "docs", gitpagelayouts: "layouts" };\nexport default folders;',
};

function readLayouts(): { index: LayoutsConfig; template: ThemeTemplate } {
  const layouts = JSON.parse(readFileSync("gitpagelayouts/config.json", "utf8")) as LayoutsConfig;
  const template = JSON.parse(readFileSync(`gitpagelayouts/templates/${THEME_ID}.json`, "utf8")) as ThemeTemplate;
  return {
    index: { layouts: layouts.layouts.filter((layout) => layout.id === THEME_ID) },
    template: { ...template, colors: { ...template.colors, background: CUSTOM_BACKGROUND } },
  };
}

/** A repository that keeps its documentation in `docs/` and its layouts in `layouts/`, next to the official layouts. */
async function serveRepository(page: Page, projectFiles: Record<string, string>, changed: Record<string, string | undefined> = {}): Promise<void> {
  const { index, template } = readLayouts();
  const menu = { title: "Reference", pathClick: DOCUMENT_PATH };
  const files: Record<string, string | undefined> = {
    ...projectFiles,
    "docs/config.json": JSON.stringify({
      site: { name: "Custom folders", defaultLanguage: "en", hideThemeSelector: true, defaultTheme: THEME_ID, defaultThemeMode: "dark", layoutsConfigPathOfficial: true },
      versionControl: { versions: [{ id: "1.0.0", path: "gitpagedocs/docs/versions/1.0.0/config.json" }] },
    }),
    "docs/docs/versions/1.0.0/config.json": JSON.stringify({
      routesMd: [{ id: 10, path: { en: DOCUMENT_PATH }, title: { en: menu.title } }],
      menusHeaderMd: [{ id: 10, en: menu }],
    }),
    "docs/docs/versions/1.0.0/en/reference.md": "# Documentation in another folder",
    "layouts/config.json": JSON.stringify(index),
    [`layouts/templates/${THEME_ID}.json`]: JSON.stringify(template),
    ...changed,
  };
  const official: Record<string, string> = {
    "config.json": JSON.stringify(index),
    [`templates/${THEME_ID}.json`]: readFileSync(`gitpagelayouts/templates/${THEME_ID}.json`, "utf8"),
  };
  await page.route("https://**/*", (route) => {
    const { pathname } = new URL(route.request().url());
    const [, path = ""] = pathname.split("/custom-folders/HEAD/");
    const [, officialPath = ""] = pathname.split(/\/Vidigal-code\/git-page-docs\/[^/]+\/gitpagelayouts\//);
    const body = files[path] ?? official[officialPath];
    return body === undefined ? route.fulfill({ status: 404, body: "" }) : route.fulfill({ body });
  });
  // Keep the repository URL while serving the same 404 fallback used by Pages.
  await page.route(`**${REPOSITORY_PATH}*`, async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const response = await route.fetch({ url: new URL("/introduction-guide/", route.request().url()).href });
    await route.fulfill({ response });
  });
}

for (const [name, content] of Object.entries(PROJECT_FILES)) {
  test(`renders the folders ${name} points to`, async ({ page }) => {
    await serveRepository(page, { [name]: content });
    await page.goto(REPOSITORY_PATH);

    await expect(page.getByRole("heading", { name: "Documentation in another folder" })).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    await expect(page.locator("html")).toHaveCSS("--background", CUSTOM_BACKGROUND);
    await expect(page.getByRole("alert").filter({ hasText: LAYOUTS_ALERT })).toHaveCount(0);
  });
}

test("says that a repository without the folder and without the file is not installed", async ({ page }) => {
  await serveRepository(page, {});
  await page.goto(REPOSITORY_PATH);

  await expect(page.getByRole("heading", { name: "GitPageDocs is not installed." })).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect(page.getByText(/gitpagedocsconfig file .* points to another folder/)).toBeVisible();
});

test("alerts that a broken layout was replaced by the official ones, and lets the reader close it", async ({ page }) => {
  const brokenFile = `layouts/templates/${THEME_ID}.json`;
  await serveRepository(page, { "gitpagedocsconfig.json": PROJECT_FILES["gitpagedocsconfig.json"] }, { [brokenFile]: "{ broken" });
  await page.goto(REPOSITORY_PATH);

  const alert = page.getByRole("alert").filter({ hasText: LAYOUTS_ALERT });
  await expect(alert).toContainText(`${brokenFile}: invalid content`, { timeout: LOAD_TIMEOUT_MS });
  await expect(page.getByRole("heading", { name: "Documentation in another folder" })).toBeVisible();
  await expect(page.locator("html")).not.toHaveCSS("--background", CUSTOM_BACKGROUND);
  await expect(alert).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: test.info().outputPath("alert.png") });

  await alert.getByRole("button", { name: "Close" }).click();
  await expect(alert).toHaveCount(0);
});
