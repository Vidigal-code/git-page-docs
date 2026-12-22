import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadDocsData } from "@/entities/docs/api/load-docs-data";
import { loadRemoteDocsData } from "@/entities/docs/api/load-remote-docs-data-client";
import { createTempWorkspace, minimalConfig, stubRepoFetch, type TempWorkspace } from "./test-helpers";

describe("where a loaded documentation keeps its JSON contexts", () => {
  let workspace: TempWorkspace;

  beforeEach(() => {
    vi.stubEnv("GITHUB_ACTIONS", "");
    vi.stubEnv("GITPAGEDOCS_REPOSITORY_SEARCH", "");
    vi.stubEnv("GITHUB_REPOSITORY", "");
    workspace = createTempWorkspace();
  });

  afterEach(() => {
    workspace.cleanup();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("is a folder of the site for each language of the version it shows, for the documentation of this site", async () => {
    workspace.write("gitpagedocs/config.json", {
      site: { name: "Local", defaultLanguage: "en", rendering: "", defaultTheme: "alpha", hideThemeSelector: false },
      versionControl: { versions: [{ id: "v1", path: "docs/v1/config.json" }] },
    });
    workspace.write("docs/v1/config.json", { routesMd: [{ id: 2, path: { en: "docs/v1/en/b.md", pt: "docs/v1/pt/b.md" } }] });
    workspace.write("docs/v1/en/b.md", "# B en");
    workspace.write("docs/v1/pt/b.md", "# B pt");
    stubRepoFetch({});

    const data = await loadDocsData(undefined);

    expect(data.jsonContextFolders).toEqual({ en: "/docs/v1/en/jsoncontext/", pt: "/docs/v1/pt/jsoncontext/" });
  });

  it("is the repository itself for a documentation that is visited", async () => {
    stubRepoFetch({
      "o/r/gitpagedocs/config.json": minimalConfig({ versionControl: { versions: [{ id: "v1", path: "docs/v1/config.json" }] } }),
      "o/r/docs/v1/config.json": { routesMd: [{ id: 1, path: { en: "docs/en/start.md" } }] },
      "o/r/docs/en/start.md": "# Start",
    });

    const data = await loadRemoteDocsData("o", "r");

    expect(data?.jsonContextFolders?.en).toMatch(/^https:\/\/raw\.githubusercontent\.com\/o\/r\/[^/]+\/docs\/v1\/en\/jsoncontext\/$/);
  });

  it("is nowhere for a documentation without versions", async () => {
    stubRepoFetch({ "o/r/gitpagedocs/config.json": minimalConfig({ routesMd: [{ id: 1, path: { en: "docs/en/start.md" } }] }), "o/r/docs/en/start.md": "# Start" });

    expect((await loadRemoteDocsData("o", "r"))?.jsonContextFolders).toEqual({});
  });
});
