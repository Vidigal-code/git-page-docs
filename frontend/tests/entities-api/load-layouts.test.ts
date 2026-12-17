import { afterEach, describe, expect, it, vi } from "vitest";
import { loadLayoutsAndThemes } from "@/entities/docs/api/layouts/load-layouts";
import { OFFICIAL_LAYOUTS_CONFIG_URLS } from "@/shared/config/remote-urls";
import { createTempWorkspace, requestedUrls, stubFetch, type TempWorkspace } from "./test-helpers";

const FALLBACK_ID = "gitpagedocs-fallback-dark";

const layoutItem = (id: string) => ({
  id,
  name: id,
  author: "t",
  file: `templates/${id}.json`,
  preview: "",
  supportsLightAndDarkModes: false,
  mode: "dark" as const,
});

const template = (id: string, background: string) => ({
  id,
  name: id,
  author: "t",
  version: "1",
  mode: "dark",
  supportsLightAndDarkModes: false,
  colors: { background },
  typography: { fontFamily: "x", fontSize: { base: "1rem" } },
  components: {},
  animations: {},
});

const INDEX = { layouts: [layoutItem("alpha"), layoutItem("beta")] };

describe("loadLayoutsAndThemes", () => {
  let workspace: TempWorkspace | undefined;

  afterEach(() => {
    workspace?.cleanup();
    workspace = undefined;
    vi.unstubAllGlobals();
  });

  describe("project in the workspace", () => {
    it.each(["config.json", "layoutsConfig.json"])("reads %s and its templates without fetching", async (filename) => {
      workspace = createTempWorkspace();
      workspace.write("gitpagelayouts/layoutsConfig.json", INDEX);
      workspace.write(`gitpagelayouts/${filename}`, { layouts: [layoutItem("alpha")] });
      workspace.write("gitpagelayouts/templates/alpha.json", template("alpha", "#canonical"));
      const fetchSpy = stubFetch([]);

      const { layoutsConfig, themes } = await loadLayoutsAndThemes({ folders: {}, settings: {} });

      expect(layoutsConfig.layouts.map((l) => l.id)).toEqual(["alpha"]);
      expect(themes.alpha.colors.background).toBe("#canonical");
      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("ships the built-in fallback when neither its layouts nor the official ones can be read", async () => {
      workspace = createTempWorkspace();
      workspace.write("gitpagelayouts/config.json", { layouts: [] });
      stubFetch([]);

      const { layoutsConfig, themes } = await loadLayoutsAndThemes({ folders: {}, settings: {} });

      expect(layoutsConfig.layouts.map((l) => l.id)).toEqual([FALLBACK_ID]);
      expect(themes[FALLBACK_ID]).toBeDefined();
    });
  });

  describe("official layouts", () => {
    it("tries the configured official url first and the templates override only for it", async () => {
      workspace = createTempWorkspace();
      const fetchSpy = stubFetch([
        ["custom.example/layouts/index.json", INDEX],
        ["custom.example/tpl/templates/alpha.json", template("alpha", "#override")],
        ["custom.example/tpl/templates/beta.json", template("beta", "#override")],
      ]);

      const { themes } = await loadLayoutsAndThemes({
        folders: {},
        settings: {
          layoutsConfigPathOfficial: true,
          layoutsConfigPathOfficialUrl: "https://custom.example/layouts/index.json",
          layoutsConfigPathTemplatesOfficial: "https://custom.example/tpl",
        },
      });

      expect(themes.alpha.colors.background).toBe("#override");
      expect(themes.beta.colors.background).toBe("#override");
      expect(requestedUrls(fetchSpy)[0]).toBe("https://custom.example/layouts/index.json");
    });

    it("recovers through the official address, derives templates from it and leaves out the ones it cannot read", async () => {
      workspace = createTempWorkspace();
      const fetchSpy = stubFetch([
        ["Vidigal-code/git-page-docs/main/gitpagelayouts/config.json", INDEX],
        ["Vidigal-code/git-page-docs/main/gitpagelayouts/templates/alpha.json", template("alpha", "#official")],
      ]);

      const { layoutsConfig, themes } = await loadLayoutsAndThemes({
        folders: {},
        settings: {
          layoutsConfigPathOfficial: true,
          layoutsConfigPathOfficialUrl: "https://github.com/x/y/blob/main/retired/config.json",
          layoutsConfigPathTemplatesOfficial: "https://github.com/x/y/blob/main/retired/templates",
        },
      });

      expect(layoutsConfig).toEqual(INDEX);
      expect(Object.keys(themes)).toEqual(["alpha"]);
      const urls = requestedUrls(fetchSpy);
      expect(urls[0]).toBe("https://raw.githubusercontent.com/x/y/main/retired/config.json");
      expect(urls[1]).toBe("https://raw.githubusercontent.com/Vidigal-code/git-page-docs/main/gitpagelayouts/config.json");
      // The stale templates override must not be used for the fallback source.
      expect(urls.some((url) => url.includes("retired/templates"))).toBe(false);
    });

    it("uses layoutsConfigPath as the official url when no official url is configured", async () => {
      workspace = createTempWorkspace();
      const fetchSpy = stubFetch([]);

      await loadLayoutsAndThemes({ folders: {}, settings: { layoutsConfigPathOfficial: true, layoutsConfigPath: "https://mine.example/config.json" } });

      expect(requestedUrls(fetchSpy)[0]).toBe("https://mine.example/config.json");
    });

    it("asks for each official address once before giving up", async () => {
      workspace = createTempWorkspace();
      const fetchSpy = stubFetch([]);

      const { layoutsConfig } = await loadLayoutsAndThemes({ folders: {}, settings: { layoutsConfigPathOfficial: true, layoutsConfigPathOfficialUrl: OFFICIAL_LAYOUTS_CONFIG_URLS[0] } });

      expect(layoutsConfig.layouts[0].id).toBe(FALLBACK_ID);
      expect(requestedUrls(fetchSpy)).toHaveLength(OFFICIAL_LAYOUTS_CONFIG_URLS.length);
    });
  });

  describe("configured addresses", () => {
    const repository = { owner: "o", repo: "r" };

    it("reads the configured layouts url and its templates next to it", async () => {
      const fetchSpy = stubFetch([
        ["cfg.example/layouts/config.json", { layouts: [layoutItem("alpha")] }],
        ["cfg.example/layouts/templates/alpha.json", template("alpha", "#cfg")],
      ]);

      const { themes, layoutsIssues } = await loadLayoutsAndThemes({ folders: {}, repository, settings: { layoutsConfigPath: "https://cfg.example/layouts/config.json" } });

      expect(themes.alpha.colors.background).toBe("#cfg");
      expect(layoutsIssues).toBeUndefined();
      expect(requestedUrls(fetchSpy)).toEqual([
        "https://cfg.example/layouts/config.json",
        "https://cfg.example/layouts/templates/alpha.json",
      ]);
    });

    it("honours the templates override for a configured layouts url, converting github.com urls to raw", async () => {
      const fetchSpy = stubFetch([
        ["cfg.example/config.json", { layouts: [layoutItem("alpha")] }],
        ["raw.githubusercontent.com/o/r/main/tpl/templates/alpha.json", template("alpha", "#tpl")],
      ]);

      const { themes } = await loadLayoutsAndThemes({
        folders: {},
        repository,
        settings: { layoutsConfigPath: "https://cfg.example/config.json", layoutsConfigPathTemplates: "https://github.com/o/r/blob/main/tpl" },
      });

      expect(themes.alpha.colors.background).toBe("#tpl");
      expect(requestedUrls(fetchSpy)[1]).toBe("https://raw.githubusercontent.com/o/r/main/tpl/templates/alpha.json");
    });

    it("reads the standard folder of the repository when the configured url does not answer", async () => {
      const fetchSpy = stubFetch([
        ["/o/r/HEAD/gitpagelayouts/config.json", { layouts: [layoutItem("alpha")] }],
        ["/o/r/HEAD/gitpagelayouts/templates/alpha.json", template("alpha", "#repo")],
      ]);

      const { themes, layoutsIssues } = await loadLayoutsAndThemes({ folders: {}, repository, settings: { layoutsConfigPath: "https://down.example/x.json" } });

      expect(themes.alpha.colors.background).toBe("#repo");
      expect(layoutsIssues).toBeUndefined();
      expect(requestedUrls(fetchSpy)[0]).toBe("https://down.example/x.json");
    });

    it("applies the templates override to the standard folder unless official layouts are on", async () => {
      stubFetch([
        ["/o/r/HEAD/gitpagelayouts/config.json", { layouts: [layoutItem("alpha")] }],
        ["/o/r/HEAD/gitpagelayouts/templates/alpha.json", template("alpha", "#folder")],
        ["tpl.example/templates/alpha.json", template("alpha", "#tpl")],
      ]);
      const layoutsConfigPathTemplates = "https://tpl.example";

      const own = await loadLayoutsAndThemes({ folders: {}, repository, settings: { layoutsConfigPathTemplates } });
      expect(own.themes.alpha.colors.background).toBe("#tpl");

      const official = await loadLayoutsAndThemes({ folders: {}, repository, settings: { layoutsConfigPathOfficial: true, layoutsConfigPathTemplates } });
      expect(official.themes.alpha.colors.background).toBe("#folder");
    });
  });
});
