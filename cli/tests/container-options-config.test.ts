import { describe, expect, it } from "vitest";
import { ROUTE_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { buildRootConfig } from "../builders/root-config-builder.mjs";

type Guides = Record<string, string>;
interface MenuItem { id: number; submenus?: MenuItem[] }
interface VersionConfig {
  routesMd: { id: number; title: Record<string, string>; path: Record<string, string> }[];
  menusHeaderMd: MenuItem[];
}

const LANGUAGES = ["en", "pt", "es"] as const;
const PAGES = { containerOptions: 56, documentationStudio: 57 } as const;

const ACTIONS = {
  alignment: "right",
  controls: { copy: true, download: true, openAlone: true, fullscreen: true },
  icons: { copy: "FiCopy", copied: "FiCheck", download: "FiDownload", openAlone: "FiExternalLink", fullscreen: "MdFullscreen" },
  iconSize: "1.2rem",
};
const BUTTONS = { enabled: true, alignment: "center", placement: "bottom" };

/** The row of a table that explains each option. */
const ACTION_ROWS = ["| `alignment` |", "| `controls.copy`,", "| `icons.copy`,", "| `iconSize` |"];
const BUTTON_ROWS = ["| `label` |", "| `icon` / `iconPosition` |", "| `style` |", "| `route` |", "| `anchor` |", "| `url` |", "| `open` |", "| `enabled` |", "| `placement` |"];
/** What a container of each type reads of its route. */
const ROUTE_ROWS = ["| `fullscreenEnabled` |", "| `pagination` |", "| `layout` |", "| `container` |", "| `browseAll` |", "| `editable` |"];
const THEME_ROWS = ["| `colors` |", "| `typography` |", "| `components.card` |", "| `components.checkbox` |", "| `animations` |", "| `effect` |", "| `duration` / `delay` |", "| `distance` |", "| `ease` |", "| `at` |", "| `x`, `y` |", "| `rotate` |", "| `scale` |", "| `opacity` |"];

const { buildVersionConfig } = await import(new URL("../builders/version-config-builder.mjs", import.meta.url).href) as { buildVersionConfig(version: string): VersionConfig };
const { DOCS } = await import(new URL("../content/docs.mjs", import.meta.url).href) as { DOCS: Record<string, Guides> };

const menuIds = (items: MenuItem[]): number[] => items.flatMap((item) => [item.id, ...menuIds(item.submenus ?? [])]);

describe("what a site starts with", () => {
  it("offers the four actions of a container at its right, with their icons", () => {
    expect(buildRootConfig().site.containerActions).toEqual(ACTIONS);
  });

  it("stands the buttons of an author at the center, under the content", () => {
    expect(buildRootConfig().site.containerButtons).toEqual(BUTTONS);
  });
});

describe.each(Object.entries(PAGES))("the page %s", (key, id) => {
  const config = buildVersionConfig("0.0.60");

  it("has a title and a file in every language, and a place in the menu", () => {
    const route = config.routesMd.find((candidate) => candidate.id === id);
    for (const language of LANGUAGES) {
      expect(route?.title[language], language).toBeTruthy();
      expect(route?.path[language], language).toMatch(new RegExp(String.raw`/${language}/md/[a-z-]+\.md$`));
      expect(DOCS[language][key], language).toMatch(/^# \S/);
    }
    expect(menuIds(config.menusHeaderMd)).toContain(id);
  });
});

describe.each(LANGUAGES)("the documentation in %s", (language) => {
  const guides = DOCS[language];

  it("explains what is done with a container, for the site and for a route", () => {
    const guide = guides.containerOptions;
    expect(guide).toContain(JSON.stringify({ site: { containerActions: ACTIONS } }, null, 2));
    expect(guide).toContain('"actions": {');
    for (const row of [...ACTION_ROWS, ...ROUTE_ROWS]) expect(guide, row).toContain(row);
    for (const collection of ROUTE_LIST_KEYS) expect(guide, collection).toContain(`\`${collection}\``);
  });

  it("explains the buttons an author puts on a container", () => {
    const guide = guides.containerOptions;
    expect(guide).toContain(JSON.stringify({ site: { containerButtons: BUTTONS } }, null, 2));
    expect(guide).toContain('"buttons": {');
    for (const row of BUTTON_ROWS) expect(guide, row).toContain(row);
    for (const open of ["direct", "sameTab", "newTab", "inPage"]) expect(guide, open).toContain(`\`${open}\``);
  });

  it("explains Previous and Next, and lists the three groups among the settings of the site", () => {
    const guide = guides.configuration;
    expect(guide).toContain('"documentNavigation": { "enabled": true, "position": "center", "display": "icon" }');
    for (const key of ["containerActions", "containerButtons", "documentNavigation"]) expect(guide, key).toMatch(new RegExp(String.raw`\| \`${key}\` \|`));
  });

  it("explains every group of a theme and a movement written frame by frame", () => {
    for (const row of THEME_ROWS) expect(guides.themes, row).toContain(row);
  });

  it("explains how a page links to another document of the site", () => {
    expect(guides.navigation).toContain("(themes.md)");
  });
});
