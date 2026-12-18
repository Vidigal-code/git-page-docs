import { describe, expect, it, vi } from "vitest";
import {
  buildLanguageEntries,
  findMissingLanguageNames,
  getEnabledLanguages,
  isLanguageBundlePath,
  isLanguageCode,
  loadConfigLanguageBundles,
  parseLanguageBundlePaths,
  parseLanguageToggles,
  type JsonReader,
  type TextReader,
} from "../src/i18n/language-bundles";

const enBundle = { langmenu: { en: "English", Portuguese: "Portuguese", menuOpen: "Menu" } };
const ptModule = 'export default { langmenu: { en: "Inglês", Portuguese: "Português", menuOpen: "Menu" } };\n';

const jsonReader = (files: Record<string, unknown>): JsonReader => vi.fn(async (path: string) => files[path] ?? null);
const textReader = (files: Record<string, string>): TextReader => vi.fn(async (path: string) => files[path] ?? null);

describe("site.languages entries", () => {
  it("reads a flag, or an object with enabled and path, per language", () => {
    const languages = {
      en: { enabled: true, path: "gitpagedocs/langs/en.json" },
      Portuguese: { enabled: false, path: "gitpagedocs/traducao/pt.ts" },
      es: true,
      in: { path: "i18n/in.js" },
      fr: false,
    };
    expect(parseLanguageToggles(languages)).toEqual({ en: true, Portuguese: false, es: true, in: true, fr: false });
    expect(getEnabledLanguages(parseLanguageToggles(languages))).toEqual(["en", "es", "in"]);
    expect(parseLanguageBundlePaths(languages)).toEqual({
      en: "gitpagedocs/langs/en.json",
      Portuguese: "gitpagedocs/traducao/pt.ts",
      in: "i18n/in.js",
    });
  });

  it("drops entries that are neither a flag nor a settings object", () => {
    expect(parseLanguageToggles({ en: "yes", pt: 1, es: null, de: { enabled: "true" }, it: [] })).toBeNull();
    expect(parseLanguageBundlePaths({ en: true, pt: { path: 3 }, es: { path: "" } })).toEqual({});
    expect(parseLanguageBundlePaths(undefined)).toEqual({});
  });

  it("names a language with any word, never with a path", () => {
    for (const code of ["en", "in", "pt-BR", "Portuguese", "Ingles", "zh_Hant"]) expect(isLanguageCode(code)).toBe(true);
    for (const code of ["", "x", "../etc", "a/b", "a.b", "-en", "en-", " en", "__proto__", "constructor", "x".repeat(33)]) {
      expect(isLanguageCode(code)).toBe(false);
    }
  });

  it("accepts only repository-relative data files as a bundle path", () => {
    for (const path of ["gitpagedocs/langs/en.json", "i18n/pt.ts", "a/b/c/es.js", "es.mjs"]) expect(isLanguageBundlePath(path)).toBe(true);
    for (const path of [
      "../secrets/en.json", "docs/../../en.json", "/etc/en.json", "C:/en.json", "https://example.com/en.json",
      "//host/en.json", "docs\\en.json", "en.yaml", "en", "", 7,
    ]) {
      expect(isLanguageBundlePath(path)).toBe(false);
    }
    expect(parseLanguageBundlePaths({ en: { path: "../en.json" }, pt: { path: "pt.yaml" } })).toEqual({});
  });

  it("builds the generated entries with the path of every bundle", () => {
    expect(buildLanguageEntries(["en", "pt"], "docs/langs")).toEqual({
      en: { enabled: true, path: "docs/langs/en.json" },
      pt: { enabled: true, path: "docs/langs/pt.json" },
    });
    expect(buildLanguageEntries(["es"])).toEqual({ es: { enabled: true, path: "gitpagedocs/langs/es.json" } });
  });
});

