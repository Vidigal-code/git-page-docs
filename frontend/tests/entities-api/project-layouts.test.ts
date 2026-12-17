import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadDocsData } from "@/entities/docs/api/load-docs-data";
import { loadRemoteDocsData } from "@/entities/docs/api/load-remote-docs-data-client";
import type { LoadedDocsData } from "@/entities/docs";
import { createTempWorkspace, minimalConfig, requestedUrls, stubRepoFetch, type TempWorkspace } from "./test-helpers";

const FALLBACK_ID = "gitpagedocs-fallback-dark";
const layouts = (...ids: string[]) => ({ layouts: ids.map((id) => ({ id, name: id, author: "t", file: `templates/${id}.json`, preview: "", supportsLightAndDarkModes: false, mode: "dark" })) });
const template = (background: string) => ({ id: "x", name: "x", author: "t", version: "1", mode: "dark", supportsLightAndDarkModes: false, colors: { background }, typography: { fontFamily: "x", fontSize: { base: "1rem" } }, components: {}, animations: {} });

const OFFICIAL = {
  "Vidigal-code/git-page-docs/gitpagelayouts/config.json": layouts("official"),
  "Vidigal-code/git-page-docs/gitpagelayouts/templates/official.json": template("#official"),
};
const SITE = { name: "Custom", defaultLanguage: "en", rendering: "", defaultTheme: "mine", hideThemeSelector: false, layoutsConfigPathOfficial: true };

type Files = Record<string, unknown>;

let workspace: TempWorkspace;

/** The documentation as the browser loads it, and as the build does. */
const LOADERS: [string, () => Promise<LoadedDocsData>][] = [
  ["browser", async () => (await loadRemoteDocsData("o", "r"))!],
  ["build", () => loadDocsData(["o", "r"])],
];

/** A repository with its files under `o/r/`, next to the official layouts. */
function serve(files: Files, site: Files = {}): ReturnType<typeof vi.fn> {
  const repository = Object.fromEntries(Object.entries(files).map(([path, content]) => [`o/r/${path}`, content]));
  return stubRepoFetch({ ...OFFICIAL, "o/r/gitpagedocs/config.json": { site: { ...SITE, ...site } }, ...repository });
}

const themesOf = ({ themes }: LoadedDocsData) => Object.fromEntries(Object.entries(themes).map(([id, theme]) => [id, theme.colors.background]));

