import { describe, it, expect } from "vitest";
import { DEFAULT_LAYOUTS_DIR, normalizeLayoutsDir } from "../../contracts/layouts-paths.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as sanitize from "../../domain/services/sanitize-segment.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as langsPaths from "../../contracts/langs-paths.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as contracts from "../../contracts/index.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as docVersions from "../../contracts/doc-versions.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as versionConstants from "../../data/version-constants.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as languages from "../../contracts/languages.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as pathMappings from "../../data/path-mappings.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as routeMetas from "../../data/route-metas.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import * as urls from "../../data/urls.mjs";

type LangMap = Record<"pt" | "en" | "es", string>;

const { sanitizeSegment } = sanitize as { sanitizeSegment(value: unknown): string };
const { languageArtifactPaths } = langsPaths as {
  languageArtifactPaths(outputDir: string): { config: string; dir: string; bundle: (language: string) => string };
};
const { DOC_VERSIONS, PACKAGE_VERSION } = docVersions as { DOC_VERSIONS: string[]; PACKAGE_VERSION: string };
const { SUPPORTED_LANGUAGES } = languages as { SUPPORTED_LANGUAGES: readonly string[] };
const { ROUTE_PATHS, VIDEO_IDS, AUDIO_IDS, PAGE2_AUDIO } = pathMappings as {
  ROUTE_PATHS: Record<number, LangMap>;
  VIDEO_IDS: string[];
  AUDIO_IDS: string[];
  PAGE2_AUDIO: { enabled: boolean; tracks: Array<{ url: string; type: string; title: LangMap }> };
};
const metas = routeMetas as Record<string, { titles?: LangMap; descriptions?: LangMap; title?: LangMap; description?: LangMap; id?: number }> & {
  DEFAULT_HIERARCHY: Record<string, number>;
};
const { REFERENCE_ROUTE_METAS } = routeMetas as {
  REFERENCE_ROUTE_METAS: Record<number, { titles: LangMap; descriptions: LangMap }>;
};
const { OFFICIAL_LAYOUTS_CONFIG_URL, OFFICIAL_LAYOUTS_TEMPLATES_URL } = urls as Record<string, string>;

describe("sanitizeSegment", () => {
  it.each([
    ["acme", "acme"],
    [" acme ", "acme"],
    ["my-repo_v1.2", "my-repo_v1.2"],
    ["bad owner", ""],
    ["../evil", ""],
    ["a/b", ""],
    ["", ""],
    [undefined, ""],
    [null, ""],
  ])("sanitizes %j to %j", (input, expected) => {
    expect(sanitizeSegment(input)).toBe(expected);
  });
});

describe("languageArtifactPaths", () => {
  it("derives every language artifact path from the output dir", () => {
    const paths = languageArtifactPaths("gitpagedocs");
    expect(paths.config).toBe("gitpagedocs/config.json");
    expect(paths.dir).toBe("gitpagedocs/langs");
    expect(paths.bundle("pt")).toBe("gitpagedocs/langs/pt.json");
    expect(languageArtifactPaths("out").bundle("en")).toBe("out/langs/en.json");
  });
});

describe("contracts index", () => {
  it("re-exports the doc versions and the layouts path helpers", () => {
    expect(contracts.DOC_VERSIONS).toBe(DOC_VERSIONS);
    expect(contracts.DEFAULT_LAYOUTS_DIR).toBe(DEFAULT_LAYOUTS_DIR);
    expect(contracts.normalizeLayoutsDir).toBe(normalizeLayoutsDir);
    expect(contracts.LAYOUTS_CONFIG_FILENAME).toBe("config.json");
    expect(contracts.LAYOUTS_TEMPLATES_DIRNAME).toBe("templates");
    expect(contracts.layoutsArtifactPaths("themes").config).toBe("themes/config.json");
  });

  it("publishes the current docs while retaining every version from 0.0.9 onward", () => {
    expect(PACKAGE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(DOC_VERSIONS).toEqual([PACKAGE_VERSION, "0.0.57", "0.0.56", "0.0.55", "0.0.54", "0.0.53", "0.0.52", "0.0.51", "0.0.50", "0.0.49", "0.0.48", "0.0.47", "0.0.46", "0.0.45", "0.0.44", "0.0.43", "0.0.42", "0.0.41", "0.0.40", "0.0.39", "0.0.38", "0.0.37", "0.0.36", "0.0.35", "0.0.34", "0.0.33", "0.0.32", "0.0.31", "0.0.30", "0.0.29", "0.0.28", "0.0.27", "0.0.26", "0.0.25", "0.0.24", "0.0.23", "0.0.22", "0.0.21", "0.0.20", "0.0.19", "0.0.18", "0.0.17", "0.0.16", "0.0.15", "0.0.14", "0.0.13", "0.0.12", "0.0.11", "0.0.10", "0.0.9"]);
    expect(versionConstants.DOC_VERSIONS).toBe(DOC_VERSIONS);
  });

  it("freezes the supported language list in menu order", () => {
    expect(SUPPORTED_LANGUAGES).toEqual(["en", "pt", "es"]);
    expect(Object.isFrozen(SUPPORTED_LANGUAGES)).toBe(true);
  });
});

describe("route data", () => {
  it("maps every markdown route to a file per language", () => {
    expect(Object.keys(ROUTE_PATHS).map(Number)).toEqual([1, 2, 3, 4, 5, 6, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35, 36, 37, 38, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49]);
    for (const paths of Object.values(ROUTE_PATHS)) {
      for (const language of ["pt", "en", "es"] as const) {
        expect(paths[language]).toMatch(/\.md$/);
      }
    }
    expect(VIDEO_IDS).toHaveLength(4);
    expect(AUDIO_IDS).toHaveLength(1);
    expect(PAGE2_AUDIO.enabled).toBe(true);
    expect(PAGE2_AUDIO.tracks[0].url).toContain(AUDIO_IDS[0]);
  });

  it("describes every route in the three languages", () => {
    const markdownMetas = [1, 2, 3, 4, 5, 6]
      .map((id) => metas[`ROUTE_META_ID${id}`])
      .concat(Object.values(REFERENCE_ROUTE_METAS));
    for (const meta of markdownMetas) {
      expect(Object.keys(meta.titles ?? {}).sort()).toEqual(["en", "es", "pt"]);
      expect(Object.keys(meta.descriptions ?? {}).sort()).toEqual(["en", "es", "pt"]);
    }
    for (const id of [1, 2, 3, 4]) {
      const meta = metas[`VIDEO_META_ID${id}`];
      expect(Object.keys(meta.title ?? {}).sort()).toEqual(["en", "es", "pt"]);
      expect(Object.keys(meta.description ?? {}).sort()).toEqual(["en", "es", "pt"]);
    }
    expect(metas.SOURCE_VIEWER_META.id).toBe(7);
    expect(metas.AUDIO_META_ID12.id).toBe(12);
    expect(metas.DEFAULT_HIERARCHY).toEqual({ home: 0, md: 1, sourceViewer: 2, html: 3, video: 4, audio: 5, pdf: 6, mmd: 7, code: 8, downloads: 9, links: 10 });
  });

  it("points the official layout URLs at the standalone layouts home", () => {
    expect(OFFICIAL_LAYOUTS_CONFIG_URL).toBe("https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagelayouts/config.json");
    expect(OFFICIAL_LAYOUTS_TEMPLATES_URL).toBe("https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagelayouts/templates");
  });
});
