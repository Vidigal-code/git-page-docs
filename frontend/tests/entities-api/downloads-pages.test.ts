import { afterEach, expect, it, vi } from "vitest";
import { loadPages } from "@/entities/docs/api/content/load-pages";
import { mergeVersionConfig } from "@/entities/docs/api/config/merge-version-config";
import type { GitPageDocsConfig } from "@/entities/docs/model/types";
import { createTempWorkspace, stubFetch, type TempWorkspace } from "./test-helpers";

const FOLDER = "docs/en/downloads";
const CONFIG = JSON.stringify({ title: "Files", items: [{ title: "Notes", file: "notes.txt" }, { title: "Elsewhere", url: "https://example.com/kit.zip" }] });
const ROUTE = { id: 90, path: { en: `${FOLDER}/downloads.json` } };

let workspace: TempWorkspace | undefined;

afterEach(() => {
  workspace?.cleanup();
  workspace = undefined;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function load(source: "local" | "remote") {
  return loadPages({
    sortedIds: [90], routesMd: [], routesSourceViewer: [], routesHtml: [], routesVideo: [], routesAudio: [],
    routesDownloads: [ROUTE],
    languages: ["en", "pt"], source, owner: "author", repo: "manual",
  });
}

it("loads the downloads of a local route, with the address of each file under the base path", async () => {
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_BASE_PATH", "/handbook");
  workspace = createTempWorkspace();
  workspace.write(`${FOLDER}/downloads.json`, CONFIG);

  const { pages, pathToPageMap } = await load("local");
  const downloads = pages[0].downloads;

  expect(downloads?.routeId).toBe(90);
  expect(downloads?.config).toBe(ROUTE);
  expect(downloads?.fullscreenEnabled).toBe(true);
  expect(downloads?.documentByLanguage.en).toMatchObject({ title: "Files", issues: [] });
  expect(downloads?.documentByLanguage.en.items.map(({ url, fileName }) => ({ url, fileName }))).toEqual([
    { url: `/handbook/${FOLDER}/notes.txt`, fileName: "notes.txt" },
    { url: "https://example.com/kit.zip", fileName: "kit.zip" },
  ]);
  // A language without its own configuration shows the English one.
  expect(downloads?.documentByLanguage.pt).toEqual(downloads?.documentByLanguage.en);
  expect(pathToPageMap["page:90"]).toEqual({ pageIndex: 0, contentType: "downloads" });
  expect(pathToPageMap[`${FOLDER}/downloads.json`]).toEqual({ pageIndex: 0, contentType: "downloads" });
});

it("gives the files of a remote repository their raw address", async () => {
  stubFetch([[`/author/manual/`, CONFIG]]);

  const { pages } = await load("remote");

  expect(pages[0].downloads?.documentByLanguage.en.items[0].url).toBe(`https://raw.githubusercontent.com/author/manual/HEAD/${FOLDER}/notes.txt`);
});

it("tells the problem of a configuration that is missing instead of dropping the route", async () => {
  workspace = createTempWorkspace();

  const { pages } = await load("local");

  expect(pages[0].downloads?.documentByLanguage.en.items).toEqual([]);
  expect(pages[0].downloads?.documentByLanguage.en.issues).toEqual([`the file "${FOLDER}/downloads.json" could not be read`]);
});

it("keeps the downloads routes and menus of a version, and leaves out a route without a path", () => {
  const menu = { id: 90, en: { title: "Downloads", pathClick: "page:90" } };
  const base = { routesDownloads: [{ id: 1, path: { en: "old.json" } }], menusHeaderDownloads: [] } as unknown as GitPageDocsConfig;

  const merged = mergeVersionConfig(base, { routesDownloads: [ROUTE, { id: 91 }], menusHeaderDownloads: [menu] });

  expect(merged.routesDownloads).toEqual([ROUTE]);
  expect(merged.menusHeaderDownloads).toEqual([menu]);
});
