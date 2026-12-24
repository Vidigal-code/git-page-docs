import { describe, expect, it } from "vitest";
import {
  DEFAULT_JSON_CONTEXT_SETTINGS,
  JSON_CONTEXT_DIRECTORY,
  JSON_CONTEXT_VIEWS,
  buildJsonContext,
  isJsonContextFileName,
  isJsonContextPath,
  jsonContextPath,
  readJsonContextSettings,
  writeJsonContexts,
  type JsonContextDocument,
  type JsonContextPage,
  type JsonContextSettings,
  type JsonContextSource,
} from "../src/json-context";

const VERSION = "gitpagedocs/docs/versions/2.0.0";
const SITE_ADDRESS = "https://docs.example.com/orbit/";
const inLanguage = (language: string, file: string): string => `${VERSION}/${language}/${file}`;
const localized = (file: string): Record<string, string> => ({ en: inLanguage("en", file), pt: inLanguage("pt", file) });

const siteConfig = {
  site: {
    name: "Orbit",
    defaultLanguage: "en",
    languages: { en: { enabled: true }, pt: true, es: { enabled: false } },
    projectLink: "https://example.com/orbit",
    rendering: SITE_ADDRESS,
  },
  versionControl: {
    versions: [
      { id: "2.0.0", path: `${VERSION}/config.json` },
      { id: "1.0.0", path: "gitpagedocs/docs/versions/1.0.0/config.json" },
    ],
  },
};

const versionConfig = {
  routeDefaults: { titleIsVisible: true },
  routesMd: [
    { id: 1, title: { en: "Start", pt: "Início" }, description: { en: "First steps", pt: "Primeiros passos" }, path: localized("md/start.md") },
    { id: 2, title: { en: "Team notes" }, path: localized("md/team.md"), authorization: { accessKeyId: "team" } },
  ],
  routesSourceViewer: [{ id: 3, title: { en: "Source" }, sourceViewer: true, sourceViewerPath: "https://example.com/orbit/tree/main" }],
  routesHtml: [
    { id: 4, title: { en: "Widget" }, path: localized("html/widget.html") },
    { id: 5, title: { en: "Outside" }, url: { en: "https://example.com/outside" } },
  ],
  routesVideo: [{ id: 6, title: { en: "Tour" }, video: { videoType: { en: "youtube" }, pathVideo: { en: "https://www.youtube.com/watch?v=abc" } } }],
  routesAudio: [{ id: 7, title: { en: "Podcast" }, audio: { audioType: { en: "mp3" }, pathAudio: { en: `${VERSION}/en/audio/talk.mp3` } } }],
  routesPdf: [{ id: 8, title: { en: "Manual" }, pdf: { pathPdf: { en: `${VERSION}/en/pdfs/manual.pdf` } } }],
  routesMmd: [
    { id: 9, title: { en: "Flow" }, path: localized("mmd/flow.mmd") },
    { id: 10, title: { en: "Checkout" }, path: localized("mmd/checkout.json") },
  ],
  routesCode: [{ id: 11, title: { en: "Sum" }, path: localized("code/sum.json") }],
  routesDownloads: [{ id: 12, title: { en: "Files" }, path: localized("downloads/downloads.json") }],
  routesHome: [{ id: 13, title: { en: "Cover" }, path: localized("home/home.json") }],
  routesLinks: [{ id: 14, title: { en: "Useful" }, path: localized("links/links.xml") }],
  pages: [{ id: 30, blocks: [{ id: "a", type: "md", routeId: 1 }, { id: "b", type: "video", routeId: 6 }] }],
  menusHeaderMd: [
    {
      id: 100,
      en: { title: "Guides", pathClick: inLanguage("en", "md/start.md") },
      pt: { title: "Guias", pathClick: inLanguage("pt", "md/start.md") },
      submenus: [{ id: 2, en: { title: "Team notes", pathClick: inLanguage("en", "md/team.md") } }],
    },
  ],
  menusHeaderHtml: [{ id: 5, en: { title: "Outside", pathClick: "url:https://example.com/outside" } }],
  menusHeaderVideo: [{ id: 6, en: { title: "Tour", pathClick: "page:6" } }],
  menusHeaderHome: [{ id: 13, en: { title: "Cover", pathClick: "page:13" } }],
  hierarchyMenu: { home: 0, md: 1, html: 2, video: 3 },
};

const LAYOUTS_INDEX = {
  layouts: [
    { id: "night", name: "Night", author: "Someone", file: "templates/night.json", preview: "A dark one", mode: "dark", colors: { primary: "#ffffff" } },
    { id: "day" },
    { name: "Nameless" },
  ],
};

const START_EN = [
  "# Start",
  "",
  "Read the [guide](https://example.com/guide) and the [next page](./next.md).",
  "![Logo](https://example.com/logo.png)",
  "More at https://example.com/more.",
].join("\n");

