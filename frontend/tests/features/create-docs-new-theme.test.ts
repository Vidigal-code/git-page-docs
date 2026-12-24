import { describe, expect, it } from "vitest";
import type { LoadedLayouts } from "@/entities/docs";
import { readConfig, root, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";
import { createTheme, templatePath, themeOf } from "@/page-slices/create-docs/model/themes";
import { official } from "./create-docs-fixtures";

const template = (id: string, mode: "dark" | "light") => ({ id, name: id, author: "Official", version: "1.0.0", mode, supportsLightAndDarkModes: true, colors: { primary: "#22c55e" }, typography: {}, components: {}, animations: {} });
const entry = (id: string, mode: "dark" | "light") => ({ id, name: id, author: "Official", file: `templates/${id}.json`, preview: "", supportsLightAndDarkModes: true, supportsLightAndDarkModesReference: "aurora-1", mode });
const LAYOUTS = {
  layoutsConfig: { layouts: [entry("aurora-dark", "dark"), entry("aurora-light", "light")] },
  themes: { "aurora-dark": template("aurora-dark", "dark"), "aurora-light": template("aurora-light", "light") },
} as unknown as LoadedLayouts;

function project(site: JsonObject = {}): Project {
  const files = official();
  const config = readConfig(files, root);
  Object.assign(config.site as JsonObject, { defaultTheme: "aurora-dark", defaultThemeMode: "dark", ...site });
  return { ...files, [root]: JSON.stringify(config) };
}
const siteOf = (files: Project): JsonObject => readConfig(files, root).site as JsonObject;

describe("the theme that opens when one is made", () => {
  it("is the one of the mode the site starts with, out of a pair", () => {
    expect(createTheme(project(), LAYOUTS, { name: "Brand", mode: "pair", baseId: "aurora-dark", startsSite: false }).id).toBe("brand-dark");
    expect(createTheme(project({ defaultThemeMode: "light", defaultTheme: "aurora-light" }), LAYOUTS, { name: "Brand", mode: "pair", baseId: "aurora-dark", startsSite: false }).id).toBe("brand-light");
  });

  it("is the only one, when it is made for one mode", () => {
    expect(createTheme(project(), LAYOUTS, { name: "Brand", mode: "light", baseId: "aurora-dark", startsSite: false }).id).toBe("brand-light");
  });
});

describe("the theme a site starts with", () => {
  it("is the new one when it is asked to be, in its mode", () => {
    const { files } = createTheme(project(), LAYOUTS, { name: "Brand", mode: "light", baseId: "aurora-dark", startsSite: true });
    expect(siteOf(files)).toMatchObject({ defaultTheme: "brand-light", defaultThemeMode: "light" });
  });

  it("stays as it was otherwise", () => {
    const { files } = createTheme(project(), LAYOUTS, { name: "Brand", mode: "light", baseId: "aurora-dark", startsSite: false });
    expect(siteOf(files)).toMatchObject({ defaultTheme: "aurora-dark", defaultThemeMode: "dark" });
  });
});

describe("the theme a file is the template of", () => {
  it("is told by where the file is", () => {
    expect(themeOf(templatePath("brand-dark"))).toBe("brand-dark");
  });

  it.each(["gitpagelayouts/config.json", "gitpagelayouts/templates/", "gitpagelayouts/templates/old/brand-dark.json", "gitpagedocs/config.json", "other/gitpagelayouts/templates/brand-dark.json"])("is none for %s", (path) => {
    expect(themeOf(path)).toBeUndefined();
  });
});
