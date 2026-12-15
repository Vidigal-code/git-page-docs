import { describe, expect, it } from "vitest";
import { resolveHomeEmbedUrl } from "@/entities/docs/lib/home/home-embed-url";
import { loadHomeDocument } from "@/entities/docs/lib/home/load-home-document";
import { parseHomeConfig } from "@/entities/docs/lib/home/parse-home-config";

const FOLDER = "docs/en/home";
const SITE = "https://example.com";

function load(name: string, text: string) {
  return loadHomeDocument(`${FOLDER}/${name}`, async (path) => (path === `${FOLDER}/${name}` ? text : null), (path) => path, resolveHomeEmbedUrl);
}

const opensOf = (actions: unknown[]) => {
  const config = parseHomeConfig({ motion: false, actions });
  return { opens: config.actions.map((action) => action.open), issues: config.issues };
};

describe("how a link of a cover opens", () => {
  it("shows a page in place and opens a web address in a new tab, unless the link says otherwise", () => {
    expect(opensOf([{ label: "Page", route: 1 }, { label: "Site", url: SITE }])).toEqual({ opens: ["direct", "newTab"], issues: [] });
  });

  it.each([
    ["direct", "direct"],
    ["sameTab", "sameTab"],
    ["newTab", "newTab"],
  ] as const)('opens a page as "%s" when the link asks for it', (open, expected) => {
    expect(opensOf([{ label: "Page", route: 1, open }])).toEqual({ opens: [expected], issues: [] });
  });

  it("opens a web address in the tab or in a new one", () => {
    expect(opensOf([{ label: "Here", url: SITE, open: "sameTab" }, { label: "There", url: SITE, open: "newTab" }])).toEqual({ opens: ["sameTab", "newTab"], issues: [] });
  });

  it("still reads newTab, and lets open win over it", () => {
    expect(opensOf([
      { label: "Beside", route: 1, newTab: true },
      { label: "In place", route: 1, newTab: false },
      { label: "Here", url: SITE, newTab: false },
      { label: "Both", route: 1, newTab: true, open: "sameTab" },
    ])).toEqual({ opens: ["newTab", "direct", "sameTab", "sameTab"], issues: [] });
  });

  it("reports a web address asked to open in place, and an unknown way of opening", () => {
    expect(opensOf([{ label: "Site", url: SITE, open: "direct" }, { label: "Page", route: 1, open: "popup" }])).toEqual({
      opens: ["newTab", "direct"],
      issues: [
        '"actions[0].open" is "direct" only for a "route": a "url" opens in "sameTab" or in "newTab"',
        '"actions[1].open" must be one of direct, sameTab, newTab',
      ],
    });
  });

  it("reads it for the links of the navigation, of a section and for a card", () => {
    const config = parseHomeConfig({
      motion: false,
      navigation: { next: { label: "Next", route: 2, open: "sameTab" } },
      sections: [
        { type: "links", links: [{ label: "Guide", route: 3, open: "newTab" }] },
        { type: "cards", cards: [{ title: "Start", route: 1 }, { title: "Site", url: SITE, open: "sameTab" }, { title: "Plain" }] },
      ],
    });
    const [links, cards] = config.sections;

    expect(config.issues).toEqual([]);
    expect(config.navigation?.next?.open).toBe("sameTab");
    expect(links.type === "links" && links.links.map((link) => link.open)).toEqual(["newTab"]);
    expect(cards.type === "cards" && cards.cards.map((card) => card.open)).toEqual(["direct", "sameTab", "direct"]);
  });

  it("reads it from XML", async () => {
    const document = await load(
      "home.xml",
      `<home motion="false"><action label="Page" route="1" open="sameTab"/><action label="Site" url="${SITE}" open="sameTab"/><section type="cards"><card title="Start" route="1" open="newTab"/></section></home>`,
    );
    const [cards] = document.sections;

    expect(document.issues).toEqual([]);
    expect(document.actions.map((action) => action.open)).toEqual(["sameTab", "sameTab"]);
    expect(cards.type === "cards" && cards.cards.map((card) => card.open)).toEqual(["newTab"]);
  });
});
