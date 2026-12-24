import { describe, expect, it } from "vitest";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { listContainers, projectLanguages } from "@/page-slices/create-docs/model/containers";
import { addLanguage } from "@/page-slices/create-docs/model/languages";
import { blankProject, format, isJsonObject, readConfig, root, StudioError, versionPath, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";

const FOLDER = "gitpagedocs/docs/versions/1.0.0/";
const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };

/** A documentation in two languages: a text of each, a program both share, a video of another site and a menu with a row under another. */
function written(): Project {
  return {
    [root]: format({
      site: {
        name: "Docs", defaultLanguage: "en",
        languages: { en: { enabled: true, path: "gitpagedocs/langs/en.json" }, pt: { enabled: true, path: "gitpagedocs/langs/pt.json" } },
      },
      versionControl: { updateDateFormat: { en: "MM/DD/YYYY", pt: "DD/MM/YYYY" }, versions: [{ id: "1.0.0", path: `${FOLDER}config.json` }] },
    }),
    [`${FOLDER}config.json`]: format({
      routesMd: [
        { id: 1, title: { en: "Start", pt: "Início" }, path: { en: `${FOLDER}en/md/start.md`, pt: `${FOLDER}pt/md/start.md` }, buttons: { items: [{ label: { en: "Go", pt: "Ir" }, route: 2 }] } },
        // Written in one language so far.
        { id: 2, title: { en: "Install" }, path: { en: `${FOLDER}en/md/install.md` } },
      ],
      routesCode: [{ id: 3, title: { en: "Sum", pt: "Soma" }, path: { en: `${FOLDER}shared/sum.js`, pt: `${FOLDER}shared/sum.js` } }],
      routesVideo: [{ id: 4, title: { en: "Film", pt: "Filme" }, video: { videoType: { en: "youtube", pt: "youtube" }, pathVideo: { en: "https://example.com/en", pt: "https://example.com/pt" } } }],
      menusHeaderMd: [{
        id: 1,
        en: { title: "Start", pathClick: `${FOLDER}en/md/start.md` },
        pt: { title: "Início", pathClick: `${FOLDER}pt/md/start.md#passos` },
        submenus: [{ id: 2, en: { title: "Install", pathClick: `${FOLDER}en/md/install.md` } }, { id: 3, en: { title: "Sum", pathClick: "page:3" }, pt: { title: "Soma", pathClick: "page:3" } }],
      }],
    }),
    [`${FOLDER}en/md/start.md`]: "# Start",
    [`${FOLDER}pt/md/start.md`]: "# Início",
    [`${FOLDER}en/md/install.md`]: "# Install",
    [`${FOLDER}shared/sum.js`]: "console.log(3);",
    "gitpagedocs/langs/en.json": format({ langmenu: { en: "English", pt: "Portuguese", nextLabel: "Next" }, translations: { navigation: { next: "Next" } } }),
    "gitpagedocs/langs/pt.json": format({ langmenu: { en: "Inglês", pt: "Português", nextLabel: "Próximo" }, translations: { navigation: { next: "Próximo" } } }),
  };
}

const versionOf = (files: Project): JsonObject => readConfig(files, versionPath(files));
const listAt = (config: JsonObject, key: string): JsonObject[] => (config[key] as JsonValue[]).filter(isJsonObject);
const bundle = (files: Project, language: string): JsonObject => readConfig(files, `gitpagedocs/langs/${language}.json`);
const siteLanguages = (files: Project): JsonValue | undefined => (readConfig(files, root).site as JsonObject).languages;

/** The problem a change is refused with. */
function refusal(change: () => unknown): string {
  try {
    change();
  } catch (reason) {
    if (reason instanceof StudioError) return reason.problem;
    throw reason;
  }
  return "nothing";
}

