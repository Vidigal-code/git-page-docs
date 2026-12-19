import { describe, expect, it } from "vitest";
import { resolveHomeEmbedUrl } from "@/entities/docs/lib/home/home-embed-url";
import { loadHomeDocument } from "@/entities/docs/lib/home/load-home-document";
import { DEFAULT_HOME_MOTION, MAX_HOME_ACTIONS, MAX_HOME_FEATURES, parseHomeConfig } from "@/entities/docs/lib/home/parse-home-config";
import { DEFAULT_HOME_SIDE_MARGIN } from "@/entities/docs/model/types/home";

const FOLDER = "docs/en/home";
const resolveUrl = (path: string) => (/^https?:/.test(path) ? path : `https://files.example.com/${path}`);

function load(name: string, text: string | null, resolve = resolveUrl) {
  return loadHomeDocument(`${FOLDER}/${name}`, async (path) => (path === `${FOLDER}/${name}` ? text : null), resolve, resolveHomeEmbedUrl);
}

const COVER = {
  eyebrow: " Documentation ",
  title: "My project",
  subtitle: "What it does",
  introduction: "What the reader finds here.",
  command: "npm install my-project",
  lightCss: "background: white;",
  actions: [
    { label: "Open", route: 1, icon: "FiBookOpen" },
    { label: "GitHub", url: "https://github.com/me/project", style: "secondary" },
  ],
  video: { file: "intro.mp4", title: "Introduction", poster: "intro.jpg", captions: "https://cdn.example.com/intro.vtt" },
  features: [{ title: "Fast", description: "One command.", icon: "FiZap" }, { title: "Open" }],
};

describe("cover configuration", () => {
  it("reads the texts, the actions, the video and the highlights", () => {
    expect(parseHomeConfig(COVER)).toEqual({
      eyebrow: "Documentation",
      title: "My project",
      subtitle: "What it does",
      introduction: "What the reader finds here.",
      command: "npm install my-project",
      lightCss: "background: white;",
      motion: DEFAULT_HOME_MOTION,
      align: "auto",
      mediaPosition: "end",
      fullHeight: true,
      sections: [],
      actions: [
        { label: "Open", route: 1, style: "primary", open: "direct", icon: "FiBookOpen" },
        { label: "GitHub", url: "https://github.com/me/project", style: "secondary", open: "newTab" },
      ],
      video: { file: "intro.mp4", title: "Introduction", poster: "intro.jpg", captions: "https://cdn.example.com/intro.vtt" },
      features: [{ title: "Fast", description: "One command.", icon: "FiZap" }, { title: "Open" }],
      issues: [],
    });
  });

  it("is a cover with nothing on it when the configuration is empty", () => {
    expect(parseHomeConfig({})).toEqual({ motion: DEFAULT_HOME_MOTION, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] });
  });

  it("lets the author turn the entrance off and choose where an action opens", () => {
    const config = parseHomeConfig({ motion: false, actions: [{ label: "Docs", url: "https://example.com", newTab: false }, { label: "First page", route: 0, newTab: true }] });

    expect(config.motion.enabled).toBe(false);
    expect(config.actions.map((action) => action.open)).toEqual(["sameTab", "newTab"]);
    expect(config.actions[1].route).toBe(0);
    expect(config.issues).toEqual([]);
  });

  it.each([
    ["a list", [], "the configuration must be an object"],
    ["text", "cover", "the configuration must be an object"],
  ])("refuses %s as a configuration", (_name, raw, issue) => {
    expect(parseHomeConfig(raw).issues).toEqual([issue]);
  });

  it("reports every value that is wrong and keeps what is valid", () => {
    const config = parseHomeConfig({
      title: 7,
      motion: "yes",
      actions: [
        { route: 1 },
        { label: "Both", route: 1, url: "https://example.com" },
        { label: "Neither" },
        { label: "Style", route: 2, style: "huge", newTab: "no" },
        "open",
        { label: "Route", route: 1.5 },
      ],
      video: { title: "Nothing to play" },
      features: [{ description: "No title" }, 3, { title: "Kept" }],
    });

    expect(config.title).toBeUndefined();
    expect(config.motion.enabled).toBe(true);
    expect(config.actions).toEqual([{ label: "Style", route: 2, style: "primary", open: "direct" }]);
    expect(config.video).toBeUndefined();
    expect(config.features).toEqual([{ title: "Kept" }]);
    expect(config.issues).toEqual([
      '"title" must be text',
      '"motion" must be true, false or an object',
      '"actions[0].label" is required: the text of the action',
      '"actions[1]" must say where it goes as "route" or as "url", one of the two',
      '"actions[2]" must say where it goes as "route" or as "url", one of the two',
      '"actions[3].style" must be one of primary, secondary',
      '"actions[3].newTab" must be true or false',
      '"actions[4]" must be an object',
      '"actions[5].route" must be a whole number from 0 to 1000000',
      '"actions[5]" must say where it goes as "route" or as "url", one of the two',
      '"features[0].title" is required',
      '"features[1]" must be an object',
      '"video" must name its file as "file" or as "url", one of the two',
    ]);
  });

  it("refuses lists that are not lists and a video that is not an object", () => {
    expect(parseHomeConfig({ actions: "open", features: {}, video: "intro.mp4" }).issues).toEqual([
      '"actions" must be a list',
      '"features" must be a list',
      '"video" must be an object',
    ]);
  });

  it("keeps the first actions and highlights when there are too many", () => {
    const config = parseHomeConfig({
      actions: Array.from({ length: MAX_HOME_ACTIONS + 2 }, (_, index) => ({ label: `Action ${index}`, route: index })),
      features: Array.from({ length: MAX_HOME_FEATURES + 1 }, (_, index) => ({ title: `Feature ${index}` })),
    });

    expect(config.actions).toHaveLength(MAX_HOME_ACTIONS);
    expect(config.features).toHaveLength(MAX_HOME_FEATURES);
    expect(config.issues).toEqual([`"actions" keeps its first ${MAX_HOME_ACTIONS} entries`, `"features" keeps its first ${MAX_HOME_FEATURES} entries`]);
  });
});

