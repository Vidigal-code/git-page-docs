import { describe, expect, it } from "vitest";
import { resolveHomeEmbedUrl } from "@/entities/docs/lib/home/home-embed-url";
import { loadHomeDocument } from "@/entities/docs/lib/home/load-home-document";
import { detectHomeMediaProvider } from "@/entities/docs/lib/home/home-media-provider";

const FOLDER = "docs/en/home";
const resolveUrl = (path: string) => (/^https?:/.test(path) ? path : `https://files.example.com/${path}`);

function load(name: string, text: string) {
  return loadHomeDocument(`${FOLDER}/${name}`, async (path) => (path === `${FOLDER}/${name}` ? text : null), resolveUrl, resolveHomeEmbedUrl);
}

const loadJson = (config: unknown) => load("home.json", JSON.stringify(config));

describe("the platform of a cover media", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "youtube"],
    ["https://youtu.be/dQw4w9WgXcQ", "youtube"],
    ["https://m.youtube.com/shorts/dQw4w9WgXcQ", "youtube"],
    ["https://vimeo.com/76979871", "vimeo"],
    ["https://player.vimeo.com/video/76979871", "vimeo"],
    ["https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk", "spotify"],
    ["https://soundcloud.com/artist/track", "soundcloud"],
    ["https://artist.bandcamp.com/track/song", "bandcamp"],
    ["https://www.deezer.com/track/3135556", "deezer"],
    ["https://www.tiktok.com/@user/video/7000000000000000000", "tiktok"],
    ["https://x.com/user/status/1234567890", "x"],
    ["https://twitter.com/user/status/1234567890", "x"],
  ])("%s is %s", (url, provider) => {
    expect(detectHomeMediaProvider(url)).toBe(provider);
  });

  it.each(["https://example.com/video.mp4", "https://notyoutube.com/watch?v=dQw4w9WgXcQ", "https://youtube.com.example.org/watch", "introduction.mp4", ""])(
    "%s is a file",
    (url) => {
      expect(detectHomeMediaProvider(url)).toBeUndefined();
    },
  );
});

describe("cover video from a platform", () => {
  it("plays an address of a known platform in the player of that platform", async () => {
    const youtube = await loadJson({ video: { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", title: "Tour" } });
    const short = await loadJson({ video: { url: "https://youtu.be/dQw4w9WgXcQ" } });
    const vimeo = await loadJson({ video: { url: "https://vimeo.com/76979871" } });

    expect(youtube.video).toEqual({ url: "https://www.youtube.com/embed/dQw4w9WgXcQ", provider: "youtube", title: "Tour" });
    expect(short.video).toEqual({ url: "https://www.youtube.com/embed/dQw4w9WgXcQ", provider: "youtube" });
    expect(vimeo.video).toEqual({ url: "https://player.vimeo.com/video/76979871", provider: "vimeo" });
    expect([...youtube.issues, ...short.issues, ...vimeo.issues]).toEqual([]);
  });

  it("keeps a file a file, as it always was", async () => {
    const { video, issues } = await loadJson({ video: { file: "introduction.mp4", poster: "introduction.jpg" } });

    expect(video).toEqual({ url: `https://files.example.com/${FOLDER}/introduction.mp4`, poster: `https://files.example.com/${FOLDER}/introduction.jpg` });
    expect(issues).toEqual([]);
  });

  it("embeds the player of any other platform when the cover says it is one", async () => {
    const { video, issues } = await loadJson({ video: { url: "https://player.example.com/embed/42", provider: "iframe" } });

    expect(video).toEqual({ url: "https://player.example.com/embed/42", provider: "iframe" });
    expect(issues).toEqual([]);
  });

  it("takes the platform the cover names over the one the address suggests", async () => {
    const { video } = await loadJson({ video: { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", provider: "iframe" } });

    expect(video).toEqual({ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", provider: "iframe" });
  });

  it.each([
    ["an unknown platform", { url: "https://example.com/v", provider: "betamax" }, 'home.json: "video.provider" must be one of youtube, vimeo, spotify, soundcloud, bandcamp, deezer, tiktok, x, linkedin, instagram, iframe'],
    ["a platform with a file", { file: "introduction.mp4", provider: "youtube" }, 'home.json: "video.provider" needs a "url": a platform plays an address, not a file'],
    ["a player that is not https", { url: "http://player.example.com/embed/42", provider: "iframe" }, 'home.json: "video.url" must be an https address to be played by a platform'],
  ])("leaves out a video with %s", async (_name, video, issue) => {
    const document = await loadJson({ video });

    expect(document.video).toBeUndefined();
    expect(document.issues).toEqual([issue]);
  });

  it("reads the platform from XML too", async () => {
    const { video, sections, issues } = await load(
      "home.xml",
      '<home><video url="https://player.example.com/embed/42" provider="iframe"/><section type="video"><video url="https://vimeo.com/76979871"/></section></home>',
    );

    expect(video).toEqual({ url: "https://player.example.com/embed/42", provider: "iframe" });
    expect(sections).toEqual([{ type: "video", video: { url: "https://player.vimeo.com/video/76979871", provider: "vimeo" } }]);
    expect(issues).toEqual([]);
  });
});

describe("cover audio", () => {
  it("plays a file beside the configuration or at a web address", async () => {
    const file = await loadJson({ audio: { file: "welcome.mp3", title: "Welcome" } });
    const url = await loadJson({ audio: { url: "https://cdn.example.com/welcome.ogg" } });

    expect(file.audio).toEqual({ url: `https://files.example.com/${FOLDER}/welcome.mp3`, title: "Welcome" });
    expect(url.audio).toEqual({ url: "https://cdn.example.com/welcome.ogg" });
    expect([...file.issues, ...url.issues]).toEqual([]);
  });

  it("plays an address of a platform in the player of that platform", async () => {
    const { audio, issues } = await loadJson({ audio: { url: "https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk" } });

    expect(audio).toEqual({ url: "https://open.spotify.com/embed/episode/4rOoJ6Egrf8K2IrywzwOMk", provider: "spotify" });
    expect(issues).toEqual([]);
  });

  it("is a section of its own", async () => {
    const { sections, issues } = await loadJson({ sections: [{ type: "audio", title: "Listen", audio: { file: "welcome.mp3" } }] });

    expect(sections).toEqual([{ type: "audio", title: "Listen", audio: { url: `https://files.example.com/${FOLDER}/welcome.mp3` } }]);
    expect(issues).toEqual([]);
  });

  it("leaves out an audio section without an audio, and an audio named twice", async () => {
    const { sections, audio, issues } = await loadJson({ audio: { file: "a.mp3", url: "https://example.com/a.mp3" }, sections: [{ type: "audio", title: "Listen" }] });

    expect(audio).toBeUndefined();
    expect(sections).toEqual([]);
    expect(issues).toEqual(['home.json: "sections[0].audio" is required', 'home.json: "audio" must name its file as "file" or as "url", one of the two']);
  });

  it("reads the same audio from XML", async () => {
    const { audio, sections, issues } = await load("home.xml", '<home><audio file="welcome.mp3" title="Welcome"/><section type="audio"><audio url="https://soundcloud.com/artist/track"/></section></home>');

    expect(audio).toEqual({ url: `https://files.example.com/${FOLDER}/welcome.mp3`, title: "Welcome" });
    expect(sections).toEqual([{ type: "audio", audio: { url: "https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Fartist%2Ftrack&auto_play=false", provider: "soundcloud" } }]);
    expect(issues).toEqual([]);
  });
});