describe("a language added to a documentation", () => {
  const { files, code } = addLanguage(written(), { code: "fr", from: "pt" });

  it("is one of its languages from then on", () => {
    expect(code).toBe("fr");
    expect(projectLanguages(files)).toEqual(["en", "pt", "fr"]);
    expect(siteLanguages(files)).toMatchObject({ fr: { enabled: true, path: "gitpagedocs/langs/fr.json" } });
  });

  it("starts as what the language it comes from says, with files of its own", () => {
    const [start] = listAt(versionOf(files), "routesMd");
    expect(start.title).toEqual({ en: "Start", pt: "Início", fr: "Início" });
    expect(start.path).toEqual({ en: `${FOLDER}en/md/start.md`, pt: `${FOLDER}pt/md/start.md`, fr: `${FOLDER}fr/md/start.md` });
    expect(files[`${FOLDER}fr/md/start.md`]).toBe("# Início");
    expect(((start.buttons as JsonObject).items as JsonObject[])[0].label).toEqual({ en: "Go", pt: "Ir", fr: "Ir" });
    expect(readConfig(files, root).versionControl).toMatchObject({ updateDateFormat: { en: "MM/DD/YYYY", pt: "DD/MM/YYYY", fr: "DD/MM/YYYY" } });
  });

  it("takes from another language what the one it comes from does not say", () => {
    const [, install] = listAt(versionOf(files), "routesMd");
    expect(install.title).toEqual({ en: "Install", fr: "Install" });
    expect(files[`${FOLDER}fr/md/install.md`]).toBe("# Install");
  });

  it("shares what every language shares, and shows what is of another site as it is", () => {
    const [sum] = listAt(versionOf(files), "routesCode");
    expect((sum.path as JsonObject).fr).toBe(`${FOLDER}shared/sum.js`);
    const [film] = listAt(versionOf(files), "routesVideo");
    expect((film.video as JsonObject).pathVideo).toMatchObject({ fr: "https://example.com/pt" });
    expect(Object.keys(files).filter(path => path.startsWith(`${FOLDER}fr/`)).sort()).toEqual([`${FOLDER}fr/md/install.md`, `${FOLDER}fr/md/start.md`]);
  });

  it("has a menu that opens its own pages, each row of it beside the ones of the other languages", () => {
    const [start] = listAt(versionOf(files), "menusHeaderMd");
    expect(Object.keys(start)).toEqual(["id", "en", "pt", "fr", "submenus"]);
    expect(start.fr).toEqual({ title: "Início", pathClick: `${FOLDER}fr/md/start.md#passos` });
    expect(listAt(start, "submenus").map(row => row.fr)).toEqual([{ title: "Install", pathClick: `${FOLDER}fr/md/install.md` }, { title: "Soma", pathClick: "page:3" }]);
    expect(listContainers(files).map(({ targets }) => targets.fr)).toEqual([`${FOLDER}fr/md/start.md`, `${FOLDER}fr/md/install.md`, "page:4", "page:3"]);
  });

  it("has the texts of the site, and a name in every language", () => {
    expect(bundle(files, "fr")).toMatchObject({ langmenu: { nextLabel: "Próximo", fr: "Français", pt: "Portugais", en: "Anglais" }, translations: { navigation: { next: "Próximo" } } });
    expect(bundle(files, "en").langmenu).toMatchObject({ fr: "French", pt: "Portuguese", nextLabel: "Next" });
    expect(bundle(files, "pt").langmenu).toMatchObject({ fr: "Francês" });
  });

  it("changes nothing the other languages say", () => {
    const before = written();
    for (const path of Object.keys(before).filter(name => /\.(?:md|js)$/.test(name))) expect(files[path], path).toBe(before[path]);
    const withoutFrench = (value: JsonValue): JsonValue => {
      if (Array.isArray(value)) return value.map(withoutFrench);
      return isJsonObject(value) ? Object.fromEntries(Object.entries(value).filter(([key]) => key !== "fr").map(([key, item]) => [key, withoutFrench(item)])) : value;
    };
    expect(withoutFrench(versionOf(files))).toEqual(versionOf(before));
    expect(withoutFrench(readConfig(files, root))).toEqual(readConfig(before, root));
  });

  it("is read by the site as any other", async () => {
    const data = await loadMemoryDocsData({ readFile: path => (typeof files[path] === "string" ? files[path] : null), layouts: LAYOUTS });
    expect(data?.availableLanguages).toEqual(["en", "pt", "fr"]);
    expect(data?.pages[0].md?.sourceByLanguage?.fr).toBe("# Início");
    expect(data?.config.site.langmenu?.fr?.nextLabel).toBe("Próximo");
  });
});

describe("the code of a language", () => {
  const added = (code: string): string => addLanguage(written(), { code, from: "en" }).code;

  it("is written as every site writes it, whatever its case", () => {
    expect([added("FR"), added(" pt-br "), added("zh-hant-tw"), added("Portuguese")]).toEqual(["fr", "pt-BR", "zh-Hant-TW", "Portuguese"]);
  });

  it.each(["", "x", "f r", "fr/../x", "constructor"])("is refused when no site could take it: %j", (code) => {
    expect(refusal(() => addLanguage(written(), { code, from: "en" }))).toBe("invalidLanguage");
  });

  it("is refused when a menu says something else under it", () => {
    expect(refusal(() => addLanguage(written(), { code: "id", from: "en" }))).toBe("invalidLanguage");
    expect(added("id-ID")).toBe("id-ID");
  });

  it("is refused when the documentation is already written in it", () => {
    expect(refusal(() => addLanguage(addLanguage(written(), { code: "fr", from: "en" }).files, { code: "FR", from: "en" }))).toBe("languageExists");
  });
});

