import { afterEach, describe, expect, it, vi } from "vitest";
import { findRepositoryDocs, loadRemoteDocsData } from "@/entities/docs/api/load-remote-docs-data-client";
import { loadDocsData } from "@/entities/docs/api/load-docs-data";
import { createTempWorkspace, minimalConfig, requestedUrls, stubFetch, stubRepoFetch } from "./test-helpers";

const PROJECT_FILE = { gitpagedocs: "docs", gitpagelayouts: "layouts" };
const OFFICIAL_INDEX = "https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagelayouts/config.json";
const SITE = {
  name: "Custom", defaultLanguage: "en", rendering: "", defaultTheme: "mine", hideThemeSelector: false,
  languages: { en: { enabled: true, path: "gitpagedocs/langs/en.json" } },
  layoutsConfigPathOfficial: true, layoutsConfigPathOfficialUrl: OFFICIAL_INDEX,
};
const layouts = (id: string) => ({ layouts: [{ id, name: id, author: "t", file: `templates/${id}.json`, preview: "", supportsLightAndDarkModes: false, mode: "dark" }] });
const template = (background: string) => ({ id: "mine", name: "mine", author: "t", version: "1", mode: "dark", supportsLightAndDarkModes: false, colors: { background }, typography: { fontFamily: "x", fontSize: { base: "1rem" } }, components: {}, animations: {} });

/** What the generator writes for `docs/`: the paths keep naming the standard folder. */
const CUSTOM_REPOSITORY = {
  "o/r/docs/config.json": { site: SITE, versionControl: { versions: [{ id: "1.0", path: "gitpagedocs/docs/versions/1.0/config.json" }] } },
  "o/r/docs/langs/en.json": { langmenu: { menuOpen: "Custom menu" } },
  "o/r/docs/docs/versions/1.0/config.json": {
    routesMd: [{ id: 1, path: { en: "gitpagedocs/docs/versions/1.0/en/start.md" } }],
    routesPdf: [{ id: 2, pdf: { pathPdf: { en: "gitpagedocs/docs/versions/1.0/en/guide.pdf" } } }],
  },
  "o/r/docs/docs/versions/1.0/en/start.md": "# Custom start",
  "o/r/layouts/config.json": layouts("mine"),
  "o/r/layouts/templates/mine.json": template("#mine"),
  "Vidigal-code/git-page-docs/gitpagelayouts/config.json": layouts("official"),
  "Vidigal-code/git-page-docs/gitpagelayouts/templates/official.json": template("#official"),
};
const withProjectFile = (name: string, content: unknown) => ({ ...CUSTOM_REPOSITORY, [`o/r/${name}`]: content });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("findRepositoryDocs", () => {
  it("finds the documentation in the folder the project file names", async () => {
    stubRepoFetch(withProjectFile("gitpagedocsconfig.json", PROJECT_FILE));
    expect(await findRepositoryDocs("o", "r")).toEqual({ installed: true });
  });

  it("does not find a renamed folder nothing points to", async () => {
    stubRepoFetch(CUSTOM_REPOSITORY);
    expect(await findRepositoryDocs("o", "r")).toEqual({ installed: false });
  });

  it("does not show the standard folder when the project file points to an empty one", async () => {
    stubRepoFetch({ "o/r/gitpagedocs/config.json": { site: SITE }, "o/r/gitpagedocsconfig.json": { gitpagedocs: "nowhere" } });
    expect(await findRepositoryDocs("o", "r")).toEqual({ installed: false, issue: "gitpagedocsconfig.json: nowhere/config.json was not found or is not a valid configuration" });
  });

  it("says why a project file cannot be used", async () => {
    stubRepoFetch(withProjectFile("gitpagedocsconfig.json", '{ "gitpagedocs" docs }'));
    const found = await findRepositoryDocs("o", "r");
    expect(found).toEqual({ installed: false, issue: expect.stringMatching(/^gitpagedocsconfig\.json: ./) });
  });

  it("asks one host for each project file that does not exist", async () => {
    const fetchSpy = stubRepoFetch({ "o/r/gitpagedocs/config.json": { site: SITE } });
    expect(await findRepositoryDocs("o", "r")).toEqual({ installed: true });
    expect(requestedUrls(fetchSpy).filter((url) => url.includes("gitpagedocsconfig"))).toHaveLength(4);
  });

  it("finds the documentation through the mirror when the first host refuses to answer", async () => {
    stubFetch([["cdn.jsdelivr.net/gh/o/r@HEAD/gitpagedocs/config.json", { site: SITE }]]).mockImplementation(async (url: string) => (
      url.includes("cdn.jsdelivr.net") && url.endsWith("/gitpagedocs/config.json")
        ? { ok: true, status: 200, text: async () => JSON.stringify({ site: SITE }) }
        : { ok: false, status: url.includes("jsdelivr") ? 404 : 429, text: async () => "" }
    ));
    expect(await findRepositoryDocs("o", "r")).toEqual({ installed: true });
  });

  it("reads the project file from the mirror when the first host refuses to answer", async () => {
    const hosts = stubFetch([["cdn.jsdelivr.net/gh/o/r@HEAD/gitpagedocsconfig.json", PROJECT_FILE], ["/o/r/HEAD/docs/config.json", { site: SITE }]]);
    const answer = hosts.getMockImplementation() as (url: string) => Promise<unknown>;
    hosts.mockImplementation(async (url: string) => (url.includes("raw.githubusercontent") && url.includes("gitpagedocsconfig") ? { ok: false, status: 429, text: async () => "" } : answer(url)));
    expect(await findRepositoryDocs("o", "r")).toEqual({ installed: true });
  });
});

