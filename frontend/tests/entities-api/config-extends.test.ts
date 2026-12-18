import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadDocsData } from "@/entities/docs/api/load-docs-data";
import { loadRemoteDocsData } from "@/entities/docs/api/load-remote-docs-data-client";
import type { LoadedDocsData } from "@/entities/docs";
import { createTempWorkspace, minimalConfig, stubRepoFetch, type TempWorkspace } from "./test-helpers";

const layouts = (...ids: string[]) => ({ layouts: ids.map((id) => ({ id, name: id, author: "t", file: `templates/${id}.json`, preview: "", supportsLightAndDarkModes: false, mode: "dark" })) });
const template = (background: string) => ({ id: "x", name: "x", author: "t", version: "1", mode: "dark", supportsLightAndDarkModes: false, colors: { background }, typography: { fontFamily: "x", fontSize: { base: "1rem" } }, components: {}, animations: {} });

const OFFICIAL = {
  "Vidigal-code/git-page-docs/gitpagelayouts/config.json": layouts("official"),
  "Vidigal-code/git-page-docs/gitpagelayouts/templates/official.json": template("#official"),
};
const SITE = { name: "Whole", defaultLanguage: "en", rendering: "", defaultTheme: "mine", hideThemeSelector: false, layoutsConfigPathOfficial: true };
const VERSION_PATH = "gitpagedocs/docs/versions/1.0/config.json";
const VERSIONS = { versionControl: { versions: [{ id: "1.0", path: VERSION_PATH }] } };

type Files = Record<string, unknown>;

let workspace: TempWorkspace;

/** The documentation as the browser loads it, and as the build does. */
const LOADERS: [string, () => Promise<LoadedDocsData>][] = [
  ["browser", async () => (await loadRemoteDocsData("o", "r"))!],
  ["build", () => loadDocsData(["o", "r"])],
];

/** A repository with its files under `o/r/`, next to the official layouts. */
function serve(files: Files): void {
  stubRepoFetch({ ...OFFICIAL, ...Object.fromEntries(Object.entries(files).map(([path, content]) => [`o/r/${path}`, content])) });
}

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