describe("cover document", () => {
  const expected = {
    eyebrow: "Documentation",
    title: "My project",
    subtitle: "What it does",
    introduction: "What the reader finds here.",
    command: "npm install my-project",
    lightCss: "background: white;",
    motion: DEFAULT_HOME_MOTION,
    align: "auto",
    mediaPosition: "end",
    fullHeight: true,
    sections: [],
    actions: [
      { label: "Open", route: 1, style: "primary", open: "direct", icon: "FiBookOpen" },
      { label: "GitHub", url: "https://github.com/me/project", style: "secondary", open: "newTab" },
    ],
    video: {
      url: `https://files.example.com/${FOLDER}/intro.mp4`,
      title: "Introduction",
      poster: `https://files.example.com/${FOLDER}/intro.jpg`,
      captions: "https://cdn.example.com/intro.vtt",
    },
    features: [{ title: "Fast", description: "One command.", icon: "FiZap" }, { title: "Open" }],
    issues: [],
  };

  it("loads a JSON configuration and resolves the files of its folder", async () => {
    expect(await load("home.json", JSON.stringify(COVER))).toEqual(expected);
  });

  it.each(["home.config.js", "home.config.ts"])("loads %s, which says the same", async (name) => {
    const text = name.endsWith(".ts") ? `const config = ${JSON.stringify(COVER)};\n\nexport default config;\n` : `export default ${JSON.stringify(COVER)};\n`;
    expect(await load(name, text)).toEqual(expected);
  });

  it("loads an XML configuration, which says the same", async () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<home lightCss="background: white;">
  <eyebrow>Documentation</eyebrow>
  <title>My project</title>
  <subtitle>What it does</subtitle>
  <introduction>What the reader finds here.</introduction>
  <command>npm install my-project</command>
  <action label="Open" route="1" icon="FiBookOpen"/>
  <action label="GitHub" url="https://github.com/me/project" style="secondary"/>
  <video file="intro.mp4" title="Introduction" poster="intro.jpg" captions="https://cdn.example.com/intro.vtt"/>
  <feature icon="FiZap"><title>Fast</title><description>One command.</description></feature>
  <feature title="Open"/>
</home>`;
    expect(await load("home.xml", xml)).toEqual(expected);
  });

  it("reads the entrance and where an action opens from XML", async () => {
    const document = await load("home.xml", '<home motion="false"><action label="Docs" url="https://example.com" newTab="false"/></home>');

    expect(document.motion.enabled).toBe(false);
    expect(document.actions).toEqual([{ label: "Docs", url: "https://example.com", style: "primary", open: "sameTab" }]);
    expect(document.issues).toEqual([]);
  });

  it("plays a video kept on another site", async () => {
    const document = await load("home.json", JSON.stringify({ video: { url: "https://cdn.example.com/intro.mp4" } }));

    expect(document.video).toEqual({ url: "https://cdn.example.com/intro.mp4" });
    expect(document.issues).toEqual([]);
  });

  it("refuses an action and a video that go somewhere that is not a web address", async () => {
    const document = await load("home.json", JSON.stringify({ actions: [{ label: "Run", url: "javascript:alert(1)" }], video: { url: "ftp://example.com/intro.mp4" } }));

    expect(document.actions).toEqual([]);
    expect(document.video).toBeUndefined();
    expect(document.issues).toEqual(['home.json: "actions[0].url" must be an http or https address', 'home.json: "video.url" must be an http or https address']);
  });

  it("refuses files outside the folder of the configuration, and keeps the video without them", async () => {
    const outside = await load("home.json", JSON.stringify({ video: { file: "../secret.mp4" } }));
    const poster = await load("home.json", JSON.stringify({ video: { file: "intro.mp4", poster: "/etc/poster.jpg", captions: "../captions.vtt" } }));

    expect(outside.video).toBeUndefined();
    expect(outside.issues).toEqual(['home.json: "video.file" must name a file in the folder of the configuration or a web address']);
    expect(poster.video).toEqual({ url: `https://files.example.com/${FOLDER}/intro.mp4` });
    expect(poster.issues).toEqual([
      'home.json: "video.poster" must name a file in the folder of the configuration or a web address',
      'home.json: "video.captions" must name a file in the folder of the configuration or a web address',
    ]);
  });

  it("refuses a video the viewer may not open", async () => {
    const document = await load("home.json", JSON.stringify({ video: { file: "intro.mp4" } }), () => "");

    expect(document.video).toBeUndefined();
    expect(document.issues).toHaveLength(1);
  });

  it.each([
    ["home.txt", 'title = My project\nsubtitle = What it does\nsideMargin.min = 24\nsideMargin.max = 112\nsideMargin.fluid = 6\nactions = [{"label": "Open", "route": 1}]'],
    ["home.ini", 'title = My project\nsubtitle = What it does\nactions = [{"label": "Open", "route": 1}]\n\n[sideMargin]\nmin = 24\nmax = 112\nfluid = 6'],
  ])("reads a cover written as %s", async (name, text) => {
    const document = await load(name, text);

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "My project", subtitle: "What it does", sideMargin: { min: 24, max: 112, fluid: 6 } });
    expect(document.actions.map((action) => action.label)).toEqual(["Open"]);
  });

  it("joins the files a cover names in extends, and keeps what the cover itself says over them", async () => {
    const files: Record<string, string> = {
      [`${FOLDER}/home.json`]: JSON.stringify({ extends: ["shared/look.ini", "shared/texts.json"], title: "My project", actions: [{ label: "Open", route: 1 }] }),
      [`${FOLDER}/shared/look.ini`]: "align = center\n[sideMargin]\nmin = 24\nmax = 112\nfluid = 6",
      [`${FOLDER}/shared/texts.json`]: JSON.stringify({ title: "A project", subtitle: "What it does", actions: [{ label: "GitHub", url: "https://github.com/me/project" }] }),
    };

    const document = await loadHomeDocument(`${FOLDER}/home.json`, async (path) => files[path] ?? null, resolveUrl, resolveHomeEmbedUrl);

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "My project", subtitle: "What it does", align: "center", sideMargin: { min: 24, max: 112, fluid: 6 } });
    expect(document.actions.map((action) => action.label)).toEqual(["GitHub", "Open"]);
  });

  it.each([
    ["a file of another kind", "home.md", "# Cover", '"docs/en/home/home.md" must be a configuration (.json, .xml, .txt, .ini, .config.js, .config.ts)'],
    ["a file that does not exist", "home.json", null, 'the file "docs/en/home/home.json" could not be read'],
  ])("says why %s is not a cover", async (_name, file, text, issue) => {
    expect(await load(file, text)).toEqual({ motion: DEFAULT_HOME_MOTION, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [issue] });
  });

  it("says what is wrong with a configuration that cannot be parsed", async () => {
    const document = await load("home.json", "{ not json");

    expect(document.actions).toEqual([]);
    expect(document.issues).toHaveLength(1);
    expect(document.issues[0]).toMatch(/^home\.json: /);
  });
});