describe("a language the documentation knows of", () => {
  it("is completed: what it says stays, and what it lacks comes from another", () => {
    const { files } = addLanguage(written(), { code: "pt", from: "en" });
    const [start, install] = listAt(versionOf(files), "routesMd");
    expect([start.title, install.title]).toEqual([{ en: "Start", pt: "Início" }, { en: "Install", pt: "Install" }]);
    expect(files[`${FOLDER}pt/md/install.md`]).toBe("# Install");
    expect(files[`${FOLDER}pt/md/start.md`]).toBe("# Início");
    expect(bundle(files, "pt").langmenu).toMatchObject({ nextLabel: "Próximo", pt: "Português" });
  });

  it("is turned on again when it was off", () => {
    const files = written();
    const config = readConfig(files, root);
    (config.site as JsonObject).languages = { en: true, pt: { enabled: false, path: "gitpagedocs/langs/pt.json" } };
    const next = addLanguage({ ...files, [root]: format(config) }, { code: "pt", from: "en" }).files;
    expect(projectLanguages(next)).toEqual(["en", "pt"]);
    expect(siteLanguages(next)).toEqual({ en: true, pt: { enabled: true, path: "gitpagedocs/langs/pt.json" } });
  });
});

describe("a documentation that says little of its languages", () => {
  it("keeps the one it had when its settings name none", () => {
    const files = written();
    const config = readConfig(files, root);
    delete (config.site as JsonObject).languages;
    const next = addLanguage({ ...files, [root]: format(config) }, { code: "fr", from: "en" }).files;
    expect(siteLanguages(next)).toEqual({ en: true, fr: { enabled: true, path: "gitpagedocs/langs/fr.json" } });
  });

  it("is given a file of texts even when it has none", () => {
    const { "gitpagedocs/langs/en.json": _en, "gitpagedocs/langs/pt.json": _pt, ...files } = written();
    const next = addLanguage(files, { code: "fr", from: "en" }).files;
    expect(bundle(next, "fr")).toEqual({ langmenu: { en: "Anglais", pt: "Portugais", fr: "Français" } });
    expect(Object.keys(next).filter(path => path.includes("/langs/"))).toEqual(["gitpagedocs/langs/fr.json"]);
  });

  it("starts from a file of texts that is no JSON by naming it", () => {
    const files = written();
    const config = readConfig(files, root);
    (config.site as JsonObject).languages = { en: { enabled: true, path: "gitpagedocs/texts/en.ini" } };
    const next = addLanguage({ ...files, [root]: format(config), "gitpagedocs/texts/en.ini": "langmenu.nextLabel = Next" }, { code: "fr", from: "en" }).files;
    expect(readConfig(next, "gitpagedocs/texts/fr.json")).toEqual({ extends: "en", langmenu: { en: "Anglais", fr: "Français" } });
    expect(next["gitpagedocs/texts/en.ini"]).toBe("langmenu.nextLabel = Next");
  });

  it("may keep the texts of its site in its settings", () => {
    const files = written();
    const config = readConfig(files, root);
    (config.site as JsonObject).langmenu = { en: { en: "English", pt: "Portuguese", nextLabel: "Forward" }, pt: { en: "Inglês", pt: "Português", nextLabel: "Avante" } };
    const site = readConfig(addLanguage({ ...files, [root]: format(config) }, { code: "fr", from: "pt" }).files, root).site as JsonObject;
    expect(site.langmenu).toEqual({
      en: { en: "English", pt: "Portuguese", fr: "French", nextLabel: "Forward" },
      pt: { en: "Inglês", pt: "Português", fr: "Francês", nextLabel: "Avante" },
      fr: { en: "Anglais", pt: "Portugais", fr: "Français", nextLabel: "Avante" },
    });
  });

  it("may have no page yet", () => {
    const { files } = addLanguage(blankProject(written(), "Mine"), { code: "fr", from: "en" });
    expect(projectLanguages(files)).toEqual(["en", "pt", "fr"]);
    expect(versionOf(files)).toEqual({});
  });
});
