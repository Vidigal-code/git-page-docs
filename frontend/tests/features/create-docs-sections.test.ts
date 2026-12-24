import { describe, expect, it } from "vitest";
import { valueAt, withNestedItem, withUnnestedItem } from "@/page-slices/create-docs/model/form";
import { formHints } from "@/page-slices/create-docs/model/hints";
import { isPartOfPage, readPart, writePart, type PartRef } from "@/page-slices/create-docs/model/parts";
import { format, readConfig, root, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { SITE_SECTIONS, sectionOf, sectionPaths, withSection, writtenSiteDefaults } from "@/page-slices/create-docs/model/site-sections";
import { official, versionOf, withVersion } from "./create-docs-fixtures";

const SITE: JsonObject = {
  name: "Docs",
  headerName: "Docs",
  projectLink: "https://example.com",
  defaultTheme: "matrix-dark",
  footerEnabled: true,
  footerLinkName: "Project",
  footerLinkUrl: "https://example.com",
  activeNavigation: true,
  documentNavigation: { position: "center" },
  icons: { themeSelector: { tag: "LuSun" }, navMenuOpen: { tag: "LuMenu" }, pdfDownload: { tag: "LuDownload" } },
};

const withSite = (site: JsonObject): Project => ({ ...official(), [root]: format({ ...readConfig(official(), root), site }) });
const siteOf = (files: Project): JsonObject => readConfig(files, root).site as JsonObject;

describe("the parts of the settings of a site", () => {
  it("are settings a site really takes", () => {
    const defaults = writtenSiteDefaults();
    const site = formHints({ files: official(), ref: { kind: "site" }, themes: [], siteDefaults: defaults, language: "en", pageName: String });
    // As a configuration file writes them: no setting of one icon stands among the settings of the site.
    expect(Object.keys(defaults).filter(key => /^Icon[A-Z]/.test(key))).toEqual([]);
    expect(valueAt(defaults, ["icons", "defaults"])).toBeDefined();
    for (const section of SITE_SECTIONS) {
      for (const path of sectionPaths(section)) expect(Object.keys(site.options(path.slice(0, -1), {})), section).toContain(path.at(-1));
    }
  });

  it("show the settings of the part alone, where the site keeps them", () => {
    expect(sectionOf(SITE, "footer")).toEqual({ footerEnabled: true, footerLinkName: "Project", footerLinkUrl: "https://example.com" });
    expect(sectionOf(SITE, "header")).toEqual({ name: "Docs", headerName: "Docs", projectLink: "https://example.com", icons: { themeSelector: { tag: "LuSun" } } });
    expect(sectionOf(SITE, "navigation")).toEqual({ activeNavigation: true, documentNavigation: { position: "center" }, icons: { navMenuOpen: { tag: "LuMenu" } } });
  });

  it("write the part back and leave every other setting as it was", () => {
    const edited = withSection(SITE, "footer", { footerEnabled: false, footerLinkName: "Mine", footerDateMode: "custom" });
    expect(edited).toEqual({ ...SITE, footerEnabled: false, footerLinkName: "Mine", footerDateMode: "custom", footerLinkUrl: undefined });
    expect(Object.hasOwn(edited, "footerLinkUrl")).toBe(false);
    expect(Object.keys(edited).slice(0, 4)).toEqual(Object.keys(SITE).slice(0, 4));
  });

  it("write the icons of the part among the icons of the site", () => {
    const edited = withSection(SITE, "header", { ...sectionOf(SITE, "header"), icons: { themeSelector: { tag: "FiSun" }, projectLink: { tag: "FiGithub" } } });
    expect(edited.icons).toEqual({ themeSelector: { tag: "FiSun" }, navMenuOpen: { tag: "LuMenu" }, pdfDownload: { tag: "LuDownload" }, projectLink: { tag: "FiGithub" } });
    // An icon the part no longer has is taken out; the icons of the other parts stay.
    const without = withSection(SITE, "header", { name: "Docs" });
    expect(without.icons).toEqual({ navMenuOpen: { tag: "LuMenu" }, pdfDownload: { tag: "LuDownload" } });
    expect(without.headerName).toBeUndefined();
    expect(without.defaultTheme).toBe("matrix-dark");
  });

  it("are edited as a part of the documentation", () => {
    const files = withSite(SITE);
    const footer = readPart(files, { kind: "site", section: "footer" });
    expect(footer.value).toEqual(sectionOf(SITE, "footer"));
    const saved = writePart(files, { kind: "site", section: "footer" }, { value: { footerEnabled: false }, documents: [] });
    expect(siteOf(saved)).toEqual({ ...SITE, footerEnabled: false, footerLinkName: undefined, footerLinkUrl: undefined });
    expect(readPart(files, { kind: "site" }).value).toEqual(SITE);
    expect(() => writePart(files, { kind: "site", section: "footer" }, { value: [], documents: [] })).toThrow("has to be an object");
  });
});

describe("the menu as a part of the documentation", () => {
  it("has the order of its lists with them", () => {
    const files = withVersion(official(), (config) => {
      config.hierarchyMenu = { md: 1, video: 0 };
    });
    const part = readPart(files, { kind: "menu" });
    expect((part.value as JsonObject).hierarchyMenu).toEqual({ md: 1, video: 0 });
    const saved = writePart(files, { kind: "menu" }, { value: { ...(part.value as JsonObject), hierarchyMenu: { md: 0, video: 1 } }, documents: [] });
    expect(versionOf(saved).hierarchyMenu).toEqual({ md: 0, video: 1 });
  });

  it("has no order to show for a documentation that writes none", () => {
    expect(Object.hasOwn(readPart(official(), { kind: "menu" }).value as JsonObject, "hierarchyMenu")).toBe(false);
  });
});

describe("the items of a list that go under one another", () => {
  const MENU: JsonValue = {
    menusHeaderMd: [
      { id: 1, en: { title: "One" }, submenus: [{ id: 3, en: { title: "Inner" } }] },
      { id: 2, en: { title: "Two" } },
    ],
  };
  const ids = (value: JsonValue, path: (string | number)[]): unknown[] => (valueAt(value, path) as JsonObject[]).map(item => item.id);

  it("puts an item under the one before it, after what that one already holds", () => {
    const nested = withNestedItem(MENU, ["menusHeaderMd"], 1, "submenus");
    expect(ids(nested, ["menusHeaderMd"])).toEqual([1]);
    expect(ids(nested, ["menusHeaderMd", 0, "submenus"])).toEqual([3, 2]);
  });

  it("gives the item before it a list when it holds nothing yet", () => {
    const flat: JsonValue = { menusHeaderMd: [{ id: 1 }, { id: 2 }] };
    expect(ids(withNestedItem(flat, ["menusHeaderMd"], 1, "submenus"), ["menusHeaderMd", 0, "submenus"])).toEqual([2]);
  });

  it("leaves the first item where it is: there is none before it", () => {
    expect(withNestedItem(MENU, ["menusHeaderMd"], 0, "submenus")).toEqual(MENU);
  });

  it("takes an item out to the list above, right after the one that held it", () => {
    const out = withUnnestedItem(MENU, ["menusHeaderMd", 0, "submenus"], 0);
    expect(ids(out, ["menusHeaderMd"])).toEqual([1, 3, 2]);
    expect(ids(out, ["menusHeaderMd", 0, "submenus"])).toEqual([]);
  });

  it("leaves an item of the first list where it is: there is no list above", () => {
    expect(withUnnestedItem(MENU, ["menusHeaderMd"], 0)).toEqual(MENU);
  });
});

describe("a part that is seen in the page alone", () => {
  it.each<[string, PartRef]>([
    ["a container", { kind: "container", type: "md", id: 1 }],
    ["a page made of several", { kind: "page", id: 7 }],
    ["the header", { kind: "site", section: "header" }],
    ["the footer", { kind: "site", section: "footer" }],
  ])("is %s, which the menu open over the page would hide", (_, ref) => {
    expect(isPartOfPage(ref)).toBe(true);
  });

  it.each<[string, PartRef]>([
    ["the menu", { kind: "menu" }],
    ["the navigation", { kind: "site", section: "navigation" }],
    ["the look of the site", { kind: "site", section: "appearance" }],
    ["every setting of the site", { kind: "site" }],
    ["a theme", { kind: "theme", id: "own-dark" }],
    ["a file", { kind: "file", path: "gitpagedocs/config.json" }],
  ])("is not %s, which is seen in the menu as well, or in no page", (_, ref) => {
    expect(isPartOfPage(ref)).toBe(false);
  });
});
