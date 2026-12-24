import { describe, expect, it } from "vitest";
import { prepareMarkdownGuide } from "@/entities/docs/markdown";

const TEXT = '<h1 id="start">Start</h1><p>Words</p>';

describe("the guide of a text", () => {
  it("is prepared once for the text a route shows, from wherever it is asked for", () => {
    const route = { id: 1, routeGuideBrand: true, routeGuideTags: ["h1", "p"] };
    const guide = prepareMarkdownGuide(TEXT, route);
    expect(guide.headings.map(({ text }) => text)).toEqual(["Start", "Words"]);
    expect(prepareMarkdownGuide(TEXT, route)).toBe(guide);
  });

  it("is not prepared again when the documentation is read again and says the same", () => {
    const route = { id: 2, routeGuideBrand: true, routeGuideTags: ["h1", "p"], routeGuideSpecificBrand: ["start"] };
    expect(prepareMarkdownGuide(TEXT, structuredClone(route))).toBe(prepareMarkdownGuide(TEXT, route));
  });

  it("keeps the guides of the texts a page shows at once, and lets go of the older ones", () => {
    const route = { id: 3, routeGuideBrand: true, routeGuideTags: ["h2"] };
    const textOf = (block: number): string => `<h2 id="b${block}">Block ${block}</h2>`;
    const first = prepareMarkdownGuide(textOf(0), route);
    for (let block = 1; block < 12; block++) prepareMarkdownGuide(textOf(block), route);
    expect(prepareMarkdownGuide(textOf(0), route)).toBe(first);
    for (let block = 100; block < 200; block++) prepareMarkdownGuide(textOf(block), route);
    expect(prepareMarkdownGuide(textOf(0), route)).not.toBe(first);
    expect(prepareMarkdownGuide(textOf(0), route)).toEqual(first);
  });

  it("is the one of the text and of the route it is asked for", () => {
    const route = { id: 1, routeGuideBrand: true, routeGuideTags: ["h1"] };
    expect(prepareMarkdownGuide(TEXT, route).headings.map(({ text }) => text)).toEqual(["Start"]);
    expect(prepareMarkdownGuide('<h1 id="other">Other</h1>', route).headings.map(({ text }) => text)).toEqual(["Other"]);
    expect(prepareMarkdownGuide(TEXT, { ...route, routeGuideTags: ["p"] }).headings.map(({ text }) => text)).toEqual(["Words"]);
    expect(prepareMarkdownGuide(TEXT, {}).headings).toEqual([]);
  });
});
