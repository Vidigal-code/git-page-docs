import { describe, expect, it } from "vitest";
import type { LoadedLayouts } from "@/entities/docs";
import { readConfig, root, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";
import { LAYOUTS_INDEX, createTheme, importTheme, listThemes, offerThemes, removeTheme, settleThemes, templatePath } from "@/page-slices/create-docs/model/themes";
import { official } from "./create-docs-fixtures";

const template = (id: string, mode: "dark" | "light") => ({
  id, name: id, author: "Official", version: "1.0.0", mode, supportsLightAndDarkModes: true,
  colors: { background: mode === "dark" ? "#000000" : "#ffffff", primary: "#22c55e" },
  typography: {}, components: { header: {}, card: {} }, animations: {},
});
const entry = (id: string, mode: "dark" | "light", pair: string) => ({
  id, name: id, author: "Official", file: `templates/${id}.json`, preview: "", supportsLightAndDarkModes: true, supportsLightAndDarkModesReference: pair, mode,
  colors: { background: "#000000" },
});
const LAYOUTS = {
  layoutsConfig: { layouts: [entry("aurora-dark", "dark", "aurora-1"), entry("aurora-light", "light", "aurora-1"), entry("nord-dark", "dark", "nord-1")] },
  themes: { "aurora-dark": template("aurora-dark", "dark"), "aurora-light": template("aurora-light", "light"), "nord-dark": template("nord-dark", "dark") },
} as unknown as LoadedLayouts;

const project = (): Project => {
  const files = official();
  const config = readConfig(files, root);
  (config.site as JsonObject).defaultTheme = "aurora-dark";
  return { ...files, [root]: JSON.stringify(config) };
};
const indexOf = (files: Project): JsonObject[] => (readConfig(files, LAYOUTS_INDEX).layouts as JsonObject[]);
const ids = (files: Project): unknown[] => indexOf(files).map(layout => layout.id);
const siteOf = (files: Project): JsonObject => readConfig(files, root).site as JsonObject;

describe("the themes a site offers", () => {
  it("are every official one while the project keeps no list of its own", () => {
    const themes = listThemes(project(), LAYOUTS);
    expect(themes.map(theme => theme.id)).toEqual(["aurora-dark", "aurora-light", "nord-dark"]);
    expect(themes.every(theme => theme.isOffered && !theme.isOwn)).toBe(true);
    expect(themes[1]).toMatchObject({ name: "aurora-light", mode: "light" });
  });

  it("become the ones chosen: the project keeps their list and their files, and nothing the list is drawn from", () => {
    const files = offerThemes(project(), LAYOUTS, ["nord-dark", "aurora-dark"]);
    // In the order the official list has them.
    expect(ids(files)).toEqual(["aurora-dark", "nord-dark"]);
    expect(indexOf(files)[0]).toEqual({ id: "aurora-dark", name: "aurora-dark", author: "Official", file: "templates/aurora-dark.json", preview: "", supportsLightAndDarkModes: true, supportsLightAndDarkModesReference: "aurora-1", mode: "dark" });
    expect(JSON.parse(files[templatePath("nord-dark")] as string)).toEqual(LAYOUTS.themes["nord-dark"]);
    expect(files[templatePath("aurora-light")]).toBeUndefined();
    expect(listThemes(files, LAYOUTS).filter(theme => theme.isOffered).map(theme => theme.id)).toEqual(["aurora-dark", "nord-dark"]);
  });

  it("start the site with one of them when the one it started with is not offered any more", () => {
    const files = offerThemes(project(), LAYOUTS, ["aurora-light"]);
    expect(siteOf(files)).toMatchObject({ defaultTheme: "aurora-light", defaultThemeMode: "light" });
    expect(siteOf(offerThemes(project(), LAYOUTS, ["aurora-dark", "nord-dark"])).defaultTheme).toBe("aurora-dark");
  });

  it("go back to the official list when all of it is chosen and the project has no theme of its own", () => {
    const some = offerThemes(project(), LAYOUTS, ["nord-dark"]);
    const all = offerThemes(some, LAYOUTS, ["aurora-dark", "aurora-light", "nord-dark"]);
    expect(Object.keys(all).filter(path => path.startsWith("gitpagelayouts/"))).toEqual([]);
  });

  it("are at least one, and only themes that exist", () => {
    expect(() => offerThemes(project(), LAYOUTS, [])).toThrow(expect.objectContaining({ problem: "lastTheme" }));
    expect(ids(offerThemes(project(), LAYOUTS, ["nord-dark", "no-such-theme"]))).toEqual(["nord-dark"]);
  });
});

describe("a theme of the project", () => {
  it("starts as a copy of another under its own name, beside the theme the site starts with", () => {
    const { files, ids: created } = createTheme(project(), LAYOUTS, { name: "My Brand", mode: "dark", baseId: "nord-dark" });
    expect(created).toEqual(["my-brand-dark"]);
    const written = JSON.parse(files[templatePath("my-brand-dark")] as string);
    expect(written).toMatchObject({ id: "my-brand-dark", name: "My Brand", mode: "dark", supportsLightAndDarkModes: false, colors: LAYOUTS.themes["nord-dark"].colors });
    // The site keeps the pair it started with, and offers the new theme first.
    expect(ids(files)).toEqual(["my-brand-dark", "aurora-dark", "aurora-light"]);
    expect(indexOf(files)[0]).toMatchObject({ file: "templates/my-brand-dark.json", mode: "dark", supportsLightAndDarkModes: false });
    expect(listThemes(files, LAYOUTS)[0]).toMatchObject({ id: "my-brand-dark", isOwn: true, isOffered: true });
  });

  it("is made as two, one for each mode, that the site goes between", () => {
    const { files, ids: created } = createTheme(project(), LAYOUTS, { name: "My Brand", mode: "pair", baseId: "aurora-light" });
    expect(created).toEqual(["my-brand-dark", "my-brand-light"]);
    const [dark, light] = indexOf(files);
    expect(dark).toMatchObject({ id: "my-brand-dark", name: "My Brand Dark", mode: "dark", supportsLightAndDarkModes: true });
    expect(light).toMatchObject({ id: "my-brand-light", name: "My Brand Light", mode: "light", supportsLightAndDarkModes: true });
    expect(dark.supportsLightAndDarkModesReference).toBe(light.supportsLightAndDarkModesReference);
    // Each starts from the theme of its mode that goes with the one named.
    expect(JSON.parse(files[templatePath("my-brand-dark")] as string).colors).toEqual(LAYOUTS.themes["aurora-dark"].colors);
    expect(JSON.parse(files[templatePath("my-brand-light")] as string).colors).toEqual(LAYOUTS.themes["aurora-light"].colors);
  });

  it("keeps the themes already chosen, and is not made twice", () => {
    const chosen = offerThemes(project(), LAYOUTS, ["nord-dark"]);
    const { files } = createTheme(chosen, LAYOUTS, { name: "Mine", mode: "light", baseId: "nord-dark" });
    expect(ids(files)).toEqual(["mine-light", "nord-dark"]);
    expect(() => createTheme(files, LAYOUTS, { name: "Mine", mode: "light", baseId: "nord-dark" })).toThrow(expect.objectContaining({ problem: "themeExists" }));
    expect(() => createTheme(files, LAYOUTS, { name: "Nord", mode: "dark", baseId: "nord-dark" })).toThrow(expect.objectContaining({ problem: "themeExists" }));
    expect(() => createTheme(files, LAYOUTS, { name: "  ", mode: "dark", baseId: "nord-dark" })).toThrow(expect.objectContaining({ problem: "invalidTitle" }));
    expect(() => createTheme(files, LAYOUTS, { name: "Other", mode: "dark", baseId: "no-such-theme" })).toThrow(expect.objectContaining({ problem: "unknownPart" }));
  });

  it("is brought in from the file of a template", () => {
    const text = JSON.stringify({ ...template("ocean-dark", "dark"), name: "Ocean" });
    const { files, id } = importTheme(project(), LAYOUTS, text);
    expect(id).toBe("ocean-dark");
    expect(indexOf(files)[0]).toMatchObject({ id: "ocean-dark", name: "Ocean", mode: "dark", file: "templates/ocean-dark.json" });
    expect(JSON.parse(files[templatePath("ocean-dark")] as string).name).toBe("Ocean");
    expect(() => importTheme(files, LAYOUTS, text)).toThrow(expect.objectContaining({ problem: "themeExists" }));
  });

  it("is refused when its file is not a template", () => {
    const refused = (text: string) => expect(() => importTheme(project(), LAYOUTS, text)).toThrow(expect.objectContaining({ problem: "invalidTheme" }));
    refused("{");
    refused(JSON.stringify({ id: "x", colors: {} }));
    refused(JSON.stringify({ colors: {}, components: {} }));
    refused(JSON.stringify({ id: "Not An Id", colors: {}, components: {} }));
  });

  it("is named and given its mode in the list by what its file says", () => {
    const { files } = createTheme(project(), LAYOUTS, { name: "Mine", mode: "dark", baseId: "nord-dark" });
    const path = templatePath("mine-dark");
    const edited = { ...files, [path]: JSON.stringify({ ...JSON.parse(files[path] as string), name: "Renamed", mode: "light" }) };
    expect(indexOf(settleThemes(edited))[0]).toMatchObject({ id: "mine-dark", name: "Renamed", mode: "light" });
    // A project with no list of its own is left as it is.
    expect(settleThemes(project())).toEqual(project());
  });

  it("is removed with its file; the last one gives the site back the official list", () => {
    const { files } = createTheme(offerThemes(project(), LAYOUTS, ["nord-dark"]), LAYOUTS, { name: "Mine", mode: "dark", baseId: "nord-dark" });
    const without = removeTheme(files, LAYOUTS, "mine-dark");
    expect(ids(without)).toEqual(["nord-dark"]);
    expect(without[templatePath("mine-dark")]).toBeUndefined();
    // A project with themes of its own may offer no official one.
    const alone = offerThemes(createTheme(project(), LAYOUTS, { name: "Mine", mode: "dark", baseId: "nord-dark" }).files, LAYOUTS, []);
    expect(ids(alone)).toEqual(["mine-dark"]);
    expect(siteOf(alone).defaultTheme).toBe("mine-dark");
    const none = removeTheme(alone, LAYOUTS, "mine-dark");
    expect(Object.keys(none).filter(path => path.startsWith("gitpagelayouts/"))).toEqual([]);
    expect(siteOf(none).defaultTheme).toBe("aurora-dark");
    // Only a theme of the project is removed: an official one is no longer offered instead.
    expect(() => removeTheme(files, LAYOUTS, "nord-dark")).toThrow(expect.objectContaining({ problem: "unknownPart" }));
    expect(() => removeTheme(files, LAYOUTS, "no-such-theme")).toThrow(expect.objectContaining({ problem: "unknownPart" }));
  });
});

const EVERY_OFFICIAL = ["aurora-dark", "aurora-light", "nord-dark"];
const primaryOf = (files: Project, id: string): unknown => (readConfig(files, templatePath(id)).colors as JsonObject).primary;

describe("the copy a project keeps of an official theme", () => {
  /** A project that offers two official themes and gave one of them a color of its own. */
  const changed = (): Project => {
    const offered = offerThemes(project(), LAYOUTS, ["aurora-dark", "nord-dark"]);
    const nord = readConfig(offered, templatePath("nord-dark"));
    return { ...offered, [templatePath("nord-dark")]: JSON.stringify({ ...nord, colors: { ...(nord.colors as JsonObject), primary: "#ff0000" } }) };
  };

  it("stays as the project changed it when the themes are chosen again, or a theme is made, brought in or removed", () => {
    expect(primaryOf(offerThemes(changed(), LAYOUTS, ["nord-dark"]), "nord-dark")).toBe("#ff0000");
    const made = createTheme(changed(), LAYOUTS, { name: "Mine", mode: "dark", baseId: "aurora-dark" });
    expect(primaryOf(made.files, "nord-dark")).toBe("#ff0000");
    expect(primaryOf(removeTheme(made.files, LAYOUTS, "mine-dark"), "nord-dark")).toBe("#ff0000");
    const brought = importTheme(changed(), LAYOUTS, JSON.stringify(template("ocean-dark", "dark")));
    expect(primaryOf(brought.files, "nord-dark")).toBe("#ff0000");
    // The copy of a theme the project did not change is the official one.
    expect(primaryOf(made.files, "aurora-dark")).toBe("#22c55e");
  });

  it("keeps the list of the project when every official theme is chosen: the official list has no such copy", () => {
    const all = offerThemes(changed(), LAYOUTS, EVERY_OFFICIAL);
    expect(ids(all)).toEqual(EVERY_OFFICIAL);
    expect(primaryOf(all, "nord-dark")).toBe("#ff0000");
    expect(primaryOf(all, "aurora-light")).toBe("#22c55e");
  });

  it("goes with its theme when the site stops offering it", () => {
    const without = offerThemes(changed(), LAYOUTS, ["aurora-dark"]);
    expect(ids(without)).toEqual(["aurora-dark"]);
    expect(without[templatePath("nord-dark")]).toBeUndefined();
  });
});

describe("what else the list of a project says", () => {
  it("stays when its themes are chosen again", () => {
    const offered = offerThemes(project(), LAYOUTS, ["aurora-dark", "nord-dark"]);
    const withFallback = { ...offered, [LAYOUTS_INDEX]: JSON.stringify({ ...readConfig(offered, LAYOUTS_INDEX), fallbackLayoutIds: ["nord-dark"] }) };
    const again = offerThemes(withFallback, LAYOUTS, ["nord-dark"]);
    expect(readConfig(again, LAYOUTS_INDEX)).toMatchObject({ fallbackLayoutIds: ["nord-dark"] });
    expect(ids(again)).toEqual(["nord-dark"]);
  });
});

describe("the two themes of a pair, each brought in from its file", () => {
  const dark = JSON.stringify({ ...template("brand-dark", "dark"), name: "Brand Dark" });
  const light = JSON.stringify({ ...template("brand-light", "light"), name: "Brand Light" });

  it("go together once both are in: the site goes from one to the other with its mode", () => {
    const first = importTheme(project(), LAYOUTS, dark);
    // Alone, it is one theme.
    expect(indexOf(first.files)[0]).toMatchObject({ id: "brand-dark", supportsLightAndDarkModes: false });
    const both = importTheme(first.files, LAYOUTS, light);
    const [second, earlier] = indexOf(both.files);
    expect(second).toMatchObject({ id: "brand-light", mode: "light", supportsLightAndDarkModes: true, supportsLightAndDarkModesReference: "brand" });
    expect(earlier).toMatchObject({ id: "brand-dark", mode: "dark", supportsLightAndDarkModes: true, supportsLightAndDarkModesReference: "brand" });
  });

  it("stay one theme each when the other mode is no theme of the project", () => {
    // The official list has a dark theme of that name, which is not the project's to pair.
    const { files } = importTheme(project(), LAYOUTS, JSON.stringify(template("nord-light", "light")));
    expect(indexOf(files)[0]).toMatchObject({ id: "nord-light", supportsLightAndDarkModes: false });
    expect(indexOf(files)[0].supportsLightAndDarkModesReference).toBeUndefined();
  });
});