beforeEach(() => {
  vi.stubEnv("GITPAGEDOCS_REPOSITORY_SEARCH", "true");
  vi.stubEnv("GITHUB_ACTIONS", "");
  vi.stubEnv("GITHUB_REPOSITORY", "");
  workspace = createTempWorkspace();
  workspace.write("gitpagedocs/config.json", minimalConfig({}, { name: "Local", projectLink: "https://github.com/me/mine", layoutsConfigPathOfficial: true }));
});
afterEach(() => {
  workspace.cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe.each(LOADERS)("layouts of a repository in the %s", (_name, load) => {
  it("shows the ones in gitpagelayouts/ without anything pointing to them", async () => {
    serve({ "gitpagelayouts/config.json": layouts("mine"), "gitpagelayouts/templates/mine.json": template("#mine") });
    const data = await load();
    expect(themesOf(data)).toEqual({ mine: "#mine" });
    expect(data.layoutsIssues).toBeUndefined();
  });

  it("shows the official ones, with no issue, when the repository has none", async () => {
    serve({});
    const data = await load();
    expect(themesOf(data)).toEqual({ official: "#official" });
    expect(data.layoutsIssues).toBeUndefined();
  });

  it.each<[string, Files, { kind: string; file: string }]>([
    ["a template is missing", { "gitpagelayouts/config.json": layouts("mine", "lost"), "gitpagelayouts/templates/mine.json": template("#mine") }, { kind: "missing", file: "gitpagelayouts/templates/lost.json" }],
    ["a template is not JSON", { "gitpagelayouts/config.json": layouts("mine"), "gitpagelayouts/templates/mine.json": "{ broken" }, { kind: "invalid", file: "gitpagelayouts/templates/mine.json" }],
    ["a template lacks what the page is drawn with", { "gitpagelayouts/config.json": layouts("mine"), "gitpagelayouts/templates/mine.json": { id: "mine", colors: {} } }, { kind: "invalid", file: "gitpagelayouts/templates/mine.json" }],
    ["a color of a template is not text", { "gitpagelayouts/config.json": layouts("mine"), "gitpagelayouts/templates/mine.json": { ...template("#mine"), colors: { text: 5 } } }, { kind: "invalid", file: "gitpagelayouts/templates/mine.json" }],
    ["a component of a template is not an object", { "gitpagelayouts/config.json": layouts("mine"), "gitpagelayouts/templates/mine.json": { ...template("#mine"), components: { header: null } } }, { kind: "invalid", file: "gitpagelayouts/templates/mine.json" }],
    ["the name of a layout is not text", { "gitpagelayouts/config.json": { layouts: [{ id: "mine", name: { en: "Mine" }, file: "templates/mine.json" }] }, "gitpagelayouts/templates/mine.json": template("#mine") }, { kind: "invalid", file: "gitpagelayouts/config.json" }],
    ["the project file names a layouts folder outside the repository", { "gitpagedocsconfig.json": { gitpagelayouts: "../layouts" } }, { kind: "invalid", file: "gitpagedocsconfig.json" }],
    ["the index is not JSON", { "gitpagelayouts/config.json": "{ broken" }, { kind: "invalid", file: "gitpagelayouts/config.json" }],
    ["the index lists no layout", { "gitpagelayouts/config.json": { layouts: [] } }, { kind: "invalid", file: "gitpagelayouts/config.json" }],
    ["a layout of the index names no file", { "gitpagelayouts/config.json": { layouts: [{ id: "mine" }] } }, { kind: "invalid", file: "gitpagelayouts/config.json" }],
    ["the folder the project file names has no index", { "gitpagedocsconfig.json": { gitpagelayouts: "layouts" } }, { kind: "missing", file: "layouts/config.json" }],
    ["a template of the named folder is broken", { "gitpagedocsconfig.json": { gitpagelayouts: "layouts" }, "layouts/config.json": layouts("mine"), "layouts/templates/mine.json": "[]" }, { kind: "invalid", file: "layouts/templates/mine.json" }],
  ])("shows the official ones and says why when %s", async (_case, files, issue) => {
    serve(files);
    const data = await load();
    expect(themesOf(data)).toEqual({ official: "#official" });
    expect(data.layoutsIssues).toEqual([issue]);
  });

  it("says what is missing when the configuration asks for the layouts of the project and there are none", async () => {
    serve({}, { layoutsConfigPathOfficial: false });
    const data = await load();
    expect(themesOf(data)).toEqual({ official: "#official" });
    expect(data.layoutsIssues).toEqual([{ kind: "missing", file: "gitpagelayouts/config.json" }]);
  });

  it("reads a folder the configuration names by its path in the repository", async () => {
    serve({ "themes/config.json": layouts("mine"), "themes/templates/mine.json": template("#mine") }, { layoutsConfigPathOfficial: false, layoutsConfigPath: "themes/config.json", layoutsConfigPathTemplates: "themes/templates" });
    expect(themesOf(await load())).toEqual({ mine: "#mine" });
  });

  it.each([
    ["themes/my-index.json", "themes/palettes", "themes/palettes/templates/mine.json"],
    ["./themes/my-index.json", "", "themes/templates/mine.json"],
    ["my-index.json", "", "templates/mine.json"],
  ])("reads the index %s by the name it is configured with", async (layoutsConfigPath, layoutsConfigPathTemplates, templateFile) => {
    serve({ [layoutsConfigPath.replace("./", "")]: layouts("mine"), [templateFile]: template("#mine") }, { layoutsConfigPathOfficial: false, layoutsConfigPath, layoutsConfigPathTemplates });
    const data = await load();
    expect(themesOf(data)).toEqual({ mine: "#mine" });
    expect(data.layoutsIssues).toBeUndefined();
  });

  it("reads a template a layout names by its web address", async () => {
    serve({ "gitpagelayouts/config.json": { layouts: [{ id: "mine", file: "https://github.com/x/y/blob/main/mine.json" }] } });
    const repository = fetch as unknown as ReturnType<typeof vi.fn>;
    const answer = repository.getMockImplementation() as (url: string) => Promise<unknown>;
    repository.mockImplementation(async (url: string) => (String(url).includes("/x/y/") ? { ok: true, status: 200, text: async () => JSON.stringify(template("#web")) } : answer(url)));
    expect(themesOf(await load())).toEqual({ mine: "#web" });
  });

  it("keeps the issue when the official ones cannot be reached either", async () => {
    stubRepoFetch({ "o/r/gitpagedocs/config.json": { site: SITE }, "o/r/gitpagelayouts/config.json": "{ broken" });
    const data = await load();
    expect(Object.keys(data.themes)).toEqual([FALLBACK_ID]);
    expect(data.layoutsIssues).toEqual([{ kind: "invalid", file: "gitpagelayouts/config.json" }]);
  });

  it("asks one host when the repository has no layouts", async () => {
    const fetchSpy = serve({});
    await load();
    expect(requestedUrls(fetchSpy).filter((url) => url.includes("/o/r") && url.includes("gitpagelayouts/"))).toHaveLength(2);
  });
});

/** Documentation in `docsDir`, with a page written as the generator writes it: from the standard folder. */
const documentation = (docsDir: string): Files => ({
  [`${docsDir}/config.json`]: { site: SITE, versionControl: { versions: [{ id: "1.0", path: "gitpagedocs/versions/1.0/config.json" }] } },
  [`${docsDir}/versions/1.0/config.json`]: { routesMd: [{ id: 1, path: { en: "gitpagedocs/versions/1.0/en/start.md" } }] },
  [`${docsDir}/versions/1.0/en/start.md`]: `# Start in ${docsDir}`,
});
const ownLayouts = (layoutsDir: string): Files => ({ [`${layoutsDir}/config.json`]: layouts("mine"), [`${layoutsDir}/templates/mine.json`]: template(`#${layoutsDir}`) });

describe.each(LOADERS)("folders a repository can combine in the %s", (_name, load) => {
  it.each<[docsDir: string, layoutsDir: string | null, projectFile: Files | null]>([
    ["gitpagedocs", null, null],
    ["gitpagedocs", "gitpagelayouts", null],
    ["gitpagedocs", "layouts", { gitpagelayouts: "layouts" }],
    ["gitpagedocs/docs", null, { gitpagedocs: "gitpagedocs/docs" }],
    ["gitpagedocs/docs", "gitpagedocs/layouts", { gitpagedocs: "gitpagedocs/docs", gitpagelayouts: "gitpagedocs/layouts" }],
    ["docs", null, { gitpagedocs: "docs" }],
    ["docs", "gitpagelayouts", { gitpagedocs: "docs" }],
    ["docs", "layouts", { gitpagedocs: "docs", gitpagelayouts: "layouts" }],
    ["site/my-docs", "site/themes", { gitpagedocs: "site/my-docs", gitpagelayouts: "site/themes" }],
  ])("shows the documentation of %s/ with the layouts of %s", async (docsDir, layoutsDir, projectFile) => {
    const files = { ...documentation(docsDir), ...(layoutsDir ? ownLayouts(layoutsDir) : {}), ...(projectFile ? { "gitpagedocsconfig.json": projectFile } : {}) };
    stubRepoFetch({ ...OFFICIAL, ...Object.fromEntries(Object.entries(files).map(([path, content]) => [`o/r/${path}`, content])) });

    const data = await load();

    expect(data.pages[0].md?.markdownByLanguage.en).toContain(`Start in ${docsDir}`);
    expect(themesOf(data)).toEqual(layoutsDir ? { mine: `#${layoutsDir}` } : { official: "#official" });
    expect(data.layoutsIssues).toBeUndefined();
  });

  it("reads pages the author named by their real path in a folder with another name", async () => {
    stubRepoFetch({ ...OFFICIAL, "o/r/gitpagedocsconfig.json": { gitpagedocs: "docs" }, "o/r/docs/config.json": { site: SITE, routesMd: [{ id: 1, path: { en: "docs/en/start.md" } }] }, "o/r/docs/en/start.md": "# Real path" });
    expect((await load()).pages[0].md?.markdownByLanguage.en).toContain("Real path");
  });
});

describe.each(LOADERS)("a docs folder inside the standard one in the %s", (_name, load) => {
  it("reads every path as it is when the author wrote where the files really are", async () => {
    const docs = "gitpagedocs/docs";
    stubRepoFetch({
      ...OFFICIAL,
      "o/r/gitpagedocsconfig.json": { gitpagedocs: docs },
      [`o/r/${docs}/config.json`]: { site: SITE, versionControl: { versions: [{ id: "1.0", path: `${docs}/1.0/config.json` }] } },
      [`o/r/${docs}/1.0/config.json`]: {
        routesMd: [{ id: 1, path: { en: `${docs}/1.0/start.md` } }],
        routesPdf: [{ id: 2, pdf: { pathPdf: { en: `${docs}/1.0/guide.pdf` } } }],
      },
      [`o/r/${docs}/1.0/start.md`]: "# Real path",
    });
    const data = await load();
    expect(data.pages[0].md?.markdownByLanguage.en).toContain("Real path");
    expect(data.pages[1].pdf?.pathPdfByLanguage.en).toBe(`https://raw.githubusercontent.com/o/r/HEAD/${docs}/1.0/guide.pdf`);
  });
});

describe("layouts of the project being built", () => {
  it("shows its own gitpagelayouts/ before the official ones, without fetching them", async () => {
    workspace.write("gitpagelayouts/config.json", layouts("mine"));
    workspace.write("gitpagelayouts/templates/mine.json", template("#mine"));
    const fetchSpy = serve({});
    expect(themesOf(await loadDocsData(undefined))).toEqual({ mine: "#mine" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("shows the official ones and says why when its own are broken", async () => {
    workspace.write("gitpagelayouts/config.json", layouts("mine"));
    serve({});
    const data = await loadDocsData(undefined);
    expect(themesOf(data)).toEqual({ official: "#official" });
    expect(data.layoutsIssues).toEqual([{ kind: "missing", file: "gitpagelayouts/templates/mine.json" }]);
  });
});