function siteFiles(): Record<string, string> {
  return {
    "gitpagedocs/config.json": JSON.stringify(siteConfig),
    [`${VERSION}/config.json`]: JSON.stringify(versionConfig),
    "gitpagedocs/docs/versions/1.0.0/config.json": JSON.stringify({ routesMd: [{ id: 1, title: { en: "Old start" }, path: { en: "gitpagedocs/docs/versions/1.0.0/en/md/start.md" } }] }),
    "gitpagedocs/docs/versions/1.0.0/en/md/start.md": "# Old start",
    [inLanguage("en", "md/start.md")]: START_EN,
    [inLanguage("pt", "md/start.md")]: "# Início\n\nLeia o [guia](https://example.com/guia).",
    [inLanguage("en", "md/team.md")]: "# Team notes\n\nOnly for the team.",
    [inLanguage("en", "html/widget.html")]: '<p>Open <a href="https://example.com/widget">the widget</a>.</p><img src="https://example.com/shot.png" alt="Shot">',
    [inLanguage("en", "mmd/flow.mmd")]: "flowchart LR\n  A --> B",
    [inLanguage("en", "mmd/checkout.json")]: JSON.stringify({ title: "Checkout", diagram: "checkout.mmd" }),
    [inLanguage("en", "mmd/checkout.mmd")]: "flowchart TD\n  Cart --> Paid",
    [inLanguage("en", "code/sum.json")]: JSON.stringify({ title: "Sum", file: "sum.py", output: "6\n" }),
    [inLanguage("en", "code/sum.py")]: "print(sum(range(4)))",
    [inLanguage("en", "downloads/downloads.json")]: JSON.stringify({ title: "Files", items: [{ title: "Notes", file: "notes.txt" }, { title: "Kit", url: "https://example.com/kit.zip" }] }),
    [inLanguage("en", "home/home.json")]: JSON.stringify({ title: "Orbit", video: { url: "https://example.com/intro.mp4" }, actions: [{ label: "GitHub", url: "https://example.com/orbit" }] }),
    [inLanguage("en", "links/links.xml")]: "<links><title>Useful</title><items><item><title>Site</title><url>https://example.com/site</url></item></items></links>",
  };
}

function reader(files: Record<string, string>): (path: string) => Promise<string | null> {
  return async (path) => files[path] ?? null;
}

async function contextOf(language: string, settings: Partial<JsonContextSettings> = {}, files = siteFiles(), source: Partial<JsonContextSource> = {}): Promise<JsonContextDocument> {
  return buildJsonContext(
    { site: siteConfig, version: { id: "2.0.0", path: `${VERSION}/config.json`, config: versionConfig }, language, readText: reader(files), ...source },
    { ...DEFAULT_JSON_CONTEXT_SETTINGS, ...settings },
  );
}

function pageOf(document: JsonContextDocument, id: number): JsonContextPage {
  const page = document.pages?.find((candidate) => candidate.id === id);
  if (!page) throw new Error(`The context has no page ${id}`);
  return page;
}

describe("the settings of the JSON context", () => {
  it("start as a site starts with them when nothing is written", () => {
    expect(readJsonContextSettings(undefined)).toEqual(DEFAULT_JSON_CONTEXT_SETTINGS);
    expect(DEFAULT_JSON_CONTEXT_SETTINGS).toMatchObject({ enabled: true, fileName: "contextjsondocs.json", siteAddress: "", versions: "latest", indent: 2, view: "file" });
    expect(DEFAULT_JSON_CONTEXT_SETTINGS.include).toEqual({ site: true, configuration: true, layouts: true, menus: true, pages: true, text: true, links: true, protectedPages: false });
  });

  it("take what the site writes and leave the rest as it starts", () => {
    const written = { fileName: "ai.json", siteAddress: "https://orbit.example.org/docs/", versions: "all", indent: 0, maxFileCharacters: 500, view: "page", include: { links: false }, contentTypes: ["md", "video"] };
    const settings = readJsonContextSettings(written);
    expect(settings).toMatchObject({ ...written, enabled: true, include: { links: false } });
    expect(settings.include).toEqual({ ...DEFAULT_JSON_CONTEXT_SETTINGS.include, links: false });
  });

  it.each([
    ["a name with a folder", { fileName: "../secrets.json" }],
    ["a name that is no JSON file", { fileName: "context.txt" }],
    ["an address the web does not open", { siteAddress: "ftp://orbit.example.org/docs/" }],
    ["an address that is no text", { siteAddress: 3 }],
    ["a version choice that is none", { versions: "newest" }],
    ["an indentation out of reach", { indent: 40 }],
    ["a limit that is no whole number", { maxFileCharacters: 1.5 }],
    ["a way of showing the file that is none", { view: "raw" }],
    ["a way of showing the file that is no text", { view: true }],
    ["a switch that is none", { enabled: "yes", include: { text: 1 } }],
    ["a list of contents that is none", { contentTypes: "md" }],
  ])("keep what the site starts with for %s", (_, written) => {
    expect(readJsonContextSettings(written)).toEqual(DEFAULT_JSON_CONTEXT_SETTINGS);
  });

  it("show the file as the file itself or in a page of the site, and in no other way", () => {
    expect(JSON_CONTEXT_VIEWS).toEqual(["file", "page"]);
    expect(readJsonContextSettings({ view: "file" }).view).toBe("file");
    expect(readJsonContextSettings({ view: "Page" }).view).toBe("file");
  });

  it("leave out the kinds of content that are none", () => {
    expect(readJsonContextSettings({ contentTypes: ["md", "sound", 3, "pdf"] }).contentTypes).toEqual(["md", "pdf"]);
  });
});

