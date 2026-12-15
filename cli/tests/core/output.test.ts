import { describe, it, expect, afterEach } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { applyRouteDefaults, expandSiteIcons } from "@gitpagedocs/tools/config-format";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as output from "../../runtime/output.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as orchestrator from "../../builders/config-orchestrator.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as themeTemplate from "../../builders/theme-template.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as layoutsData from "../../data/layouts.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as docVersions from "../../contracts/doc-versions.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as languages from "../../contracts/languages.mjs";

interface Layout {
  id: string;
  file: string;
  mode: string;
}

interface Route {
  path?: Record<string, string>;
  url?: string;
}

interface VersionConfig {
  routes?: Route[];
  routesMd?: Route[];
  routesHtml?: Route[];
  [key: string]: unknown;
}

interface Artifacts {
  rootConfig: Record<string, unknown>;
  languageBundles: Record<string, unknown>;
  layoutsConfig: unknown;
  docs?: Record<string, Record<string, string>>;
  docsHtml?: Record<string, Record<string, string>>;
  versionConfigs: Record<string, VersionConfig>;
}

interface WriteOptions {
  root: string;
  pkgRoot: string;
  outputDir: string;
  layoutsDir: string;
  artifacts: Artifacts;
  useLocalLayoutConfig: boolean;
  layouts: Layout[];
  createThemeTemplate: (layout: Layout) => unknown;
}

const { writeConfigOnlyOutput, writeText } = output as {
  writeConfigOnlyOutput(options: WriteOptions): Promise<void>;
  writeText(root: string, relativePath: string, data: string): Promise<void>;
};
const { buildConfigArtifacts } = orchestrator as { buildConfigArtifacts(options?: Record<string, unknown>): Artifacts };
const { createThemeTemplate } = themeTemplate as { createThemeTemplate(layout: Layout): unknown };
const { LAYOUTS } = layoutsData as { LAYOUTS: Layout[] };
const { DOC_VERSIONS } = docVersions as { DOC_VERSIONS: string[] };
const { SUPPORTED_LANGUAGES } = languages as { SUPPORTED_LANGUAGES: readonly string[] };

const BADGES: Record<string, string> = { en: "> Version: ", pt: "> Versão: ", es: "> Versión: " };
const PACKAGE_ROOT = path.resolve(__dirname, "../..");
// A full run on a slow disk took close to five minutes for one generation: ten leaves margin.
const DOC_GENERATION_TIMEOUT_MS = 600_000;

function buildLatestVersionArtifacts(): Artifacts {
  const artifacts = buildConfigArtifacts();
  const [versionId] = DOC_VERSIONS;
  if (!versionId) throw new Error("Missing current documentation version");
  const versionConfig = artifacts.versionConfigs[versionId];
  if (!versionConfig) throw new Error(`Missing configuration for ${versionId}`);
  return { ...artifacts, versionConfigs: { [versionId]: versionConfig } };
}

const temporaryRoots: string[] = [];

function makeRoot(): string {
  const root = mkdtempSync(path.join(os.tmpdir(), "gpd-output-"));
  temporaryRoots.push(root);
  return root;
}

function at(root: string, relative: string): string {
  return path.join(root, ...relative.split("/"));
}

function seed(root: string, relative: string, content = ""): void {
  const absolute = at(root, relative);
  mkdirSync(path.dirname(absolute), { recursive: true });
  writeFileSync(absolute, content);
}

function readJson(root: string, relative: string): unknown {
  return JSON.parse(readFileSync(at(root, relative), "utf8"));
}

// Removing a generated tree is thousands of files: it gets the room the generation gets.
afterEach(() => {
  while (temporaryRoots.length > 0) {
    rmSync(temporaryRoots.pop() as string, { recursive: true, force: true });
  }
}, DOC_GENERATION_TIMEOUT_MS);

