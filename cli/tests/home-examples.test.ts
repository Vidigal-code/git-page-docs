import { describe, expect, it } from "vitest";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { HOME_CONFIG_FILE, HOME_EXAMPLES } from "../content/home-examples.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { HOME_ROUTE_METAS } from "../data/route-metas.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { buildVersionConfig } from "../builders/version-config-builder.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { HOME_DOCS } from "../content/home-docs.mjs";
import { loadHomeDocument } from "../../frontend/src/entities/docs/lib/home/load-home-document";
import { DEFAULT_HOME_SIDE_MARGIN } from "../../frontend/src/entities/docs/model/types/home";

const SITE_LANGUAGES = ["en", "pt", "es"] as const;
const VIDEO_FOLDER = "https://vidigal-code.github.io/git-page-docs/videos/";
/** The narration each site language hears; Spanish reads its captions over the English one. */
const NARRATION = { en: "en", pt: "pt", es: "en" } as const;
const COVER_ROUTE_ID = 100;
/** Space the cover keeps at its sides when it is opened on its own. */
const COVER_SIDE_MARGIN = { min: 24, max: 112, fluid: 6 };
const examples = HOME_EXAMPLES as Record<string, Record<string, string>>;
const metas = HOME_ROUTE_METAS as { id: number; titles: Record<string, string>; descriptions: Record<string, string> }[];

function load(site: string) {
  const folder = `docs/${site}/home`;
  const read = async (path: string) => examples[site][path.slice(folder.length + 1)] ?? null;
  return loadHomeDocument(`${folder}/${HOME_CONFIG_FILE}`, read, (path) => path, (_provider, url) => url);
}

describe("cover of the documentation", () => {
  it("is one JSON configuration in each language of the site", () => {
    expect(HOME_CONFIG_FILE).toBe("home.json");
    expect(Object.keys(examples).sort()).toEqual([...SITE_LANGUAGES].sort());
    for (const site of SITE_LANGUAGES) expect(Object.keys(examples[site])).toEqual(["home.json"]);
  });

  it.each(SITE_LANGUAGES)("%s: the configuration loads without problems and is a whole cover", async (site) => {
    const document = await load(site);
    const video = `${VIDEO_FOLDER}introduction-${NARRATION[site]}`;

    expect(document.issues).toEqual([]);
    expect(document.title).toBe("GitPageDocs");
    for (const text of [document.eyebrow, document.subtitle, document.introduction]) expect(text).toBeTruthy();
    expect(document.command).toBe("npx @gitpagedocs/cli");
    expect(document.motion.enabled).toBe(true);
    expect(document.actions.map(({ route, url, style, open }) => ({ route, url, style, open }))).toEqual([
      { route: 1, url: undefined, style: "primary", open: "direct" },
      { route: 2, url: undefined, style: "secondary", open: "direct" },
      { route: undefined, url: "https://github.com/Vidigal-code/git-page-docs", style: "secondary", open: "newTab" },
    ]);
    for (const action of document.actions) expect(action.label && action.icon).toBeTruthy();
    expect(document.video).toEqual({ url: `${video}.mp4`, title: expect.any(String), poster: `${video}.jpg`, captions: `${VIDEO_FOLDER}introduction-${site}.vtt` });
    expect(document.features).toHaveLength(4);
    for (const feature of document.features) expect(feature.title && feature.description && feature.icon).toBeTruthy();
  });

  it.each(SITE_LANGUAGES)("%s: has a section of cards that open pages and a section with a picture of the site", async (site) => {
    const { sections, issues } = await load(site);
    const [cards, images] = sections;

    expect(issues).toEqual([]);
    expect(sections.map((section) => section.type)).toEqual(["cards", "images"]);
    expect(cards.title && cards.text && images.title).toBeTruthy();
    expect(cards.type === "cards" && cards.cards.map(({ route, url, open }) => ({ route, url, open }))).toEqual([
      { route: 1, url: undefined, open: "direct" },
      { route: 2, url: undefined, open: "direct" },
      { route: 48, url: undefined, open: "direct" },
    ]);
    expect(images.type === "images" && images.images).toEqual([{ url: `${VIDEO_FOLDER}introduction-${NARRATION[site]}.jpg`, alt: expect.any(String), caption: expect.any(String) }]);
  });

  it.each(SITE_LANGUAGES)("%s: ends with a link forward to the first steps", async (site) => {
    const { navigation, issues } = await load(site);

    expect(issues).toEqual([]);
    expect(navigation).toEqual({ alignment: "right", placement: "bottom", display: "both", next: { label: expect.any(String), route: 1, style: "primary", open: "direct" } });
  });

  it.each(SITE_LANGUAGES)("%s: opened on its own, keeps more room at its sides than a cover that sets none", async (site) => {
    const { sideMargin, issues } = await load(site);

    expect(issues).toEqual([]);
    expect(sideMargin).toEqual(COVER_SIDE_MARGIN);
    for (const part of ["min", "max", "fluid"] as const) expect(sideMargin?.[part], part).toBeGreaterThan(DEFAULT_HOME_SIDE_MARGIN[part]);
  });

  it("writes each language in its own words", async () => {
    const introductions = await Promise.all(SITE_LANGUAGES.map(async (site) => (await load(site)).introduction));
    expect(new Set(introductions).size).toBe(SITE_LANGUAGES.length);
  });
});