describe("the file of a JSON context", () => {
  it.each(["contextjsondocs.json", "ai-context.v2.json", "A_1.json"])("can be named %s", (name) => {
    expect(isJsonContextFileName(name)).toBe(true);
  });

  it.each(["", ".json", "a/b.json", String.raw`a\b.json`, "..json", "context.JSONX", "context.json?x=1", "con text.json", `${"a".repeat(200)}.json`, null, 3])("cannot be named %s", (name) => {
    expect(isJsonContextFileName(name)).toBe(false);
  });

  it("stands in the folder of its language, beside the configuration of its version", () => {
    expect(JSON_CONTEXT_DIRECTORY).toBe("jsoncontext");
    expect(jsonContextPath(`${VERSION}/config.json`, "pt", "contextjsondocs.json")).toBe(`${VERSION}/pt/jsoncontext/contextjsondocs.json`);
    expect(jsonContextPath("config.json", "en", "a.json")).toBe("en/jsoncontext/a.json");
  });

  it("has no place for a language or a name that is no single safe segment", () => {
    expect(jsonContextPath(`${VERSION}/config.json`, "../en", "a.json")).toBeUndefined();
    expect(jsonContextPath(`${VERSION}/config.json`, "en", "../a.json")).toBeUndefined();
  });
});