describe.each(LOADERS)("a configuration kept in several files, in the %s", (_name, load) => {
  it("joins the files the site configuration names, whatever their format", async () => {
    serve({
      "gitpagedocs/config.json": { extends: ["config/site.json", "config/names.txt", "config/links.xml", "config/versions.ts"], site: { hideThemeSelector: true } },
      "gitpagedocs/config/site.json": { site: SITE },
      "gitpagedocs/config/names.txt": "# what the header shows\nsite.headerName = Split header\n",
      "gitpagedocs/config/links.xml": "<config><site><projectLink>https://example.com/project</projectLink></site></config>",
      "gitpagedocs/config/versions.ts": `export default ${JSON.stringify(VERSIONS)} as const;`,
      [VERSION_PATH]: { routesMd: [{ id: 1, path: { en: "gitpagedocs/docs/versions/1.0/en/start.md" } }] },
      "gitpagedocs/docs/versions/1.0/en/start.md": "# Start",
    });

    const data = await load();

    expect(data.configError).toBeUndefined();
    expect(data.config.site).toMatchObject({ name: "Whole", headerName: "Split header", projectLink: "https://example.com/project", hideThemeSelector: true });
    expect(data.availableVersions.map((version) => version.id)).toEqual(["1.0"]);
    expect(data.pages).toHaveLength(1);
    expect(data.config).not.toHaveProperty("extends");
  });

  it("joins the files a version configuration names, in the order it names them", async () => {
    serve({
      "gitpagedocs/config.json": { site: SITE, ...VERSIONS },
      [VERSION_PATH]: { extends: ["config/routes.json", "config/more-routes.json"] },
      "gitpagedocs/docs/versions/1.0/config/routes.json": { routesMd: [{ id: 1, path: { en: "gitpagedocs/docs/versions/1.0/en/one.md" } }] },
      "gitpagedocs/docs/versions/1.0/config/more-routes.json": { routesMd: [{ id: 2, path: { en: "gitpagedocs/docs/versions/1.0/en/two.md" } }] },
      "gitpagedocs/docs/versions/1.0/en/one.md": "# One",
      "gitpagedocs/docs/versions/1.0/en/two.md": "# Two",
    });

    const data = await load();

    expect(data.configError).toBeUndefined();
    expect(data.pages.map((page) => page.id)).toEqual([1, 2]);
  });

  it("joins the files a language bundle names", async () => {
    serve({
      "gitpagedocs/config.json": { site: { ...SITE, languages: { en: true } } },
      "gitpagedocs/langs/en.json": { extends: "en/menu.txt", langmenu: { menuClose: "Shut" } },
      "gitpagedocs/langs/en/menu.txt": "langmenu.menuOpen = Open the split menu",
    });

    const data = await load();

    expect(data.config.site.langmenu?.en).toMatchObject({ menuOpen: "Open the split menu", menuClose: "Shut" });
  });

  it("joins the files the index of the layouts names", async () => {
    serve({
      "gitpagedocs/config.json": { site: SITE },
      "gitpagelayouts/config.json": { extends: ["layouts/first.json", "layouts/second.json"] },
      "gitpagelayouts/layouts/first.json": layouts("mine"),
      "gitpagelayouts/layouts/second.json": layouts("other"),
      "gitpagelayouts/templates/mine.json": template("#mine"),
      "gitpagelayouts/templates/other.json": template("#other"),
    });

    const data = await load();

    expect(Object.keys(data.themes)).toEqual(["mine", "other"]);
    expect(data.layoutsIssues).toBeUndefined();
  });

  it("shows the official layouts, and says why, when a file of the index cannot be used", async () => {
    serve({
      "gitpagedocs/config.json": { site: SITE },
      "gitpagelayouts/config.json": { extends: "layouts/missing.json" },
    });

    const data = await load();

    expect(Object.keys(data.themes)).toEqual(["official"]);
    expect(data.layoutsIssues).toEqual([{ kind: "invalid", file: "gitpagelayouts/config.json" }]);
  });

  it("reports the file of the site configuration that is not there, instead of rendering half a site", async () => {
    serve({ "gitpagedocs/config.json": { extends: "config/site.json", site: SITE } });

    const data = await load();

    expect(data.configError).toEqual({
      kind: "unusablePart",
      file: "gitpagedocs/config.json",
      reason: '"gitpagedocs/config/site.json", named in "extends" of gitpagedocs/config.json, could not be read',
    });
  });

  it("reports the file of a version configuration that cannot be parsed", async () => {
    serve({
      "gitpagedocs/config.json": { site: SITE, ...VERSIONS },
      [VERSION_PATH]: { extends: "routes.xml" },
      "gitpagedocs/docs/versions/1.0/routes.xml": "<config><routesMd><item>1</item><other/></routesMd></config>",
    });

    const data = await load();

    expect(data.configError).toMatchObject({ kind: "unusablePart", file: VERSION_PATH, reason: expect.stringMatching(/^gitpagedocs\/docs\/versions\/1\.0\/routes\.xml: /) });
  });

  it("refuses a file outside the folder of the configuration", async () => {
    serve({ "gitpagedocs/config.json": { extends: "../secrets.json", site: SITE }, "secrets.json": { site: { name: "Leaked" } } });

    const data = await load();

    expect(data.configError).toMatchObject({ kind: "unusablePart", reason: expect.stringContaining("must be a file inside the folder") });
    expect(data.config.site.name).toBe("Whole");
  });

  it("reads the files from the folder a project renamed its documentation to", async () => {
    serve({
      "gitpagedocsconfig.json": { gitpagedocs: "docs" },
      "docs/config.json": { extends: "config/site.json" },
      "docs/config/site.json": { site: SITE },
    });

    const data = await load();

    expect(data.configError).toBeUndefined();
    expect(data.config.site.name).toBe("Whole");
  });
});

describe("the configuration of the site being built", () => {
  it("joins the files it names before anything else reads it", async () => {
    workspace.write("gitpagedocs/config.json", { extends: ["config/site.xml"], ...minimalConfig({}, { name: "Local", layoutsConfigPathOfficial: true }) });
    workspace.write("gitpagedocs/config/site.xml", "<config><site><headerName>From a part</headerName></site></config>");
    stubRepoFetch(OFFICIAL);

    const data = await loadDocsData(undefined);

    expect(data.config.site).toMatchObject({ name: "Local", headerName: "From a part" });
  });

  it("stops the build, naming the file, when one cannot be used", async () => {
    workspace.write("gitpagedocs/config.json", { extends: "config/site.json", ...minimalConfig() });
    stubRepoFetch(OFFICIAL);

    await expect(loadDocsData(undefined)).rejects.toThrow('"gitpagedocs/config/site.json", named in "extends" of gitpagedocs/config.json, could not be read');
  });

  it("joins the files of a version kept in the workspace", async () => {
    workspace.write("gitpagedocs/config.json", minimalConfig({ versionControl: { versions: [{ id: "1.0", path: VERSION_PATH }] } }, { name: "Local", layoutsConfigPathOfficial: true }));
    workspace.write(VERSION_PATH, { extends: "routes.json" });
    workspace.write("gitpagedocs/docs/versions/1.0/routes.json", { routesMd: [{ id: 7, path: { en: "gitpagedocs/docs/versions/1.0/en/local.md" } }] });
    workspace.write("gitpagedocs/docs/versions/1.0/en/local.md", "# Local");
    stubRepoFetch(OFFICIAL);

    const data = await loadDocsData(undefined);

    expect(data.configError).toBeUndefined();
    expect(data.pages.map((page) => page.id)).toEqual([7]);
  });
});
