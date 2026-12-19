import { afterEach, expect, it, vi } from "vitest";
import { loadRemoteDocsData } from "@/entities/docs/api/load-remote-docs-data-client";
import { minimalConfig, repoKeyFromUrl } from "./test-helpers";

afterEach(() => vi.unstubAllGlobals());

const PAGE_COUNT = 12;
const SHARED = "docs/en/shared.md";
const pagePath = (id: number) => `docs/en/page-${id}.md`;
/** Two routes name the same file: the later one is the one its path leads to. */
const ROUTES = [
  ...Array.from({ length: PAGE_COUNT }, (_, index) => ({ id: index + 1, path: { en: pagePath(index + 1) } })),
  { id: PAGE_COUNT + 1, path: { en: SHARED } },
  { id: PAGE_COUNT + 2, path: { en: SHARED } },
];
const FILES: Record<string, unknown> = {
  "o/r/gitpagedocs/config.json": minimalConfig({ routesMd: ROUTES, menusHeaderMd: ROUTES.map(({ id }) => ({ id })) }),
  [`o/r/${SHARED}`]: "# Shared",
  ...Object.fromEntries(Array.from({ length: PAGE_COUNT }, (_, index) => [`o/r/${pagePath(index + 1)}`, `# Page ${index + 1}`])),
};

interface Flight {
  /** Most documents asked for at the same time. */
  mostDocuments: number;
  /** Whether the layouts were asked for while a document was still on its way. */
  layoutsWithDocuments: boolean;
}

/** A host that takes a moment to answer, the earlier documents longer than the later ones. */
function stubSlowHost(): Flight {
  const flight: Flight = { mostDocuments: 0, layoutsWithDocuments: false };
  let documents = 0;
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const key = repoKeyFromUrl(url);
    const isDocument = key?.endsWith(".md") ?? false;
    if (url.includes("gitpagelayouts") && documents > 0) flight.layoutsWithDocuments = true;
    if (isDocument) {
      documents += 1;
      flight.mostDocuments = Math.max(flight.mostDocuments, documents);
      const position = Number(/page-(\d+)\.md$/.exec(url)?.[1] ?? PAGE_COUNT);
      await new Promise((resolve) => { setTimeout(resolve, (PAGE_COUNT - position + 1) * 2); });
      documents -= 1;
    }
    return key && key in FILES
      ? { ok: true, status: 200, text: async () => (typeof FILES[key] === "string" ? FILES[key] as string : JSON.stringify(FILES[key])) }
      : { ok: false, status: 404, text: async () => "" };
  }));
  return flight;
}

it("reads the documents of several pages at once, and the layouts with them, yet keeps the pages and their paths in the order of the routes", async () => {
  const flight = stubSlowHost();

  const data = await loadRemoteDocsData("o", "r");

  expect(flight.mostDocuments).toBeGreaterThan(1);
  expect(flight.layoutsWithDocuments).toBe(true);
  expect(data?.pages.map((page) => page.id)).toEqual(ROUTES.map(({ id }) => id));
  expect(data?.pages[0].md?.markdownByLanguage.en).toContain("Page 1");
  // The path two routes share leads to the later one, though its document did not come last.
  expect(data?.pathToPageMap[SHARED]).toEqual({ pageIndex: PAGE_COUNT + 1, contentType: "md" });
  expect(Object.keys(data?.pathToPageMap ?? {}).filter((path) => path.endsWith(".md"))).toEqual([...ROUTES.slice(0, PAGE_COUNT).map(({ path }) => path.en), SHARED]);
});

it("never asks one host for more than a few pages at a time", async () => {
  const flight = stubSlowHost();

  await loadRemoteDocsData("o", "r");

  expect(flight.mostDocuments).toBeLessThanOrEqual(8);
});