describe("the JSON context of a documentation", () => {
  it("says what it is and describes the site", async () => {
    const context = await contextOf("en");
    expect(context).toMatchObject({ format: "gitpagedocs-json-context", formatVersion: 1, language: "en", version: "2.0.0" });
    expect(context.site).toEqual({
      name: "Orbit",
      address: "https://docs.example.com/orbit/",
      projectLink: "https://example.com/orbit",
      defaultLanguage: "en",
      languages: ["en", "pt"],
      versions: ["2.0.0", "1.0.0"],
    });
  });

  it("links the site and its pages from the address the settings name, for a site served somewhere else", async () => {
    const context = await contextOf("en", { siteAddress: "https://orbit.example.org/docs/" }, siteFiles(), { siteAddress: "https://ada.github.io/orbit/docs/" });
    expect(context.site?.address).toBe("https://orbit.example.org/docs/");
    expect(pageOf(context, 1).address).toBe("https://orbit.example.org/docs/?version=2.0.0&menu=en&lang=en&id=1");
  });

  it("links them from the address the run knows the site is published at, when the settings name none", async () => {
    const context = await contextOf("en", {}, siteFiles(), { siteAddress: "https://ada.github.io/orbit/docs/" });
    expect(context.site?.address).toBe("https://ada.github.io/orbit/docs/");
    expect(pageOf(context, 1).address).toBe("https://ada.github.io/orbit/docs/?version=2.0.0&menu=en&lang=en&id=1");
  });

  it("gives a page its place in the site alone, where nothing tells the address of the site", async () => {
    const site = { ...siteConfig, site: { ...siteConfig.site, rendering: "" } };
    const context = await contextOf("en", {}, siteFiles(), { site, siteAddress: "not an address" });
    expect(context.site).not.toHaveProperty("address");
    expect(pageOf(context, 1).address).toBe("?version=2.0.0&menu=en&lang=en&id=1");
  });

  it("lists the menus with their submenus, in the order the site shows them", async () => {
    const { menus } = await contextOf("en");
    expect(menus).toEqual([
      { id: 13, title: "Cover", type: "home", pageId: 13 },
      { id: 100, title: "Guides", type: "md", pageId: 1, submenus: [{ id: 2, title: "Team notes", type: "md", pageId: 2 }] },
      { id: 5, title: "Outside", type: "html", pageId: 5 },
      { id: 6, title: "Tour", type: "video", pageId: 6 },
    ]);
  });

  it("names a menu in its language, and in the default one where it has no name of its own", async () => {
    const { menus } = await contextOf("pt");
    expect(menus?.map((menu) => menu.title)).toEqual(["Cover", "Guias", "Outside", "Tour"]);
  });

  it("carries everything a Markdown page says, with the addresses it names", async () => {
    const page = pageOf(await contextOf("en"), 1);
    expect(page).toMatchObject({ id: 1, type: "md", title: "Start", description: "First steps", file: inLanguage("en", "md/start.md"), text: START_EN });
    expect(page.address).toBe("https://docs.example.com/orbit/?version=2.0.0&menu=en&lang=en&id=1");
    expect(page.links).toEqual([
      { url: "https://example.com/guide", text: "guide", kind: "link" },
      { url: "./next.md", text: "next page", kind: "link" },
      { url: "https://example.com/logo.png", text: "Logo", kind: "image" },
      { url: "https://example.com/more", kind: "link" },
    ]);
  });

  it("carries a page in the language it is asked for", async () => {
    const page = pageOf(await contextOf("pt"), 1);
    expect(page).toMatchObject({ title: "Início", description: "Primeiros passos", file: inLanguage("pt", "md/start.md") });
    expect(page.text).toContain("Leia o [guia]");
    expect(page.address).toBe("https://docs.example.com/orbit/?version=2.0.0&menu=pt&lang=pt&id=1");
  });

  it("gives the address a reader opens for a video, an audio and a PDF", async () => {
    const context = await contextOf("en");
    expect(pageOf(context, 6)).toMatchObject({ type: "video", title: "Tour", media: { kind: "youtube", url: "https://www.youtube.com/watch?v=abc" } });
    expect(pageOf(context, 6).links).toEqual([{ url: "https://www.youtube.com/watch?v=abc", text: "Tour", kind: "video" }]);
    const talk = `${VERSION}/en/audio/talk.mp3`;
    expect(pageOf(context, 7)).toMatchObject({ type: "audio", media: { kind: "mp3", file: talk, url: `${SITE_ADDRESS}${talk}` } });
    expect(pageOf(context, 7).links).toEqual([{ url: `${SITE_ADDRESS}${talk}`, text: "Podcast", kind: "audio" }]);
    const manual = `${VERSION}/en/pdfs/manual.pdf`;
    expect(pageOf(context, 8)).toMatchObject({ type: "pdf", media: { kind: "pdf", file: manual, url: `${SITE_ADDRESS}${manual}` } });
    expect(pageOf(context, 8).links).toEqual([{ url: `${SITE_ADDRESS}${manual}`, text: "Manual", kind: "pdf" }]);
  });

  it.each([
    ["youtube", "r8jQ9hVA2qs", "https://www.youtube.com/watch?v=r8jQ9hVA2qs"],
    ["YouTube", "r8jQ9hVA2qs", "https://www.youtube.com/watch?v=r8jQ9hVA2qs"],
    ["vimeo", "76979871", "https://vimeo.com/76979871"],
    ["soundcloud", "ada/orbit", "https://soundcloud.com/ada/orbit"],
    ["deezer", "/track/3135556", "https://www.deezer.com/track/3135556"],
    ["tiktok", "@ada/video/7000000000000000000", "https://www.tiktok.com/@ada/video/7000000000000000000"],
    ["bandcamp", "ada.bandcamp.com/track/orbit", "https://ada.bandcamp.com/track/orbit"],
    ["spotify", "https://open.spotify.com/track/abc", "https://open.spotify.com/track/abc"],
  ])("gives what %s keeps, named by an id or by the end of its address, the address that opens it", async (kind, named, address) => {
    const routesVideo = [{ id: 6, title: { en: "Tour" }, video: { videoType: { en: kind }, pathVideo: { en: named } } }];
    const version = { id: "2.0.0", path: `${VERSION}/config.json`, config: { ...versionConfig, routesVideo } };

    const tour = pageOf(await contextOf("en", {}, siteFiles(), { version }), 6);

    expect(tour.media).toEqual({ kind, url: address });
    expect(tour.links).toEqual([{ url: address, text: "Tour", kind: "video" }]);
  });

  it("names a file of the documentation by its place in the project alone, where nothing tells the address of the site", async () => {
    const site = { ...siteConfig, site: { ...siteConfig.site, rendering: "" } };
    const talk = `${VERSION}/en/audio/talk.mp3`;

    const podcast = pageOf(await contextOf("en", {}, siteFiles(), { site }), 7);

    expect(podcast.media).toEqual({ kind: "mp3", file: talk });
    expect(podcast.links).toEqual([{ url: talk, text: "Podcast", kind: "audio" }]);
  });

  it("gives no address to a file a page names outside the site", async () => {
    const routesPdf = [{ id: 8, title: { en: "Manual" }, pdf: { pathPdf: { en: "../outside/manual.pdf" } } }];
    const version = { id: "2.0.0", path: `${VERSION}/config.json`, config: { ...versionConfig, routesPdf } };

    expect(pageOf(await contextOf("en", {}, siteFiles(), { version }), 8).media).toEqual({ kind: "pdf", file: "../outside/manual.pdf" });
  });

  it("carries an HTML page with the addresses it names, and an outside page by its address", async () => {
    const context = await contextOf("en");
    const widget = pageOf(context, 4);
    expect(widget.text).toContain("the widget");
    expect(widget.links).toEqual([
      { url: "https://example.com/widget", kind: "link" },
      { url: "https://example.com/shot.png", kind: "image" },
    ]);
    expect(pageOf(context, 5)).toMatchObject({ type: "html", url: "https://example.com/outside", links: [{ url: "https://example.com/outside", text: "Outside", kind: "link" }] });
    expect(pageOf(context, 3)).toMatchObject({ type: "source-viewer", url: "https://example.com/orbit/tree/main" });
  });

  it("carries a diagram as it is written, and the one a configuration names", async () => {
    const context = await contextOf("en");
    expect(pageOf(context, 9)).toMatchObject({ type: "mmd", text: "flowchart LR\n  A --> B" });
    const checkout = pageOf(context, 10);
    expect(checkout.data).toEqual({ title: "Checkout", diagram: "checkout.mmd" });
    expect(checkout.files).toEqual([{ path: inLanguage("en", "mmd/checkout.mmd"), text: "flowchart TD\n  Cart --> Paid" }]);
  });

  it("carries a program with its source", async () => {
    const sum = pageOf(await contextOf("en"), 11);
    expect(sum.data).toEqual({ title: "Sum", file: "sum.py", output: "6\n" });
    expect(sum.files).toEqual([{ path: inLanguage("en", "code/sum.py"), text: "print(sum(range(4)))" }]);
  });

  it("gives the address of every file to download", async () => {
    const files = pageOf(await contextOf("en"), 12);
    expect(files.data).toMatchObject({ title: "Files" });
    expect(files.links).toEqual([
      { url: `${SITE_ADDRESS}${inLanguage("en", "downloads/notes.txt")}`, text: "Notes", kind: "download" },
      { url: "https://example.com/kit.zip", text: "Kit", kind: "download" },
    ]);
  });

  it("carries a cover and a list of links, whatever the format of their file", async () => {
    const context = await contextOf("en");
    expect(pageOf(context, 13).links).toEqual([
      { url: "https://example.com/intro.mp4", kind: "link" },
      { url: "https://example.com/orbit", text: "GitHub", kind: "link" },
    ]);
    const useful = pageOf(context, 14);
    expect(useful.data).toMatchObject({ title: "Useful" });
    expect(useful.links).toEqual([{ url: "https://example.com/site", text: "Site", kind: "link" }]);
  });

  it("describes a page made of several contents by the pages it shows", async () => {
    expect(pageOf(await contextOf("en"), 30)).toEqual({
      id: 30,
      type: "composed",
      address: "https://docs.example.com/orbit/?version=2.0.0&menu=en&lang=en&id=30",
      blocks: [{ type: "md", pageId: 1 }, { type: "video", pageId: 6 }],
    });
  });

  it("uses the file of the default language where a page has none of its own", async () => {
    const page = pageOf(await contextOf("pt"), 9);
    expect(page.file).toBe(inLanguage("pt", "mmd/flow.mmd"));
    expect(page.textOmitted).toBe("unreadable");
    expect(pageOf(await contextOf("pt"), 6).media).toEqual({ kind: "youtube", url: "https://www.youtube.com/watch?v=abc" });
  });

  it("leaves out a page only some readers may open, unless the site says otherwise", async () => {
    const context = await contextOf("en");
    expect(context.pages?.some((page) => page.id === 2)).toBe(false);
    const open = await contextOf("en", { include: { ...DEFAULT_JSON_CONTEXT_SETTINGS.include, protectedPages: true } });
    expect(pageOf(open, 2).text).toContain("Only for the team.");
  });

  it("lists a file that is too long or cannot be read without its text", async () => {
    const short = await contextOf("en", { maxFileCharacters: 20 });
    expect(pageOf(short, 1)).toMatchObject({ file: inLanguage("en", "md/start.md"), textOmitted: "tooLong" });
    expect(pageOf(short, 1).text).toBeUndefined();
    const files = siteFiles();
    delete files[inLanguage("en", "md/start.md")];
    const missing = await contextOf("en", {}, files);
    expect(pageOf(missing, 1)).toMatchObject({ textOmitted: "unreadable" });
  });

  it("carries only the parts and the kinds of content the site asks for", async () => {
    const include = { ...DEFAULT_JSON_CONTEXT_SETTINGS.include, site: false, configuration: false, layouts: false, menus: false, links: false, text: false };
    const context = await contextOf("en", { include, contentTypes: ["md", "code"] }, siteFiles(), { layouts: LAYOUTS_INDEX });
    expect(context.site).toBeUndefined();
    expect(context.configuration).toBeUndefined();
    expect(context.layouts).toBeUndefined();
    expect(context.menus).toBeUndefined();
    expect(context.pages?.map((page) => page.id)).toEqual([1, 11, 30]);
    expect(pageOf(context, 1).text).toBeUndefined();
    expect(pageOf(context, 1).links).toBeUndefined();
    expect(pageOf(context, 11).data).toBeUndefined();
    expect(pageOf(context, 11).files).toEqual([{ path: inLanguage("en", "code/sum.py") }]);
    expect(pageOf(context, 30).blocks).toEqual([{ type: "md", pageId: 1 }]);
    const bare = await contextOf("en", { include: { ...DEFAULT_JSON_CONTEXT_SETTINGS.include, pages: false } });
    expect(bare.pages).toBeUndefined();
  });

  it("leaves out the menus of a kind of content it does not describe, and a page made of none of them", async () => {
    const context = await contextOf("en", { contentTypes: ["home", "code"] });
    expect(context.menus).toEqual([{ id: 13, title: "Cover", type: "home", pageId: 13 }]);
    expect(context.pages?.map((page) => page.id)).toEqual([11, 13]);
  });

  it("carries the settings of the site and of the version, without what opens a door", async () => {
    const site = { ...siteConfig.site, defaultTheme: "night", docsAccess: { enabled: false, publicKey: "hash" }, assistant: { enabled: true, apiKey: "sk-secret", tokens: { accessToken: "t-secret" } } };
    const version = { id: "2.0.0", path: `${VERSION}/config.json`, config: { ...versionConfig, auth: { accessKeys: { team: "door-secret" } } } };
    const context = await contextOf("en", {}, siteFiles(), { site: { ...siteConfig, site }, version });
    expect(context.configuration?.site).toMatchObject({ name: "Orbit", defaultTheme: "night", assistant: { enabled: true } });
    expect(context.configuration?.site).not.toHaveProperty("docsAccess");
    expect(context.configuration?.site).not.toHaveProperty("assistant.tokens");
    expect(context.configuration?.version).toEqual({ routeDefaults: { titleIsVisible: true }, hierarchyMenu: { home: 0, md: 1, html: 2, video: 3 } });
    expect(JSON.stringify(context)).not.toContain("secret");
  });

  it("gives a page the settings of its own, besides the ones every page shares", async () => {
    const config = { ...versionConfig, routesMd: [{ ...versionConfig.routesMd[0], titlePosition: "left", routeGuide: false }] };
    const context = await contextOf("en", {}, siteFiles(), { version: { id: "2.0.0", path: `${VERSION}/config.json`, config } });
    expect(pageOf(context, 1).settings).toEqual({ titlePosition: "left", routeGuide: false });
    expect(pageOf(context, 9).settings).toBeUndefined();
    expect(pageOf(context, 6).settings).toEqual({ video: { videoType: { en: "youtube" }, pathVideo: { en: "https://www.youtube.com/watch?v=abc" } } });
  });

  describe("the buttons the author of a page put on it", () => {
    const withButtons = async (buttons: Record<string, unknown>, language = "en", site: Record<string, unknown> = {}): Promise<JsonContextPage> => {
      const config = { ...versionConfig, routesMd: [{ ...versionConfig.routesMd[0], path: undefined, buttons }] };
      return pageOf(await contextOf(language, {}, siteFiles(), {
        version: { id: "2.0.0", path: `${VERSION}/config.json`, config },
        site: { ...siteConfig, site: { ...siteConfig.site, ...site } },
      }), 1);
    };
    const START_ADDRESS = "https://docs.example.com/orbit/?version=2.0.0&menu=en&lang=en&id=1";

    it("are links of the page, to an address, to another page and to a heading", async () => {
      const items = [
        { label: { en: "Shop", pt: "Loja" }, url: { en: "https://example.com/shop", pt: "https://example.com/loja" }, open: "newTab" },
        { label: "Tour", route: 6 },
        { label: "Setup", route: 9, anchor: { en: "first run" } },
        { icon: "FiZap", anchor: "limits" },
      ];
      expect((await withButtons({ items })).links).toEqual([
        { url: "https://example.com/shop", text: "Shop", kind: "link" },
        { url: "https://docs.example.com/orbit/?version=2.0.0&menu=en&lang=en&id=6", text: "Tour", kind: "link" },
        { url: "https://docs.example.com/orbit/?version=2.0.0&menu=en&lang=en&id=9#first%20run", text: "Setup", kind: "link" },
        { url: `${START_ADDRESS}#limits`, kind: "link" },
      ]);
      expect((await withButtons({ items }, "pt")).links?.[0]).toEqual({ url: "https://example.com/loja", text: "Loja", kind: "link" });
    });

    it("are left out where the page does not show them", async () => {
      const shop = { label: "Shop", url: "https://example.com/shop" };
      expect((await withButtons({ items: [{ ...shop, enabled: false }] })).links).toBeUndefined();
      expect((await withButtons({ enabled: false, items: [shop] })).links).toBeUndefined();
      expect((await withButtons({ items: [{ label: "Nowhere" }, { label: "Script", url: "javascript:alert(1)" }] })).links).toBeUndefined();
      expect((await withButtons({ items: [shop] }, "en", { containerButtons: { enabled: false } })).links).toBeUndefined();
      expect((await withButtons({ enabled: true, items: [shop] }, "en", { containerButtons: { enabled: false } })).links).toHaveLength(1);
    });
  });

  it("lists the layouts the project keeps, and none where it keeps none", async () => {
    const context = await contextOf("en", {}, siteFiles(), { layouts: LAYOUTS_INDEX });
    expect(context.layouts).toEqual([
      { id: "night", name: "Night", mode: "dark", description: "A dark one", colors: { primary: "#ffffff" } },
      { id: "day" },
    ]);
    expect((await contextOf("en")).layouts).toBeUndefined();
    expect((await contextOf("en", {}, siteFiles(), { layouts: "none" })).layouts).toBeUndefined();
  });

  it("orders the pages by their number", async () => {
    const context = await contextOf("en");
    const ids = context.pages?.map((page) => page.id) ?? [];
    expect(ids).toEqual([...ids].sort((a, b) => a - b));
    expect(ids).toEqual([1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 30]);
  });
});