// Writes every shipped layout template plus all docs; give it room under CI load.
describe("writeConfigOnlyOutput with the real artifacts", { timeout: DOC_GENERATION_TIMEOUT_MS }, () => {
  it("writes overview Markdown documents for parent menus in all supported languages", async () => {
    const root = makeRoot();
    const artifacts = buildConfigArtifacts({ githubOwner: "acme", githubRepo: "docs" });
    await writeConfigOnlyOutput({
      root, pkgRoot: PACKAGE_ROOT, outputDir: "gitpagedocs", layoutsDir: "gitpagelayouts",
      artifacts, useLocalLayoutConfig: false, layouts: [], createThemeTemplate,
    });
    for (const versionId of DOC_VERSIONS) {
      for (const language of SUPPORTED_LANGUAGES) {
        for (const file of ["guides", "configure-your-site", "read-and-explore", "automate-and-integrate", "operations-and-development", "ship-and-maintain", "develop-the-project", "git-and-github"]) {
          const content = readFileSync(at(root, `gitpagedocs/docs/versions/${versionId}/${language}/md/${file}.md`), "utf8");
          expect(content).toMatch(/^# .+/);
          expect(content).toContain("## ");
        }
      }
    }
  });

  it("writes the localized HTML example, matching menus and its Markdown guide", async () => {
    const root = makeRoot();
    const artifacts = buildConfigArtifacts({ githubOwner: "acme", githubRepo: "docs" });
    await writeConfigOnlyOutput({
      root, pkgRoot: PACKAGE_ROOT, outputDir: "gitpagedocs", layoutsDir: "gitpagelayouts",
      artifacts, useLocalLayoutConfig: false, layouts: [], createThemeTemplate,
    });
    for (const versionId of DOC_VERSIONS) {
      const config = readJson(root, `gitpagedocs/docs/versions/${versionId}/config.json`) as {
        routesHtml: { id: number; path: Record<string, string> }[];
        menusHeaderHtml: Record<string, { title: string; "pathClick": string }>[];
      };
      const route = config.routesHtml.find((entry) => entry.id === 29);
      expect(route).toBeDefined();
      for (const language of SUPPORTED_LANGUAGES) {
        const destination = `gitpagedocs/docs/versions/${versionId}/${language}/html/doom.html`;
        expect(route?.path[language]).toBe(destination);
        expect(config.menusHeaderHtml[0][language].pathClick).toBe(destination);
        const html = readFileSync(at(root, destination), "utf8");
        expect(html.toLowerCase()).toContain("<!doctype html>");
        expect(html).toContain(`lang="${language}"`);
        expect(html).toContain("DOOM");
        expect(readFileSync(at(root, `gitpagedocs/docs/versions/${versionId}/${language}/md/html-containers.md`), "utf8")).toContain("menusHeaderHtml");
      }
    }
  });

  it("copies the bundled PDF bytes into a custom output directory", async () => {
    const root = makeRoot();
    const pkgRoot = makeRoot();
    const source = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x00, 0xff, 0x80]);
    const filename = "gitpagedocs-project-guide.pdf";
    const sourcePath = at(pkgRoot, `content/assets/${filename}`);
    mkdirSync(path.dirname(sourcePath), { recursive: true });
    writeFileSync(sourcePath, source);
    for (const asset of ["pagination-low.wav", "pagination-high.wav", "pagination-reference.pdf"]) {
      writeFileSync(at(pkgRoot, `content/assets/${asset}`), readFileSync(at(PACKAGE_ROOT, `content/assets/${asset}`)));
    }
    const artifacts = buildLatestVersionArtifacts();
    const [versionId] = DOC_VERSIONS;

    await writeConfigOnlyOutput({
      root, pkgRoot, outputDir: "custom-docs", layoutsDir: "gitpagelayouts",
      artifacts, useLocalLayoutConfig: false, layouts: [], createThemeTemplate,
    });

    expect(readFileSync(at(root, `custom-docs/docs/versions/${versionId}/en/pdfs/${filename}`))).toEqual(source);
  });

  it("reports a missing bundled PDF instead of silently publishing a broken link", async () => {
    const root = makeRoot();
    await expect(writeConfigOnlyOutput({
      root, pkgRoot: root, outputDir: "docs", layoutsDir: "layouts",
      artifacts: buildLatestVersionArtifacts(), useLocalLayoutConfig: false, layouts: [], createThemeTemplate,
    })).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("publishes all user references in every language", async () => {
    const root = makeRoot();
    const artifacts = buildLatestVersionArtifacts();
    const [versionId] = DOC_VERSIONS;

    await writeConfigOnlyOutput({
      root,
      pkgRoot: PACKAGE_ROOT,
      outputDir: "gitpagedocs",
      layoutsDir: "gitpagelayouts",
      artifacts,
      useLocalLayoutConfig: false,
      layouts: LAYOUTS,
      createThemeTemplate,
    });

    for (const language of SUPPORTED_LANGUAGES) {
      for (const page of ["configuration", "deployment", "architecture", "themes", "faq", "cli", "mcp", "navigation", "accessibility", "focus-mode", "pdf"]) {
        const markdown = readFileSync(at(root, `gitpagedocs/docs/versions/${versionId}/${language}/md/${page}.md`), "utf8");
        const contentKey = page === "focus-mode" ? "focusMode" : page;
        expect(markdown).toContain(artifacts.docs?.[language][contentKey].trim());
      }
    }
  });

  it("writes the complete docs output and local layouts home", async () => {
    const root = makeRoot();
    const artifacts = buildConfigArtifacts({ useLocalLayoutConfig: true, layoutsDir: "gitpagelayouts" });
    const [versionId] = DOC_VERSIONS;

    await writeConfigOnlyOutput({
      root,
      pkgRoot: PACKAGE_ROOT,
      outputDir: "gitpagedocs",
      layoutsDir: "gitpagelayouts",
      artifacts,
      useLocalLayoutConfig: true,
      layouts: LAYOUTS,
      createThemeTemplate,
    });

    const rootConfigText = readFileSync(at(root, "gitpagedocs/config.json"), "utf8");
    expect(rootConfigText.endsWith("\n")).toBe(true);
    // Stored compact (icons written once); expanding it gives back the generated config.
    const storedRoot = JSON.parse(rootConfigText);
    expect(storedRoot.site.icons).toBeDefined();
    expect({ ...storedRoot, site: expandSiteIcons(storedRoot.site) }).toEqual(artifacts.rootConfig);
    expect(readFileSync(at(root, "gitpagedocs/icon.svg"), "utf8").startsWith("<?xml")).toBe(true);

    for (const language of SUPPORTED_LANGUAGES) {
      expect(readJson(root, `gitpagedocs/langs/${language}.json`)).toEqual(artifacts.languageBundles[language]);
    }

    expect(readJson(root, "gitpagelayouts/config.json")).toEqual(artifacts.layoutsConfig);
    for (const layout of LAYOUTS) {
      expect(readJson(root, `gitpagelayouts/${layout.file}`)).toEqual(createThemeTemplate(layout));
    }

    for (const id of DOC_VERSIONS) {
      expect(applyRouteDefaults(readJson(root, `gitpagedocs/docs/versions/${id}/config.json`))).toEqual(artifacts.versionConfigs[id]);
      for (const language of SUPPORTED_LANGUAGES) {
        const badge = `${BADGES[language]}${id}`;
        const navigation = readFileSync(at(root, `gitpagedocs/docs/versions/${id}/${language}/md/navigation.md`), "utf8");
        expect(navigation).toContain(`gitpagedocs/docs/versions/${id}/${language}/md/guides.md`);
        const gettingStarted = readFileSync(at(root, `gitpagedocs/docs/versions/${id}/${language}/md/getting-started.md`), "utf8");
        expect(gettingStarted).toContain(artifacts.docs?.[language].gettingStarted.trim());
        expect(gettingStarted.endsWith(`\n\n${badge}\n`)).toBe(true);
        // No route serves index.md, so the fallback index is written from the docs content.
        const index = readFileSync(at(root, `gitpagedocs/docs/versions/${id}/${language}/md/index.md`), "utf8");
        expect(index).toContain(artifacts.docs?.[language].index.trim());
        expect(index.endsWith(`\n\n${badge}\n`)).toBe(true);
      }
    }
  });

  it("does not touch the layouts home when official layouts are used", async () => {
    const root = makeRoot();
    const artifacts = buildLatestVersionArtifacts();
    seed(root, "gitpagelayouts/templates/hand-made.json", "{}");

    await writeConfigOnlyOutput({
      root,
      pkgRoot: PACKAGE_ROOT,
      outputDir: "gitpagedocs",
      layoutsDir: "gitpagelayouts",
      artifacts,
      useLocalLayoutConfig: false,
      layouts: LAYOUTS,
      createThemeTemplate,
    });

    expect(existsSync(at(root, "gitpagedocs/config.json"))).toBe(true);
    expect(existsSync(at(root, "gitpagelayouts/config.json"))).toBe(false);
    expect(readFileSync(at(root, "gitpagelayouts/templates/hand-made.json"), "utf8")).toBe("{}");
  });
});

describe("writeConfigOnlyOutput with synthetic artifacts", () => {
  const versionId = "9.9.9";

  function syntheticArtifacts(): Artifacts {
    return {
      rootConfig: { site: { name: "Synthetic" } },
      languageBundles: { en: { langmenu: { en: "English" }, translations: {} } },
      layoutsConfig: { layouts: [] },
      docs: {
        en: { index: `# Hello\n\n> Version: ${versionId}\n`, faq: "# FAQ\n" },
        pt: {},
      },
      docsHtml: { sourceViewer: { en: "<html>viewer</html>" } },
      versionConfigs: {
        [versionId]: {
          // Legacy `routes` key instead of `routesMd`; one route without any path.
          routes: [
            { path: { en: `gitpagedocs/docs/versions/${versionId}/en/md/index.md`, pt: `gitpagedocs/docs/versions/${versionId}/pt/md/index.md` } },
            { path: { en: `gitpagedocs/docs/versions/${versionId}/en/md/faq.md`, fr: `gitpagedocs/docs/versions/${versionId}/fr/faq.md` } },
            { path: { en: `gitpagedocs/docs/versions/${versionId}/en/md/unknown-page.md` } },
            {},
          ],
          routesHtml: [
            { url: "https://example.com/external" },
            {
              path: {
                en: `gitpagedocs/docs/versions/${versionId}/en/source-viewer`,
                pt: `gitpagedocs/docs/versions/${versionId}/pt/html/other.html`,
                es: `gitpagedocs/docs/versions/${versionId}/es/html/source-viewer.html`,
              },
            },
            {},
          ],
        },
        "0.0.1": {},
      },
    };
  }

  it("writes markdown from the legacy routes key, html aliases and only the available fallback indexes", async () => {
    const root = makeRoot();
    const artifacts = syntheticArtifacts();

    await writeConfigOnlyOutput({
      root,
      pkgRoot: root,
      outputDir: "out",
      layoutsDir: "gitpagelayouts",
      artifacts,
      useLocalLayoutConfig: false,
      layouts: [],
      createThemeTemplate,
    });

    expect(readJson(root, "out/config.json")).toEqual(artifacts.rootConfig);
    expect(readJson(root, "out/langs/en.json")).toEqual(artifacts.languageBundles.en);
    expect(applyRouteDefaults(readJson(root, `out/docs/versions/${versionId}/config.json`))).toEqual(artifacts.versionConfigs[versionId]);
    expect(readJson(root, "out/docs/versions/0.0.1/config.json")).toEqual({});

    // Already tagged content is written unchanged; unknown keys and languages are skipped.
    expect(readFileSync(at(root, `out/docs/versions/${versionId}/en/md/index.md`), "utf8")).toBe(`# Hello\n\n> Version: ${versionId}\n`);
    expect(readFileSync(at(root, `out/docs/versions/${versionId}/en/md/faq.md`), "utf8")).toBe(`# FAQ\n\n> Version: ${versionId}\n`);
    expect(existsSync(at(root, `out/docs/versions/${versionId}/en/md/unknown-page.md`))).toBe(false);
    expect(existsSync(at(root, `out/docs/versions/${versionId}/fr`))).toBe(false);
    expect(existsSync(at(root, `out/docs/versions/${versionId}/pt`))).toBe(false);

    // Extension-less html pages get a ".html" alias; other html pages and external urls are skipped.
    expect(readFileSync(at(root, `out/docs/versions/${versionId}/en/source-viewer`), "utf8")).toBe("<html>viewer</html>");
    expect(readFileSync(at(root, `out/docs/versions/${versionId}/en/source-viewer.html`), "utf8")).toBe("<html>viewer</html>");
    expect(existsSync(at(root, `out/docs/versions/${versionId}/pt/html/other.html`))).toBe(false);
    expect(existsSync(at(root, `out/docs/versions/${versionId}/es`))).toBe(false);

    // The fallback index only exists for languages that have index content; 0.0.1 gets the en one,
    // badged for its own version since the content was tagged for another one.
    expect(readFileSync(at(root, "out/docs/versions/0.0.1/en/md/index.md"), "utf8")).toBe(
      `# Hello\n\n> Version: ${versionId}\n\n> Version: 0.0.1\n`,
    );
    expect(existsSync(at(root, "out/docs/versions/0.0.1/pt"))).toBe(false);
  });

  it("tolerates artifacts without docs, html or version routes", async () => {
    const root = makeRoot();
    const artifacts: Artifacts = {
      rootConfig: {},
      languageBundles: {},
      layoutsConfig: {},
      versionConfigs: { "1.0.0": { routesMd: [{ path: { en: "gitpagedocs/docs/versions/1.0.0/en/md/index.md" } }] } },
    };

    await writeConfigOnlyOutput({
      root,
      pkgRoot: root,
      outputDir: "out",
      layoutsDir: "gitpagelayouts",
      artifacts,
      useLocalLayoutConfig: false,
      layouts: [],
      createThemeTemplate,
    });

    expect(readJson(root, "out/config.json")).toEqual({});
    expect(existsSync(at(root, "out/langs"))).toBe(false);
    expect(existsSync(at(root, "out/docs/versions/1.0.0/config.json"))).toBe(true);
    expect(existsSync(at(root, "out/docs/versions/1.0.0/en"))).toBe(false);
  });
});

describe("writeText", () => {
  it("creates missing parent folders and writes UTF-8 content", async () => {
    const root = makeRoot();
    await writeText(root, "deep/nested/file.txt", "olá\n");
    expect(readFileSync(at(root, "deep/nested/file.txt"), "utf8")).toBe("olá\n");
  });
});
