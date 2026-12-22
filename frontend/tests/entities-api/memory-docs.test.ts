import { afterEach, describe, expect, it, vi } from "vitest";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";

const VERSION = "gitpagedocs/docs/versions/1.0.0/";
const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };
const OWN_INDEX = "gitpagelayouts/config.json";
const OCEAN = { id: "ocean-dark", name: "Ocean Dark", author: "t", version: "1.0.0", mode: "dark", supportsLightAndDarkModes: false, colors: { background: "#012345" }, typography: {}, components: {}, animations: {} };

function project(): Record<string, string> {
  return {
    "gitpagedocs/config.json": JSON.stringify({
      site: { name: "Memory", defaultLanguage: "en" },
      versionControl: { versions: [{ id: "1.0.0", path: `${VERSION}config.json` }] },
    }),
    [`${VERSION}config.json`]: JSON.stringify({
      routesMd: [{ id: 1, title: { en: "Intro", pt: "Introdução" }, path: { en: `${VERSION}en/md/intro.md`, pt: `${VERSION}pt/md/intro.md` } }],
      routesPdf: [{ id: 2, pdf: { pathPdf: { en: `${VERSION}en/pdfs/guide.pdf`, pt: `${VERSION}en/pdfs/guide.pdf` } } }],
      menusHeaderMd: [{ id: 1, en: { title: "Intro", pathClick: `${VERSION}en/md/intro.md` }, pt: { title: "Introdução", pathClick: `${VERSION}pt/md/intro.md` } }],
    }),
    [`${VERSION}en/md/intro.md`]: "# Hello",
    [`${VERSION}pt/md/intro.md`]: "# Olá",
  };
}

const reader = (files: Record<string, string>) => (path: string) => files[path] ?? null;

afterEach(() => vi.unstubAllGlobals());

describe("loadMemoryDocsData", () => {
  it("renders the pages of a documentation kept in memory without asking any host", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);

    const data = await loadMemoryDocsData({ readFile: reader(project()), layouts: LAYOUTS });

    expect(data?.pages.map((page) => page.id)).toEqual([1, 2]);
    expect(data?.pages[0].md?.markdownByLanguage.en).toContain("Hello");
    expect(data?.pages[0].md?.markdownByLanguage.pt).toContain("Olá");
    expect(data?.availableLanguages).toEqual(["en", "pt"]);
    expect(data?.activeVersionId).toBe("1.0.0");
    expect(data?.activeRepository.source).toBe("memory");
    expect(data?.layoutsConfig).toBe(LAYOUTS.layoutsConfig);
    expect(request).not.toHaveBeenCalled();
  });

  it("shows a file as it was last written", async () => {
    const files = project();
    files[`${VERSION}en/md/intro.md`] = "# Rewritten";

    const data = await loadMemoryDocsData({ readFile: reader(files), layouts: LAYOUTS });

    expect(data?.pages[0].md?.markdownByLanguage.en).toContain("Rewritten");
    expect(data?.pages[0].md?.sourceByLanguage?.en).toBe("# Rewritten");
  });

  it("gives the address the page has for a file of the documentation, or the address of the site", async () => {
    const data = await loadMemoryDocsData({
      readFile: reader(project()),
      layouts: LAYOUTS,
      fileAddress: (path) => (path.endsWith("guide.pdf") ? "blob:guide" : undefined),
    });

    expect(data?.pages[1].pdf?.pathPdfByLanguage.en).toBe("blob:guide");
    const plain = await loadMemoryDocsData({ readFile: reader(project()), layouts: LAYOUTS });
    expect(plain?.pages[1].pdf?.pathPdfByLanguage.en).toBe(`/${VERSION}en/pdfs/guide.pdf`);
  });

  it("is drawn with the themes of its own when it has a list of them, and asks no host for a file", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    const files = {
      ...project(),
      [OWN_INDEX]: JSON.stringify({ layouts: [{ id: "ocean-dark", name: "Ocean Dark", author: "t", file: "templates/ocean-dark.json", mode: "dark", supportsLightAndDarkModes: false }] }),
      "gitpagelayouts/templates/ocean-dark.json": JSON.stringify(OCEAN),
    };

    const data = await loadMemoryDocsData({ readFile: reader(files), layouts: LAYOUTS });

    expect(data?.layoutsConfig.layouts.map((layout) => layout.id)).toEqual(["ocean-dark"]);
    expect(data?.themes["ocean-dark"].colors.background).toBe("#012345");
    expect(data?.layoutsIssues).toBeUndefined();
    expect(request).not.toHaveBeenCalled();
  });

  it("keeps the layouts it was given, and says why, when its own list cannot be used", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    const missing = { ...project(), [OWN_INDEX]: JSON.stringify({ layouts: [{ id: "ocean-dark", file: "templates/ocean-dark.json" }] }) };

    const data = await loadMemoryDocsData({ readFile: reader(missing), layouts: LAYOUTS });

    expect(data?.layoutsConfig).toBe(LAYOUTS.layoutsConfig);
    expect(data?.layoutsIssues).toEqual([{ kind: "missing", file: "gitpagelayouts/templates/ocean-dark.json" }]);

    // A template kept at an address is one the documentation does not have: nothing is fetched for it.
    const elsewhere = { ...project(), [OWN_INDEX]: JSON.stringify({ layouts: [{ id: "ocean-dark", file: "https://example.com/ocean-dark.json" }] }) };
    const remote = await loadMemoryDocsData({ readFile: reader(elsewhere), layouts: LAYOUTS });
    expect(remote?.layoutsConfig).toBe(LAYOUTS.layoutsConfig);
    expect(remote?.layoutsIssues).toHaveLength(1);

    const broken = await loadMemoryDocsData({ readFile: reader({ ...project(), [OWN_INDEX]: "{ not json" }), layouts: LAYOUTS });
    expect(broken?.layoutsConfig).toBe(LAYOUTS.layoutsConfig);
    expect(broken?.layoutsIssues).toEqual([{ kind: "invalid", file: OWN_INDEX }]);
    expect(request).not.toHaveBeenCalled();
  });

  it("has nothing to show without a main configuration", async () => {
    await expect(loadMemoryDocsData({ readFile: () => null, layouts: LAYOUTS })).resolves.toBeNull();
  });
});