describe("writing the JSON contexts of a site", () => {
  async function write(files: Record<string, string>, folders: { docsDir?: string; layoutsDir?: string; siteAddress?: string } = {}) {
    const written: Record<string, string> = {};
    const report = await writeJsonContexts({ ...folders, readText: reader(files), writeText: async (path, text) => void (written[path] = text) });
    return { report, written };
  }

  it("writes one file for each language of the newest version", async () => {
    const { report, written } = await write(siteFiles());
    expect(Object.keys(written).sort()).toEqual([`${VERSION}/en/jsoncontext/contextjsondocs.json`, `${VERSION}/pt/jsoncontext/contextjsondocs.json`]);
    expect(report).toEqual({ files: Object.keys(written), versions: ["2.0.0"], languages: ["en", "pt"] });
    const document = JSON.parse(written[`${VERSION}/pt/jsoncontext/contextjsondocs.json`]) as JsonContextDocument;
    expect(document).toMatchObject({ language: "pt", version: "2.0.0" });
    expect(pageOf(document, 1).title).toBe("Início");
    expect(written[`${VERSION}/en/jsoncontext/contextjsondocs.json`]).toContain('\n  "language": "en"');
    expect(written[`${VERSION}/en/jsoncontext/contextjsondocs.json`].endsWith("}\n")).toBe(true);
  });

  it("links the pages from the address the site is published at, when the run knows it", async () => {
    const { written } = await write(siteFiles(), { siteAddress: "https://ada.github.io/orbit/docs/" });
    const document = JSON.parse(written[`${VERSION}/en/jsoncontext/contextjsondocs.json`]) as JsonContextDocument;
    expect(pageOf(document, 1).address).toBe("https://ada.github.io/orbit/docs/?version=2.0.0&menu=en&lang=en&id=1");
  });

  it("gives a page the settings every route of its version shares", async () => {
    const { written } = await write(siteFiles());
    const document = JSON.parse(written[`${VERSION}/en/jsoncontext/contextjsondocs.json`]) as JsonContextDocument;
    expect(pageOf(document, 1).text).toBe(START_EN);
  });

  it("writes every version, the name and the shape the site asks for", async () => {
    const files = siteFiles();
    files["gitpagedocs/config.json"] = JSON.stringify({ ...siteConfig, site: { ...siteConfig.site, jsonContext: { versions: "all", fileName: "ai.json", indent: 0 } } });
    const { report, written } = await write(files);
    expect(Object.keys(written).sort()).toEqual([
      "gitpagedocs/docs/versions/1.0.0/en/jsoncontext/ai.json",
      "gitpagedocs/docs/versions/1.0.0/pt/jsoncontext/ai.json",
      `${VERSION}/en/jsoncontext/ai.json`,
      `${VERSION}/pt/jsoncontext/ai.json`,
    ]);
    expect(report.versions).toEqual(["2.0.0", "1.0.0"]);
    expect(written[`${VERSION}/en/jsoncontext/ai.json`]).not.toContain("\n  ");
  });

  it("writes nothing for a site that turned it off, and says so", async () => {
    const files = siteFiles();
    files["gitpagedocs/config.json"] = JSON.stringify({ ...siteConfig, site: { ...siteConfig.site, jsonContext: { enabled: false } } });
    const { report, written } = await write(files);
    expect(written).toEqual({});
    expect(report).toEqual({ files: [], versions: [], languages: [], skipped: "disabled" });
  });

  it("writes nothing for a site that asks for a password: the file would be open to everyone", async () => {
    const files = siteFiles();
    files["gitpagedocs/config.json"] = JSON.stringify({ ...siteConfig, site: { ...siteConfig.site, docsAccess: { enabled: true, publicKey: "abc" } } });
    const { report, written } = await write(files);
    expect(written).toEqual({});
    expect(report.skipped).toBe("passwordProtected");
  });

  it("writes it for such a site once its settings include what only some readers may open", async () => {
    const files = siteFiles();
    const site = { ...siteConfig.site, docsAccess: { enabled: true, publicKey: "door-0123456789" }, jsonContext: { include: { protectedPages: true } } };
    files["gitpagedocs/config.json"] = JSON.stringify({ ...siteConfig, site });
    const { report, written } = await write(files);
    expect(report.skipped).toBeUndefined();
    const document = JSON.parse(written[`${VERSION}/en/jsoncontext/contextjsondocs.json`]) as JsonContextDocument;
    expect(document.pages?.map((page) => page.id)).toContain(2);
    expect(JSON.stringify(document)).not.toContain("door-0123456789");
  });

  it("writes nothing where there is no site or no version to describe", async () => {
    expect((await write({})).report.skipped).toBe("noSite");
    const { report } = await write({ "gitpagedocs/config.json": JSON.stringify({ site: { name: "Orbit" } }) });
    expect(report.skipped).toBe("noVersions");
  });

  it("leaves out a version whose configuration cannot be read", async () => {
    const files = siteFiles();
    files["gitpagedocs/config.json"] = JSON.stringify({ ...siteConfig, site: { ...siteConfig.site, jsonContext: { versions: "all" } } });
    files["gitpagedocs/docs/versions/1.0.0/config.json"] = "{ broken";
    const { report } = await write(files);
    expect(report.versions).toEqual(["2.0.0"]);
  });

  it("reads and writes in the folder a project keeps its documentation in", async () => {
    const files = Object.fromEntries(Object.entries(siteFiles()).map(([path, text]) => [path.replace(/^gitpagedocs\//, "manual/"), text]));
    const { written } = await write(files, { docsDir: "manual" });
    expect(Object.keys(written).sort()).toEqual(["manual/docs/versions/2.0.0/en/jsoncontext/contextjsondocs.json", "manual/docs/versions/2.0.0/pt/jsoncontext/contextjsondocs.json"]);
    const document = JSON.parse(written["manual/docs/versions/2.0.0/en/jsoncontext/contextjsondocs.json"]) as JsonContextDocument;
    expect(pageOf(document, 1).text).toBe(START_EN);
    expect(pageOf(document, 11).files?.[0]?.text).toBe("print(sum(range(4)))");
  });

  it("lists the layouts of the project, from the folder it keeps them in", async () => {
    const standard = await write({ ...siteFiles(), "gitpagelayouts/config.json": JSON.stringify(LAYOUTS_INDEX) });
    const document = JSON.parse(standard.written[`${VERSION}/en/jsoncontext/contextjsondocs.json`]) as JsonContextDocument;
    expect(document.layouts?.map((layout) => layout.id)).toEqual(["night", "day"]);
    const renamed = await write({ ...siteFiles(), "themes/config.json": JSON.stringify(LAYOUTS_INDEX) }, { layoutsDir: "themes" });
    expect((JSON.parse(renamed.written[`${VERSION}/en/jsoncontext/contextjsondocs.json`]) as JsonContextDocument).layouts).toHaveLength(2);
    const none = await write(siteFiles());
    expect((JSON.parse(none.written[`${VERSION}/en/jsoncontext/contextjsondocs.json`]) as JsonContextDocument).layouts).toBeUndefined();
  });
});

describe("the path of a JSON context", () => {
  it.each([
    "gitpagedocs/docs/versions/1.0.0/pt/jsoncontext/contextjsondocs.json",
    "docs/v1/en/jsoncontext/ai-context.json",
    "jsoncontext/context.json",
  ])("is a file with such a name right inside the folder of the JSON contexts: %s", (path) => {
    expect(isJsonContextPath(path)).toBe(true);
  });

  it.each([
    "gitpagedocs/docs/versions/1.0.0/pt/md/jsoncontext.md",
    "gitpagedocs/docs/versions/1.0.0/pt/jsoncontext/notes.txt",
    "gitpagedocs/docs/versions/1.0.0/pt/jsoncontext/more/context.json",
    "gitpagedocs/docs/versions/1.0.0/pt/downloads/context.json",
    "gitpagedocs/docs/versions/1.0.0/config.json",
    "contextjsondocs.json",
    "",
  ])("is no other file: %s", (path) => {
    expect(isJsonContextPath(path)).toBe(false);
  });
});
