import { afterEach, describe, expect, it } from "vitest";
import { documentPages, linkDocuments } from "@/entities/docs/lib/markdown/document-links";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { loadPages } from "@/entities/docs/api/content/load-pages";
import { createTempWorkspace, type TempWorkspace } from "./test-helpers";

const VERSION = "gitpagedocs/docs/versions/1.0.0/";
const FILES = { pdf: `${VERSION}en/pdf/manual.pdf`, video: `${VERSION}en/video/tour.mp4`, audio: `${VERSION}en/audio/talk.mp3` };
const MD = [{ id: 1, title: { en: "Intro" }, path: { en: `${VERSION}en/md/intro.md` } }];
const PDF = [{ id: 5, title: { en: "Manual" }, pdf: { pathPdf: { en: FILES.pdf } } }];
const VIDEO = [{ id: 6, title: { en: "Tour" }, video: { videoType: { en: "file" }, pathVideo: { en: FILES.video } } }];
const AUDIO = [{ id: 7, title: { en: "Talk" }, audio: { audioType: { en: "file" }, pathAudio: { en: FILES.audio } } }];
const TEXT = "Read the [manual](../pdf/manual.pdf#page=2), watch the [tour](../video/tour.mp4) or hear the [talk](../audio/talk.mp3).";
const LEADS = ['<a href="?menu=en&amp;lang=en&amp;id=5#page=2">manual</a>', '<a href="?menu=en&amp;lang=en&amp;id=6">tour</a>', '<a href="?menu=en&amp;lang=en&amp;id=7">talk</a>'];

let workspace: TempWorkspace | undefined;
afterEach(() => { workspace?.cleanup(); workspace = undefined; });

describe("a link of a text to a PDF, a video or an audio", () => {
  it("leads to the page that shows the file, in a documentation the site was built with", async () => {
    workspace = createTempWorkspace();
    workspace.write(`${VERSION}en/md/intro.md`, TEXT);
    const { pages } = await loadPages({ sortedIds: [1, 5, 6, 7], routesMd: MD, routesSourceViewer: [], routesHtml: [], routesVideo: VIDEO as never, routesAudio: AUDIO as never, routesPdf: PDF as never, languages: ["en"], source: "local" });
    for (const link of LEADS) expect(pages[0].md?.markdownByLanguage.en).toContain(link);
  });

  it("leads to the page that shows the file, in a documentation read in the browser", async () => {
    const files: Record<string, string> = {
      [`${VERSION}en/md/intro.md`]: TEXT,
      "gitpagedocs/config.json": JSON.stringify({ site: { name: "Memory", defaultLanguage: "en" }, versionControl: { versions: [{ id: "1.0.0", path: `${VERSION}config.json` }] } }),
      [`${VERSION}config.json`]: JSON.stringify({ routesMd: MD, routesPdf: PDF, routesVideo: VIDEO, routesAudio: AUDIO }),
    };
    const data = await loadMemoryDocsData({ readFile: path => files[path] ?? null, layouts: { layoutsConfig: { layouts: [] }, themes: {} } });
    for (const link of LEADS) expect(data?.pages[0].md?.markdownByLanguage.en).toContain(link);
  });

  it("keeps its address when no page shows the file, or when it is a video of another site", () => {
    const pages = documentPages([{ id: 6, video: { videoType: { en: "file" }, pathVideo: { en: "https://video.example/watch?v=1" } } }, { id: 8, audio: { tracks: [] } as never }]);
    const html = '<a href="../files/all.zip">all</a> <a href="https://video.example/watch?v=1">there</a>';
    expect(linkDocuments(html, { path: `${VERSION}en/md/intro.md`, language: "en", pages })).toBe(html);
  });
});