describe("documentation of a repository with its own folders", () => {
  it.each([
    ["gitpagedocsconfig.json", PROJECT_FILE],
    ["gitpagedocsconfig.xml", "<gitpagedocsconfig><gitpagedocs>docs</gitpagedocs><gitpagelayouts>layouts</gitpagelayouts></gitpagedocsconfig>"],
    ["gitpagedocsconfig.js", 'export default { gitpagedocs: "docs", gitpagelayouts: "layouts" };'],
    ["gitpagedocsconfig.ts", 'export default { gitpagedocs: "docs", gitpagelayouts: "layouts" };'],
  ])("is loaded in the browser through %s", async (name, content) => {
    stubRepoFetch(withProjectFile(name, content));
    const data = (await loadRemoteDocsData("o", "r"))!;
    expect(data.config.site.name).toBe("Custom");
    expect(data.config.site.langmenu.en.menuOpen).toBe("Custom menu");
    expect(data.activeVersionId).toBe("1.0");
    expect(data.pages[0].md?.markdownByLanguage.en).toContain("Custom start");
    expect(data.pages[1].pdf?.pathPdfByLanguage.en).toBe("https://raw.githubusercontent.com/o/r/HEAD/docs/docs/versions/1.0/en/guide.pdf");
    expect(data.pathToPageMap["gitpagedocs/docs/versions/1.0/en/start.md"]).toBeDefined();
    expect(data.themes.mine.colors.background).toBe("#mine");
  });

  it("keeps the official layouts when the project file names only the docs folder", async () => {
    stubRepoFetch(withProjectFile("gitpagedocsconfig.json", { gitpagedocs: "docs" }));
    const data = (await loadRemoteDocsData("o", "r"))!;
    expect(Object.keys(data.themes)).toEqual(["official"]);
  });

  it("keeps the official layouts when the named layouts folder has no index", async () => {
    stubRepoFetch(withProjectFile("gitpagedocsconfig.json", { gitpagedocs: "docs", gitpagelayouts: "empty" }));
    const data = (await loadRemoteDocsData("o", "r"))!;
    expect(Object.keys(data.themes)).toEqual(["official"]);
  });

  it("is not loaded when the project file cannot be used, on the server or in the browser", async () => {
    vi.stubEnv("GITPAGEDOCS_REPOSITORY_SEARCH", "true");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const workspace = createTempWorkspace();
    workspace.write("gitpagedocs/config.json", minimalConfig({}, { name: "Local", projectLink: "https://github.com/me/mine" }));
    stubRepoFetch(withProjectFile("gitpagedocsconfig.json", { gitpagedocs: "../elsewhere" }));
    try {
      expect(await loadRemoteDocsData("o", "r")).toBeNull();
      expect((await loadDocsData(["o", "r"])).activeRepository.hasGitPageDocs).toBe(false);
      expect(warn).toHaveBeenCalledWith(expect.stringMatching(/o\/r.*gitpagedocsconfig\.json.*folder inside the repository/));
    } finally {
      workspace.cleanup();
      warn.mockRestore();
    }
  });

  it("is loaded on the server as well", async () => {
    vi.stubEnv("GITPAGEDOCS_REPOSITORY_SEARCH", "true");
    vi.stubEnv("GITHUB_ACTIONS", "true");
    vi.stubEnv("NODE_ENV", "production");
    const workspace = createTempWorkspace();
    workspace.write("gitpagedocs/config.json", minimalConfig({}, { name: "Local", projectLink: "https://github.com/me/mine" }));
    const fetchSpy = stubRepoFetch(withProjectFile("gitpagedocsconfig.json", PROJECT_FILE));
    try {
      const data = await loadDocsData(["o", "r"]);
      expect(data.activeRepository).toMatchObject({ source: "remote", hasGitPageDocs: true });
      expect(data.config.site.langmenu.en.menuOpen).toBe("Custom menu");
      expect(data.pages[0].md?.markdownByLanguage.en).toContain("Custom start");
      expect(data.pages[1].pdf?.pathPdfByLanguage.en).toBe("https://raw.githubusercontent.com/o/r/HEAD/docs/docs/versions/1.0/en/guide.pdf");
      expect(data.themes.mine.colors.background).toBe("#mine");
      expect(fetchSpy.mock.calls.some(([, init]) => (init as RequestInit | undefined)?.cache === "no-store")).toBe(false);
    } finally {
      workspace.cleanup();
    }
  });
});
