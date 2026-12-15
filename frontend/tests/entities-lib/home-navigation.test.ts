import { describe, expect, it } from "vitest";
import { resolveHomeEmbedUrl } from "@/entities/docs/lib/home/home-embed-url";
import { loadHomeDocument } from "@/entities/docs/lib/home/load-home-document";
import { parseHomeConfig } from "@/entities/docs/lib/home/parse-home-config";

const FOLDER = "docs/en/home";
const resolveUrl = (path: string) => (/^https?:/.test(path) ? path : `https://files.example.com/${path}`);

function load(name: string, text: string) {
  return loadHomeDocument(`${FOLDER}/${name}`, async (path) => (path === `${FOLDER}/${name}` ? text : null), resolveUrl, resolveHomeEmbedUrl);
}

const loadJson = (config: unknown) => load("home.json", JSON.stringify(config));

const PREVIOUS = { label: "Overview", route: 2 };
const NEXT = { label: "Community", url: "https://example.com/community", icon: "FiUsers", lightCss: "color: black;" };

describe("cover navigation", () => {
  it("is absent from a cover that does not ask for it", () => {
    const config = parseHomeConfig({});

    expect(config.navigation).toBeUndefined();
    expect(config.issues).toEqual([]);
  });

  it("goes to a page or to a web address, at the bottom and to the right, as icons, unless the cover says otherwise", () => {
    const { navigation, issues } = parseHomeConfig({ navigation: { previous: PREVIOUS, next: NEXT } });

    expect(navigation).toEqual({
      alignment: "right",
      placement: "bottom",
      display: "icon",
      previous: { label: "Overview", route: 2, style: "primary", open: "direct" },
      next: { label: "Community", url: "https://example.com/community", style: "primary", open: "newTab", icon: "FiUsers", lightCss: "color: black;" },
    });
    expect(issues).toEqual([]);
  });

  it("reads where it stands, how it is aligned, what it shows and its own CSS", () => {
    const { navigation, issues } = parseHomeConfig({
      navigation: { alignment: "between", placement: "both", display: "both", iconSize: "1.4rem", css: "gap: 2rem;", darkCss: "color: white;", next: { label: "Start", route: 1, newTab: true } },
    });

    expect(navigation).toEqual({
      alignment: "between",
      placement: "both",
      display: "both",
      iconSize: "1.4rem",
      css: "gap: 2rem;",
      darkCss: "color: white;",
      next: { label: "Start", route: 1, style: "primary", open: "newTab" },
    });
    expect(issues).toEqual([]);
  });

  it.each([
    ["is not an object", "next", ['"navigation" must be an object']],
    ["goes nowhere", {}, ['"navigation" needs a "previous" or a "next"']],
    ["has a link without a text", { next: { route: 1 } }, ['"navigation.next.label" is required: the text of the action', '"navigation" needs a "previous" or a "next"']],
    ["has a link with two destinations", { previous: { label: "Back", route: 1, url: "https://example.com" } }, ['"navigation.previous" must say where it goes as "route" or as "url", one of the two', '"navigation" needs a "previous" or a "next"']],
  ])("is left out when it %s", (_name, navigation, issues) => {
    const config = parseHomeConfig({ navigation });

    expect(config.navigation).toBeUndefined();
    expect(config.issues).toEqual(issues);
  });

  it("keeps its defaults and says which values are wrong", () => {
    const { navigation, issues } = parseHomeConfig({ navigation: { alignment: "middle", placement: "side", display: "words", next: { label: "Start", route: 1 } } });

    expect(navigation).toMatchObject({ alignment: "right", placement: "bottom", display: "icon" });
    expect(issues).toEqual([
      '"navigation.alignment" must be one of left, center, right, between',
      '"navigation.placement" must be one of top, bottom, both',
      '"navigation.display" must be one of icon, text, both',
    ]);
  });

  it("loads the same navigation from JSON and from XML", async () => {
    const expected = {
      alignment: "between",
      placement: "top",
      display: "text",
      previous: { label: "Overview", route: 2, style: "primary", open: "direct" },
      next: { label: "Community", url: "https://example.com/community", style: "primary", open: "newTab", icon: "FiUsers" },
    };
    const json = await loadJson({ navigation: { alignment: "between", placement: "top", display: "text", previous: PREVIOUS, next: { label: "Community", url: "https://example.com/community", icon: "FiUsers" } } });
    const xml = await load(
      "home.xml",
      '<home><navigation alignment="between" placement="top" display="text"><previous label="Overview" route="2"/><next label="Community" url="https://example.com/community" icon="FiUsers"/></navigation></home>',
    );

    expect(json.navigation).toEqual(expected);
    expect(xml.navigation).toEqual(expected);
    expect([...json.issues, ...xml.issues]).toEqual([]);
  });

  it("drops a link that goes somewhere that is not a web address, and the navigation when nothing is left", async () => {
    const one = await loadJson({ navigation: { previous: PREVIOUS, next: { label: "Run", url: "javascript:alert(1)" } } });
    const none = await loadJson({ navigation: { next: { label: "Run", url: "javascript:alert(1)" } } });

    expect(one.navigation).toMatchObject({ previous: { label: "Overview", route: 2 } });
    expect(one.navigation?.next).toBeUndefined();
    expect(one.issues).toEqual(['home.json: "navigation.next.url" must be an http or https address']);
    expect(none.navigation).toBeUndefined();
    expect(none.issues).toEqual(['home.json: "navigation.next.url" must be an http or https address']);
  });
});
