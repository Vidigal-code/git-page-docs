import { describe, expect, it } from "vitest";
import { resolveHomeEmbedUrl } from "@/entities/docs/lib/home/home-embed-url";
import { loadHomeDocument } from "@/entities/docs/lib/home/load-home-document";
import { MAX_HOME_SECTIONS, MAX_HOME_SECTION_ENTRIES } from "@/entities/docs/lib/home/home-section-reader";
import { parseHomeConfig } from "@/entities/docs/lib/home/parse-home-config";

const FOLDER = "docs/en/home";
const FILES = `https://files.example.com/${FOLDER}`;
const resolveUrl = (path: string) => (/^https?:/.test(path) ? path : `https://files.example.com/${path}`);

function load(name: string, text: string, resolve = resolveUrl) {
  return loadHomeDocument(`${FOLDER}/${name}`, async (path) => (path === `${FOLDER}/${name}` ? text : null), resolve, resolveHomeEmbedUrl);
}

const loadJson = (config: unknown) => load("home.json", JSON.stringify(config));

const SECTIONS = [
  { type: "text", title: "Why", text: "Because it is simple.", darkCss: "color: white;" },
  { type: "images", title: "Screens", images: [{ file: "shots/one.png", alt: "The first screen", caption: "One" }, { url: "https://cdn.example.com/two.png", alt: "The second screen" }] },
  { type: "video", title: "Tour", video: { file: "tour.mp4", poster: "tour.jpg" } },
  { type: "links", title: "More", links: [{ label: "Guide", route: 3 }, { label: "Site", url: "https://example.com", style: "secondary" }] },
  {
    type: "cards",
    cards: [
      { title: "Start", description: "The first steps.", icon: "FiPlay", image: "cards/start.png", alt: "A terminal", route: 1 },
      { title: "Source", url: "https://github.com/me/project" },
      { title: "Plain" },
    ],
  },
];

const LOADED_SECTIONS = [
  { type: "text", title: "Why", text: "Because it is simple.", darkCss: "color: white;" },
  { type: "images", title: "Screens", images: [{ url: `${FILES}/shots/one.png`, alt: "The first screen", caption: "One" }, { url: "https://cdn.example.com/two.png", alt: "The second screen" }] },
  { type: "video", title: "Tour", video: { url: `${FILES}/tour.mp4`, poster: `${FILES}/tour.jpg` } },
  { type: "links", title: "More", links: [{ label: "Guide", route: 3, style: "primary", open: "direct" }, { label: "Site", url: "https://example.com", style: "secondary", open: "newTab" }] },
  {
    type: "cards",
    cards: [
      { title: "Start", description: "The first steps.", icon: "FiPlay", image: `${FILES}/cards/start.png`, alt: "A terminal", route: 1, open: "direct" },
      { title: "Source", url: "https://github.com/me/project", open: "newTab" },
      { title: "Plain", open: "direct" },
    ],
  },
];

describe("cover layout", () => {
  it("fills the screen, lets the cover choose its alignment and keeps the media after the introduction by default", () => {
    const config = parseHomeConfig({});

    expect(config).toMatchObject({ align: "auto", mediaPosition: "end", fullHeight: true, sections: [] });
    expect(config.issues).toEqual([]);
  });

  it("reads the alignment, the side of the media and the height the author chooses", () => {
    const config = parseHomeConfig({ align: "center", mediaPosition: "start", fullHeight: false });

    expect(config).toMatchObject({ align: "center", mediaPosition: "start", fullHeight: false });
    expect(config.issues).toEqual([]);
  });

  it("says which layout values are wrong and keeps the defaults", () => {
    const config = parseHomeConfig({ align: "left", mediaPosition: "top", fullHeight: "no" });

    expect(config).toMatchObject({ align: "auto", mediaPosition: "end", fullHeight: true });
    expect(config.issues).toEqual(['"align" must be one of auto, start, center, end', '"mediaPosition" must be one of end, start', '"fullHeight" must be true or false']);
  });
});

describe("cover image", () => {
  it("shows an image beside the introduction, from the folder of the configuration or from the web", async () => {
    const local = await loadJson({ image: { file: "hero.png", alt: "The site on a phone", caption: "On a phone" } });
    const remote = await loadJson({ image: { url: "https://cdn.example.com/hero.png", alt: "The site" } });

    expect(local.image).toEqual({ url: `${FILES}/hero.png`, alt: "The site on a phone", caption: "On a phone" });
    expect(remote.image).toEqual({ url: "https://cdn.example.com/hero.png", alt: "The site" });
    expect([...local.issues, ...remote.issues]).toEqual([]);
  });

  it.each([
    ["has no description", { file: "hero.png" }, '"image.alt" is required: what the image shows'],
    ["names no file", { alt: "The site" }, '"image" must name its file as "file" or as "url", one of the two'],
    ["names two files", { file: "hero.png", url: "https://cdn.example.com/hero.png", alt: "The site" }, '"image" must name its file as "file" or as "url", one of the two'],
    ["is outside the folder", { file: "../hero.png", alt: "The site" }, '"image.file" must name a file in the folder of the configuration or a web address'],
    ["is not a web address", { url: "data:image/png;base64,AAAA", alt: "The site" }, '"image.url" must be an http or https address'],
  ])("refuses an image that %s", async (_name, image, issue) => {
    const document = await loadJson({ image });

    expect(document.image).toBeUndefined();
    expect(document.issues).toEqual([`home.json: ${issue}`]);
  });
});