describe("cover route", () => {
  it("is a single route, with a title and a description in every language", () => {
    expect(metas.map((meta) => meta.id)).toEqual([COVER_ROUTE_ID]);
    expect(metas[0].titles).toEqual({ pt: "Capa", en: "Cover", es: "Portada" });
    for (const site of SITE_LANGUAGES) expect(metas[0].descriptions[site]).toBeTruthy();
  });

  it("lists the cover in a version: route, menu and place in the page", () => {
    const config = buildVersionConfig("0.0.1");

    expect(config.routesHome.map((route: { id: number }) => route.id)).toEqual([COVER_ROUTE_ID]);
    expect(config.routesHome[0].path).toEqual({
      pt: "gitpagedocs/docs/versions/0.0.1/pt/home/home.json",
      en: "gitpagedocs/docs/versions/0.0.1/en/home/home.json",
      es: "gitpagedocs/docs/versions/0.0.1/es/home/home.json",
    });
    // The cover has its own title and is already as tall as the screen.
    expect(config.routesHome[0]).toMatchObject({ fullscreenEnabled: false });
    expect(config.menusHeaderHome.map((menu: { id: number }) => menu.id)).toEqual([COVER_ROUTE_ID]);
    expect(config.menusHeaderHome[0].en).toEqual({ title: "Cover", pathClick: "page:100" });
    expect(config.hierarchyPage.home).toBe(0);
    expect(config.hierarchyMenu.home).toBe(0);
  });
});

describe("cover guide", () => {
  it.each(SITE_LANGUAGES)("%s: explains the route, the configuration, its formats and every part of the cover", (site) => {
    const guide = (HOME_DOCS as Record<string, string>)[site];

    for (const text of ["routesHome", "menusHeaderHome", "?only=home", "eyebrow", "introduction", "command", "motion", "actions", "route", "video", "poster", "captions", "features", "<home", ".config.ts", "image", "alt", "align", "mediaPosition", "fullHeight", "sections", "cards", "links", "<section", "<card", "navigation", "previous", "placement", "between", "iconSize", "<navigation", "homeNavigation", "provider", "iframe", "homeAudio", "<audio", "<motion", "stagger", "hoverLift", "pressScale"]) {
      expect(guide, text).toContain(text);
    }
  });

  it.each(SITE_LANGUAGES)("%s: says how much room the generated cover keeps at its sides", (site) => {
    expect((HOME_DOCS as Record<string, string>)[site]).toContain('`{ "min": 24, "max": 112, "fluid": 6 }`');
  });
});
