import { afterEach, expect, it } from "vitest";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { loadPages } from "@/entities/docs/api/content/load-pages";
import { createTempWorkspace, type TempWorkspace } from "./test-helpers";

const VERSION = "gitpagedocs/docs/versions/1.0.0/";
const ROUTES = [
  { id: 1, title: { en: "Intro" }, path: { en: `${VERSION}en/md/intro.md`, pt: `${VERSION}pt/md/intro.md` } },
  { id: 4, title: { en: "Guide" }, path: { en: `${VERSION}en/md/guide.md`, pt: `${VERSION}pt/md/guide.md` } },
];
const TEXTS: Readonly<Record<string, string>> = {
  [`${VERSION}en/md/intro.md`]: "Read the [guide](guide.md#setup).",
  [`${VERSION}pt/md/intro.md`]: "Leia o [guia](guide.md).",
  [`${VERSION}en/md/guide.md`]: "# Guide",
  [`${VERSION}pt/md/guide.md`]: "# Guia",
};

let workspace: TempWorkspace | undefined;
afterEach(() => { workspace?.cleanup(); workspace = undefined; });

it("leads from a document to another in a documentation the site was built with", async () => {
  workspace = createTempWorkspace();
  for (const [path, text] of Object.entries(TEXTS)) workspace.write(path, text);
  const { pages } = await loadPages({ sortedIds: [1, 4], routesMd: ROUTES, routesSourceViewer: [], routesHtml: [], routesVideo: [], routesAudio: [], languages: ["en", "pt"], source: "local" });
  expect(pages[0].md?.markdownByLanguage.en).toContain('<a href="?menu=en&amp;lang=en&amp;id=4#setup">guide</a>');
  expect(pages[0].md?.markdownByLanguage.pt).toContain('<a href="?menu=pt&amp;lang=pt&amp;id=4">guia</a>');
  expect(pages[0].md?.sourceByLanguage?.en).toBe(TEXTS[`${VERSION}en/md/intro.md`]);
});

it("leads from a document to another in a documentation read in the browser", async () => {
  const files: Record<string, string> = {
    ...TEXTS,
    "gitpagedocs/config.json": JSON.stringify({ site: { name: "Memory", defaultLanguage: "en" }, versionControl: { versions: [{ id: "1.0.0", path: `${VERSION}config.json` }] } }),
    [`${VERSION}config.json`]: JSON.stringify({ routesMd: ROUTES }),
  };
  const data = await loadMemoryDocsData({ readFile: path => files[path] ?? null, layouts: { layoutsConfig: { layouts: [] }, themes: {} } });
  expect(data?.pages[0].md?.markdownByLanguage.en).toContain('<a href="?menu=en&amp;lang=en&amp;id=4#setup">guide</a>');
  expect(data?.pages[0].md?.markdownByLanguage.pt).toContain('<a href="?menu=pt&amp;lang=pt&amp;id=4">guia</a>');
});
