import { describe, expect, it, vi } from "vitest";
import { loadConfigLanguageBundles, type JsonReader, type TextReader } from "../src/i18n/language-bundles";

const jsonReader = (files: Record<string, unknown>): JsonReader => vi.fn(async (path: string) => files[path] ?? null);
const textReader = (files: Record<string, string>): TextReader => vi.fn(async (path: string) => files[path] ?? null);

const english = {
  langmenu: { en: "English", es: "Spanish", menuOpen: "Menu", menuClose: "Close" },
  translations: { navigation: { next: "Next", previous: "Previous" } },
};
const spanishOverEnglish = {
  langmenu: { en: "Inglés", es: "Español", menuOpen: "Menú", menuClose: "Close" },
  translations: { navigation: { next: "Siguiente", previous: "Previous" } },
};

describe("a language that extends another language", () => {
  it("gets the strings of the language it names by its code, and keeps its own over them", async () => {
    const readJson = jsonReader({
      "gitpagedocs/langs/en.json": english,
      "gitpagedocs/langs/es.json": { extends: "en", langmenu: { en: "Inglés", es: "Español", menuOpen: "Menú" }, translations: { navigation: { next: "Siguiente" } } },
    });

    const bundles = await loadConfigLanguageBundles({ site: { languages: { en: true, es: true } } }, readJson, { readText: textReader({}) });

    expect(bundles).toEqual({ en: english, es: spanishOverEnglish });
  });

  it.each([
    ["es.json", JSON.stringify({ extends: "en", langmenu: { en: "Inglés", es: "Español", menuOpen: "Menú" }, translations: { navigation: { next: "Siguiente" } } })],
    ["es.js", 'export default { extends: "en", langmenu: { en: "Inglés", es: "Español", menuOpen: "Menú" }, translations: { navigation: { next: "Siguiente" } } };'],
    ["es.ts", 'const bundle = { extends: ["en"], langmenu: { en: "Inglés", es: "Español", menuOpen: "Menú" }, translations: { navigation: { next: "Siguiente" } } };\nexport default bundle;'],
    ["es.ini", "extends = en\n[langmenu]\nen = Inglés\nes = Español\nmenuOpen = Menú\n[translations.navigation]\nnext = Siguiente"],
    ["es.txt", "extends = en\nlangmenu.en = Inglés\nlangmenu.es = Español\nlangmenu.menuOpen = Menú\ntranslations.navigation.next = Siguiente"],
    ["es.xml", "<bundle><extends>en</extends><langmenu><en>Inglés</en><es>Español</es><menuOpen>Menú</menuOpen></langmenu><translations><navigation><next>Siguiente</next></navigation></translations></bundle>"],
  ])("extends it from a file written as %s", async (fileName, text) => {
    const path = `content/i18n/${fileName}`;
    const readJson = jsonReader({ "gitpagedocs/langs/en.json": english, ...(fileName.endsWith(".json") ? { [path]: JSON.parse(text) as unknown } : {}) });

    const bundles = await loadConfigLanguageBundles({ site: { languages: { en: true, es: { path } } } }, readJson, { readText: textReader({ [path]: text }) });

    expect(bundles?.es).toEqual(spanishOverEnglish);
  });

  it.each([
    ["base.js", `export default ${JSON.stringify(english)};`],
    ["base.ts", `const bundle = ${JSON.stringify(english)};\nexport default bundle;`],
    ["base.ini", "[langmenu]\nen = English\nes = Spanish\nmenuOpen = Menu\nmenuClose = Close\n[translations.navigation]\nnext = Next\nprevious = Previous"],
    ["base.txt", "langmenu.en = English\nlangmenu.es = Spanish\nlangmenu.menuOpen = Menu\nlangmenu.menuClose = Close\ntranslations.navigation.next = Next\ntranslations.navigation.previous = Previous"],
    ["base.xml", "<bundle><langmenu><en>English</en><es>Spanish</es><menuOpen>Menu</menuOpen><menuClose>Close</menuClose></langmenu><translations><navigation><next>Next</next><previous>Previous</previous></navigation></translations></bundle>"],
  ])("extends a language whose own file is %s, found where site.languages says it is", async (fileName, text) => {
    const basePath = `content/i18n/${fileName}`;
    const readJson = jsonReader({ "gitpagedocs/langs/es.json": { extends: "en", langmenu: { en: "Inglés", es: "Español", menuOpen: "Menú" }, translations: { navigation: { next: "Siguiente" } } } });
    const languages = { en: { path: basePath }, es: true };

    const bundles = await loadConfigLanguageBundles({ site: { languages } }, readJson, { readText: textReader({ [basePath]: text }) });

    expect(bundles).toEqual({ en: english, es: spanishOverEnglish });
  });

  it("extends a language that is turned off, or is not registered, without offering it", async () => {
    const readJson = jsonReader({
      "content/english.json": english,
      "gitpagedocs/langs/base.json": { langmenu: { menuHelp: "Help" } },
      "gitpagedocs/langs/es.json": { extends: ["en", "base"], langmenu: { es: "Español" } },
    });
    const languages = { en: { enabled: false, path: "content/english.json" }, es: true };

    const bundles = await loadConfigLanguageBundles({ site: { languages } }, readJson);

    expect(Object.keys(bundles ?? {})).toEqual(["es"]);
    expect(bundles?.es?.langmenu).toEqual({ ...english.langmenu, menuHelp: "Help", es: "Español" });
  });

  it("follows a chain of languages and joins languages and files in the order they are named", async () => {
    const readJson = jsonReader({
      "gitpagedocs/langs/en.json": { langmenu: { menuOpen: "Menu", menuClose: "Close", menuHelp: "Help" } },
      "gitpagedocs/langs/pt.json": { extends: "en", langmenu: { menuOpen: "Menu (pt)", menuClose: "Fechar" } },
      "gitpagedocs/langs/pt-BR.json": { extends: ["pt", "brand/names.txt"], langmenu: { menuOpen: "Abrir" } },
    });
    const readText = textReader({ "gitpagedocs/langs/brand/names.txt": "langmenu.menuHelp = Ajuda\nlangmenu.menuClose = Fechar agora" });

    const bundles = await loadConfigLanguageBundles({ site: { languages: { en: true, pt: true, "pt-BR": true } } }, readJson, { readText });

    expect(bundles?.pt?.langmenu).toEqual({ menuOpen: "Menu (pt)", menuClose: "Fechar", menuHelp: "Help" });
    expect(bundles?.["pt-BR"]?.langmenu).toEqual({ menuOpen: "Abrir", menuClose: "Fechar agora", menuHelp: "Ajuda" });
  });

  it("skips the languages that extend each other, or one that is missing, and keeps the others", async () => {
    const readJson = jsonReader({
      "gitpagedocs/langs/en.json": { extends: "pt", langmenu: { menuOpen: "Menu" } },
      "gitpagedocs/langs/pt.json": { extends: "en", langmenu: { menuOpen: "Abrir" } },
      "gitpagedocs/langs/es.json": { extends: "fr", langmenu: { menuOpen: "Abrir" } },
      "gitpagedocs/langs/de.json": { extends: "de", langmenu: { menuOpen: "Öffnen" } },
      "gitpagedocs/langs/it.json": { langmenu: { menuOpen: "Apri" } },
    });

    const bundles = await loadConfigLanguageBundles({ site: { languages: { en: true, pt: true, es: true, de: true, it: true } } }, readJson, { readText: textReader({}) });

    expect(bundles).toEqual({ it: { langmenu: { menuOpen: "Apri" } } });
  });

  it("reads once a file that several languages name", async () => {
    const readJson = jsonReader({
      "gitpagedocs/langs/en.json": { extends: "shared/brand.txt", langmenu: { menuOpen: "Menu" } },
      "gitpagedocs/langs/es.json": { extends: "en", langmenu: { menuOpen: "Menú" } },
      "gitpagedocs/langs/pt.json": { extends: "en", langmenu: { menuOpen: "Abrir" } },
    });
    const readText = textReader({ "gitpagedocs/langs/shared/brand.txt": "langmenu.brand = Docs" });

    const bundles = await loadConfigLanguageBundles({ site: { languages: { en: true, es: true, pt: true } } }, readJson, { readText });

    expect(Object.values(bundles ?? {}).map((bundle) => bundle.langmenu)).toEqual([
      { brand: "Docs", menuOpen: "Menu" }, { brand: "Docs", menuOpen: "Menú" }, { brand: "Docs", menuOpen: "Abrir" },
    ]);
    expect(vi.mocked(readJson).mock.calls.map(([path]) => path).sort()).toEqual(["gitpagedocs/langs/en.json", "gitpagedocs/langs/es.json", "gitpagedocs/langs/pt.json"]);
    expect(vi.mocked(readText).mock.calls).toEqual([["gitpagedocs/langs/shared/brand.txt"]]);
  });

  it("reads from the langs folder a language whose name is also a name every object has", async () => {
    const readJson = jsonReader({
      "gitpagedocs/langs/toString.json": { langmenu: { menuOpen: "Menu" } },
      "gitpagedocs/langs/es.json": { extends: "toString", langmenu: { es: "Español" } },
    });

    const bundles = await loadConfigLanguageBundles({ site: { languages: { toString: true, es: true } } }, readJson);

    expect(bundles).toEqual({ toString: { langmenu: { menuOpen: "Menu" } }, es: { langmenu: { menuOpen: "Menu", es: "Español" } } });
  });
});