describe("side margin of a cover opened on its own", () => {
  it("is left to the default of the view when the configuration says nothing", () => {
    const config = parseHomeConfig({ title: "My project" });
    expect(config.sideMargin).toBeUndefined();
    expect(config.issues).toEqual([]);
  });

  it("takes the values the configuration names and keeps the default of the others", () => {
    expect(parseHomeConfig({ sideMargin: { max: 120 } }).sideMargin).toEqual({ ...DEFAULT_HOME_SIDE_MARGIN, max: 120 });
    expect(parseHomeConfig({ sideMargin: { min: 0, max: 0, fluid: 0 } }).sideMargin).toEqual({ min: 0, max: 0, fluid: 0 });
  });

  it("reports a value out of its range, an order that cannot be and a value that is not an object", () => {
    const wrong = parseHomeConfig({ sideMargin: { min: -1, max: 9000, fluid: "4" } });
    expect(wrong.sideMargin).toEqual(DEFAULT_HOME_SIDE_MARGIN);
    expect(wrong.issues).toEqual([
      '"sideMargin.min" must be a number from 0 to 200',
      '"sideMargin.max" must be a number from 0 to 400',
      '"sideMargin.fluid" must be a number from 0 to 25',
    ]);
    const inverted = parseHomeConfig({ sideMargin: { min: 80, max: 40 } });
    expect(inverted.sideMargin).toBeUndefined();
    expect(inverted.issues).toEqual(['"sideMargin.min" must not be over "sideMargin.max"']);
    expect(parseHomeConfig({ sideMargin: 24 }).issues).toEqual(['"sideMargin" must be an object']);
  });

  it("is read from an .xml cover as from a .json one", async () => {
    const document = await load("home.xml", '<home title="My project"><sideMargin min="8" max="96" fluid="6"/></home>');
    expect(document.sideMargin).toEqual({ min: 8, max: 96, fluid: 6 });
    expect(document.issues).toEqual([]);
  });
});