describe("loadConfigLanguageBundles with configured paths", () => {
  const config = {
    site: {
      languages: {
        en: { enabled: true, path: "content/i18n/english.json" },
        Portuguese: { enabled: true, path: "content/traducao/pt.ts" },
        es: { enabled: false, path: "content/i18n/es.json" },
        fr: true,
      },
    },
  };

  it("reads each enabled language from its path, in JSON or as a script module", async () => {
    const readJson = jsonReader({ "content/i18n/english.json": enBundle, "gitpagedocs/langs/fr.json": { langmenu: { fr: "Français" } } });
    const readText = textReader({ "content/traducao/pt.ts": ptModule });

    const bundles = await loadConfigLanguageBundles(config, readJson, { readText });

    expect(Object.keys(bundles ?? {})).toEqual(["en", "Portuguese", "fr"]);
    expect(bundles?.Portuguese.langmenu).toEqual({ en: "Inglês", Portuguese: "Português", menuOpen: "Menu" });
    expect(readJson).not.toHaveBeenCalledWith("content/i18n/es.json");
    expect(readText).toHaveBeenCalledWith("content/traducao/pt.ts");
  });

  it("skips a script bundle that is missing, malformed, or has no text reader", async () => {
    const readJson = jsonReader({ "content/i18n/english.json": enBundle });
    expect(Object.keys(await loadConfigLanguageBundles(config, readJson) ?? {})).toEqual(["en"]);
    expect(Object.keys(await loadConfigLanguageBundles(config, readJson, { readText: textReader({}) }) ?? {})).toEqual(["en"]);
    const broken = textReader({ "content/traducao/pt.ts": "export default function () {}" });
    expect(Object.keys(await loadConfigLanguageBundles(config, readJson, { readText: broken }) ?? {})).toEqual(["en"]);
  });

  it("joins the files a bundle names in extends, next to the bundle", async () => {
    const readJson = jsonReader({ "content/i18n/english.json": { extends: ["english/menu.txt", "english/pages.xml"], langmenu: { menuOpen: "Open" } } });
    const readText = textReader({
      "content/i18n/english/menu.txt": "langmenu.menuOpen = Menu\nlangmenu.menuClose = Close",
      "content/i18n/english/pages.xml": "<bundle><translations><navigation><next>Next</next></navigation></translations></bundle>",
    });

    const bundles = await loadConfigLanguageBundles({ site: { languages: { en: { path: "content/i18n/english.json" } } } }, readJson, { readText });

    expect(bundles).toEqual({ en: { langmenu: { menuOpen: "Open", menuClose: "Close" }, translations: { navigation: { next: "Next" } } } });
  });

  it("skips a bundle whose files cannot be used, and keeps the other languages", async () => {
    const readJson = jsonReader({ "a/en.json": { extends: "missing.json", langmenu: { menuOpen: "Open" } }, "a/pt.json": { langmenu: { menuOpen: "Abrir" } } });
    const languages = { en: { path: "a/en.json" }, pt: { path: "a/pt.json" } };

    expect(Object.keys(await loadConfigLanguageBundles({ site: { languages } }, readJson, { readText: textReader({}) }) ?? {})).toEqual(["pt"]);
    expect(Object.keys(await loadConfigLanguageBundles({ site: { languages } }, readJson) ?? {})).toEqual(["pt"]);
  });

  it("falls back to the langs folder when the configured path is not acceptable", async () => {
    const readJson = jsonReader({ "gitpagedocs/langs/en.json": enBundle });
    const bundles = await loadConfigLanguageBundles({ site: { languages: { en: { enabled: true, path: "../outside/en.json" } } } }, readJson);
    expect(bundles).toEqual({ en: enBundle });
    expect(readJson).not.toHaveBeenCalledWith("../outside/en.json");
  });
});

describe("findMissingLanguageNames", () => {
  it("lists the registered languages a bundle does not name", () => {
    const bundles = { en: { langmenu: { en: "English", pt: "Portuguese" } }, pt: { langmenu: { pt: "Português", en: " " } }, es: {} };
    expect(findMissingLanguageNames(bundles, ["en", "pt", "es"])).toEqual({ en: ["es"], pt: ["en", "es"], es: ["en", "pt", "es"] });
    expect(findMissingLanguageNames({ en: { langmenu: { en: "English" } } }, ["en"])).toEqual({});
  });
});