describe("cover sections", () => {
  it("loads a text, images, a video, links and cards, in the order they are written", async () => {
    const document = await loadJson({ sections: SECTIONS });

    expect(document.sections).toEqual(LOADED_SECTIONS);
    expect(document.issues).toEqual([]);
  });

  it("loads the same sections from XML", async () => {
    const xml = `<home>
  <section type="text" title="Why" darkCss="color: white;"><text>Because it is simple.</text></section>
  <section type="images" title="Screens">
    <image file="shots/one.png" alt="The first screen" caption="One"/>
    <image url="https://cdn.example.com/two.png" alt="The second screen"/>
  </section>
  <section type="video" title="Tour"><video file="tour.mp4" poster="tour.jpg"/></section>
  <section type="links" title="More">
    <link label="Guide" route="3"/>
    <link label="Site" url="https://example.com" style="secondary"/>
  </section>
  <section type="cards">
    <card title="Start" icon="FiPlay" image="cards/start.png" alt="A terminal" route="1"><description>The first steps.</description></card>
    <card title="Source" url="https://github.com/me/project"/>
    <card title="Plain"/>
  </section>
</home>`;
    const document = await load("home.xml", xml);

    expect(document.sections).toEqual(LOADED_SECTIONS);
    expect(document.issues).toEqual([]);
  });

  it("loads the hero image and the layout from XML", async () => {
    const document = await load("home.xml", '<home align="center" mediaPosition="start" fullHeight="false"><image file="hero.png" alt="The site"/></home>');

    expect(document).toMatchObject({ align: "center", mediaPosition: "start", fullHeight: false, image: { url: `${FILES}/hero.png`, alt: "The site" } });
    expect(document.issues).toEqual([]);
  });

  it.each([
    ["of an unknown type", { type: "carousel" }, '"sections[0].type" must be one of text, images, video, audio, links, cards'],
    ["without a type", { title: "Why" }, '"sections[0].type" must be one of text, images, video, audio, links, cards'],
    ["that is not an object", "text", '"sections[0]" must be an object'],
    ["of text without a title or a text", { type: "text" }, '"sections[0]" needs a "title" or a "text"'],
    ["of images without one", { type: "images", images: [] }, '"sections[0].images" needs at least one entry'],
    ["of links without one", { type: "links" }, '"sections[0].links" needs at least one entry'],
    ["of cards without one", { type: "cards", cards: [] }, '"sections[0].cards" needs at least one entry'],
    ["of video without one", { type: "video" }, '"sections[0].video" is required'],
  ])("drops a section %s and says why", async (_name, section, issue) => {
    const document = await loadJson({ sections: [section, { type: "text", title: "Kept" }] });

    expect(document.sections).toEqual([{ type: "text", title: "Kept" }]);
    expect(document.issues).toEqual([`home.json: ${issue}`]);
  });

  it("keeps the entries that are right when another of the same section is wrong", async () => {
    const document = await loadJson({
      sections: [
        { type: "images", images: [{ file: "one.png" }, { file: "two.png", alt: "Two" }] },
        { type: "links", links: [{ label: "Bad", url: "javascript:alert(1)" }, { label: "Good", route: 2 }] },
        { type: "cards", cards: [{ description: "No title" }, { title: "Both", route: 1, url: "https://example.com" }, { title: "Outside", image: "../x.png" }] },
      ],
    });

    expect(document.sections).toEqual([
      { type: "images", images: [{ url: `${FILES}/two.png`, alt: "Two" }] },
      { type: "links", links: [{ label: "Good", route: 2, style: "primary", open: "direct" }] },
      { type: "cards", cards: [{ title: "Outside", open: "direct" }] },
    ]);
    expect(document.issues).toEqual([
      'home.json: "sections[0].images[0].alt" is required: what the image shows',
      'home.json: "sections[2].cards[0].title" is required',
      'home.json: "sections[2].cards[1]" goes to a "route" or to a "url", not to both',
      'home.json: "sections[1].links[0].url" must be an http or https address',
      'home.json: "sections[2].cards[2].image" must name a file in the folder of the configuration or a web address',
    ]);
  });

  it("refuses a card that goes somewhere that is not a web address", async () => {
    const document = await loadJson({ sections: [{ type: "cards", cards: [{ title: "Run", url: "javascript:alert(1)" }, { title: "Ok" }] }] });

    expect(document.sections).toEqual([{ type: "cards", cards: [{ title: "Ok", open: "direct" }] }]);
    expect(document.issues).toEqual(['home.json: "sections[0].cards[0].url" must be an http or https address']);
  });

  it("keeps the first sections and the first entries of a section when there are too many", async () => {
    const many = Array.from({ length: MAX_HOME_SECTIONS + 2 }, (_, index) => ({ type: "text", title: `Section ${index}` }));
    const links = Array.from({ length: MAX_HOME_SECTION_ENTRIES + 1 }, (_, index) => ({ label: `Link ${index}`, route: index }));
    const sections = await loadJson({ sections: many });
    const entries = await loadJson({ sections: [{ type: "links", links }] });

    expect(sections.sections).toHaveLength(MAX_HOME_SECTIONS);
    expect(sections.issues).toEqual([`home.json: "sections" keeps its first ${MAX_HOME_SECTIONS} entries`]);
    expect(entries.sections[0]).toMatchObject({ type: "links" });
    expect(entries.issues).toEqual([`home.json: "sections[0].links" keeps its first ${MAX_HOME_SECTION_ENTRIES} entries`]);
  });
});
