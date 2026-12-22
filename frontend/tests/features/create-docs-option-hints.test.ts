import { describe, expect, it } from "vitest";
import { formHints } from "@/page-slices/create-docs/model/hints";
import type { PartRef } from "@/page-slices/create-docs/model/parts";
import type { JsonObject, Project } from "@/page-slices/create-docs/model/project";
import { writtenSiteDefaults } from "@/page-slices/create-docs/model/site-sections";
import { official } from "./create-docs-fixtures";

const siteDefaults = writtenSiteDefaults();
const hints = (files: Project, ref: PartRef) => formHints({ files, ref, themes: [], siteDefaults, language: "en", pageName: id => `Page #${id}` });

describe("what the form of a part of the settings may be given", () => {
  const footer = hints(official(), { kind: "site", section: "footer" });
  const header = hints(official(), { kind: "site", section: "header" });
  const whole = hints(official(), { kind: "site" });

  it("is the settings of that part alone, each with what a site starts it as", () => {
    expect(Object.keys(footer.options([], {})).sort()).toEqual(["footerDateCustom", "footerDateMode", "footerEnabled", "footerLinkName", "footerLinkUrl"]);
    expect(footer.options([], {}).footerEnabled).toBe(siteDefaults.footerEnabled);
    expect(Object.keys(header.options([], {}))).toContain("headerName");
    expect(Object.keys(header.options([], {}))).not.toContain("footerEnabled");
    expect(Object.keys(whole.options([], {}))).toContain("footerEnabled");
  });

  it("is the icons of that part alone, among the icons", () => {
    const icons = header.options(["icons"], {});
    expect(Object.keys(icons)).toContain("themeSelector");
    expect(Object.keys(icons)).not.toContain("navMenuOpen");
    expect(Object.keys(whole.options(["icons"], {}))).toEqual(expect.arrayContaining(["themeSelector", "navMenuOpen", "defaults"]));
  });

  it("gives an icon what every icon shares, besides its own drawing", () => {
    const icon = header.options(["icons", "themeSelector"], {});
    const shared = (siteDefaults.icons as JsonObject).defaults as JsonObject;
    expect(Object.keys(icon)).toEqual(expect.arrayContaining(["tag", ...Object.keys(shared)]));
    expect(icon.tag).toBe(((siteDefaults.icons as JsonObject).themeSelector as JsonObject).tag);
    // What the icons share is given nothing of one icon.
    expect(Object.keys(whole.options(["icons", "defaults"], {}))).not.toContain("tag");
  });

  it("chooses how the date of the footer is written from the ways a site has", () => {
    expect(footer.choices(["footerDateMode"], {})?.map(choice => choice.id)).toEqual(["browser", "year", "custom"]);
  });
});

describe("what the form of a container may be given", () => {
  const text = hints(official(), { kind: "container", type: "md", id: 1 });
  const video = hints(official(), { kind: "container", type: "video", id: 1 });

  it("is every option a route takes: its pages, the way back to the top, its place among the types and who may open it", () => {
    const options = text.options([], {});
    expect(Object.keys(options)).toEqual(expect.arrayContaining(["pagination", "backToTop", "hierarchyPage", "authorization", "titleDarkCss", "descriptionLightCss"]));
    expect(options.pagination).toMatchObject({ items: [] });
    expect(Object.keys(options.hierarchyPage as JsonObject)).toHaveLength(11);
  });

  it("is the options of its type besides: the guide and the markers of a text", () => {
    expect(Object.keys(text.options([], {}))).toEqual(expect.arrayContaining(["routeGuideBrandAlignment", "routeGuideTags", "markdownMarkers"]));
    expect(Object.keys(video.options([], {}))).not.toContain("markdownMarkers");
  });

  it("chooses where its pages and its controls stand from the places they have", () => {
    expect(text.choices(["pagination", "placement"], {})?.map(choice => choice.id)).toEqual(["top", "bottom", "both"]);
    expect(text.choices(["pagination", "display"], {})?.map(choice => choice.id)).toEqual(["icon", "text"]);
    expect(text.choices(["backToTop", "alignment"], {})?.map(choice => choice.id)).toEqual(["left", "center", "right"]);
  });
});

describe("what the form of the menus may be given", () => {
  const menus = hints(official(), { kind: "menu" });

  it("is the order of the menus, by the type of what each opens, as every site starts it", () => {
    const { hierarchyMenu, ...others } = menus.options([], {});
    expect(others).toEqual({});
    expect(hierarchyMenu).toMatchObject({ home: 0, md: 1, links: 10 });
    expect(Object.keys(hierarchyMenu as JsonObject)).toHaveLength(11);
    // What is offered is a copy: changing it changes nothing a site starts with.
    expect(menus.options([], {}).hierarchyMenu).not.toBe(hierarchyMenu);
  });

  it("is the items under an item, and its text in the languages it lacks", () => {
    expect(Object.keys(menus.options(["menusHeaderMd", 0], {}))).toEqual(expect.arrayContaining(["submenus", "en", "pt", "es"]));
    expect(menus.nesting(["menusHeaderMd"])).toBe("submenus");
    expect(menus.nesting(["menusHeaderMd", 0, "submenus"])).toBe("submenus");
    expect(menus.written(["menusHeaderMd", 0, "en", "pathClick"])).toBe(true);
    expect(menus.written(["menusHeaderMd", 0, "en", "title"])).toBe(false);
  });
});
