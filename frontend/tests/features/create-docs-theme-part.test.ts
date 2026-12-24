import { describe, expect, it } from "vitest";
import type { LoadedLayouts } from "@/entities/docs";
import { documentHints } from "@/page-slices/create-docs/model/hints";
import { readPart, writePart, type Part, type PartRef } from "@/page-slices/create-docs/model/parts";
import { format, type JsonObject } from "@/page-slices/create-docs/model/project";
import { searchProject } from "@/page-slices/create-docs/model/search";
import { createTheme, listThemes, pairOf, templatePath } from "@/page-slices/create-docs/model/themes";
import { entranceOf, withEntrance, withMotion } from "@/page-slices/create-docs/model/theme-motion";
import { containerEntrance, resolveThemeBackground, type ThemeTemplate } from "@/entities/docs";
import { official } from "./create-docs-fixtures";

const COLORS = { background: "#101010", primary: "#88C0D0", secondary: "#81A1C1", text: "#ffffff" };
const template = (id: string, mode: "dark" | "light"): JsonObject => ({ id, name: id, mode, colors: COLORS, components: { header: {} } });
const LAYOUTS = {
  layoutsConfig: {
    layouts: [
      { id: "nord-dark", name: "Nord Dark", author: "", file: "templates/nord-dark.json", preview: "", supportsLightAndDarkModes: true, supportsLightAndDarkModesReference: "nord", mode: "dark" },
      { id: "nord-light", name: "Nord Light", author: "", file: "templates/nord-light.json", preview: "", supportsLightAndDarkModes: true, supportsLightAndDarkModesReference: "nord", mode: "light" },
    ],
  },
  themes: { "nord-dark": template("nord-dark", "dark"), "nord-light": template("nord-light", "light") },
} as unknown as LoadedLayouts;

const pair = () => createTheme(official(), LAYOUTS, { name: "Ocean", mode: "pair", baseId: "nord-dark" }).files;
const single = () => createTheme(official(), LAYOUTS, { name: "Alone", mode: "dark", baseId: "nord-dark" }).files;
const theme = (id: string): PartRef => ({ kind: "theme", id });
const withText = (part: Part, position: number, change: (template: JsonObject) => JsonObject): Part => ({
  ...part,
  documents: part.documents.map((document, index) => (index === position ? { ...document, text: format(change(JSON.parse(document.text) as JsonObject)) } : document)),
});

describe("a theme of the project as one part of the studio", () => {
  it("is its template, and the one of the theme the site goes to with its mode, the one asked for first", () => {
    const files = pair();
    expect(pairOf(files, "ocean-light")).toEqual(["ocean-light", "ocean-dark"]);
    expect(readPart(files, theme("ocean-light")).documents.map(document => document.path)).toEqual([templatePath("ocean-light"), templatePath("ocean-dark")]);
    expect(pairOf(single(), "alone-dark")).toEqual(["alone-dark"]);
    expect(() => readPart(files, theme("gone-dark"))).toThrow(expect.objectContaining({ problem: "unknownPart" }));
  });

  it("is saved whole, with the list saying of each theme what its file says", () => {
    const files = pair();
    const part = withText(withText(readPart(files, theme("ocean-dark")), 0, value => ({ ...value, name: "Deep" })), 1, value => ({ ...value, name: "Shore" }));
    const saved = writePart(files, theme("ocean-dark"), part);
    expect(listThemes(saved, LAYOUTS).filter(entry => entry.isOwn).map(entry => entry.name)).toEqual(["Deep", "Shore"]);
  });

  it.each([
    ["has no colors", (value: JsonObject) => ({ ...value, colors: null }), "invalidTheme"],
    ["is given the name of another one", (value: JsonObject) => ({ ...value, id: "other" }), "idChanged"],
  ])("is not saved when it %s, and the documentation stays as it was", (_, change, problem) => {
    const files = pair();
    const before = { ...files };
    expect(() => writePart(files, theme("ocean-dark"), withText(readPart(files, theme("ocean-dark")), 0, change))).toThrow(expect.objectContaining({ problem }));
    expect(files).toEqual(before);
  });

  it("has a form that knows what a theme says, and keeps the mode of the ones that go together", () => {
    const hintsOf = (files: ReturnType<typeof pair>, id: string) => documentHints({ files, ref: theme(id), themes: [], siteDefaults: {}, language: "en", pageName: String });
    expect(hintsOf(pair(), "ocean-dark").locked(["mode"])).toBe(true);
    expect(hintsOf(single(), "alone-dark").locked(["mode"])).toBe(false);
    expect(hintsOf(single(), "alone-dark").choices(["animations", "containers", "effect"], {})).not.toBeNull();
  });

  it("is found by a search as a theme, and any other file as the file it is", () => {
    const found = searchProject(single(), "alone-dark.json", "en");
    expect(found.map(entry => entry.ref)).toEqual([theme("alone-dark")]);
    expect(searchProject(single(), "old.md", "en").some(entry => entry.ref.kind === "file")).toBe(true);
  });
});

describe("how the containers enter, chosen in one press", () => {
  const start = template("ocean-dark", "dark");
  const drawn = (value: unknown) => containerEntrance(value as ThemeTemplate);

  it.each(["rise", "fade", "slide", "zoom", "frames"] as const)("is drawn at once: %s", (entrance) => {
    const theme = withEntrance(start, entrance);
    expect(entranceOf(theme)).toBe(entrance);
    expect(drawn(theme)).not.toBeNull();
    expect(drawn(theme)!.keyframes.split("%").length - 1).toBe(entrance === "frames" ? 3 : 1);
  });

  it("keeps its pace from one to the next, and what was written by hand while it is that", () => {
    const paced = withEntrance({ ...start, animations: { enableGlow: true, containers: { enabled: true, effect: "rise", duration: 2 } } }, "zoom");
    expect(paced).toMatchObject({ animations: { enableGlow: true, containers: { enabled: true, effect: "zoom", duration: 2 } } });
    const own = { ...start, animations: { containers: { enabled: true, frames: [{ x: 1 }, { x: 2 }] } } };
    expect(withEntrance(own, "frames")).toEqual(own);
    expect(entranceOf(withEntrance(own, "fade"))).toBe("fade");
  });

  it("is none until it is chosen, and none again when it is taken away", () => {
    expect(entranceOf(start)).toBe("none");
    const still = withEntrance(withEntrance(start, "rise"), "none");
    expect(entranceOf(still)).toBe("none");
    expect(drawn(still)).toBeNull();
    // What it was comes back with it.
    expect(withEntrance(still, "rise")).toEqual(withEntrance(start, "rise"));
  });
});

describe("a movement of the background written frame by frame", () => {
  it("is added in one press, with frames to be changed", () => {
    const layers = resolveThemeBackground({ theme: withMotion(template("ocean-dark", "dark"), "frames") as unknown as ThemeTemplate })!.layers;
    expect(layers).toHaveLength(1);
    expect(layers[0].frames.length).toBeGreaterThanOrEqual(2);
  });
});
