import { describe, expect, it } from "vitest";
import { documentPages, linkDocuments } from "@/entities/docs/lib/markdown/document-links";

const FOLDER = "gitpagedocs/docs/versions/1.0.0";
const PAGES = documentPages([
  { id: 1, path: { en: `${FOLDER}/en/md/start.md`, pt: `${FOLDER}/pt/md/start.md` } },
  { id: 7, path: { en: `${FOLDER}/en/md/guide.md`, pt: `${FOLDER}/pt/md/guide.md` } },
  { id: 8, path: { en: `${FOLDER}/en/md/only english.md` } },
  { id: 9, path: { en: `${FOLDER}/en/html/tour.html`, pt: `${FOLDER}/en/html/tour.html` } },
  // One that shows an address has no file.
  { id: 10 },
]);

const linked = (address: string, language = "en"): string =>
  linkDocuments(`<p><a href="${address}">there</a></p>`, { path: `${FOLDER}/${language}/md/start.md`, language, pages: PAGES });
const opening = (query: string): string => `<p><a href="${query}">there</a></p>`;

describe("a link from one document of a documentation to another", () => {
  it.each([
    ["guide.md", "?menu=en&amp;lang=en&amp;id=7"],
    ["./guide.md", "?menu=en&amp;lang=en&amp;id=7"],
    ["guide.md#first-run", "?menu=en&amp;lang=en&amp;id=7#first-run"],
    ["../html/tour.html", "?menu=en&amp;lang=en&amp;id=9"],
    ["/gitpagedocs/docs/versions/1.0.0/en/md/guide.md", "?menu=en&amp;lang=en&amp;id=7"],
    ["only%20english.md", "?menu=en&amp;lang=en&amp;id=8"],
  ])("leads to the page that shows it: %s", (address, query) => {
    expect(linked(address)).toBe(opening(query));
  });

  it("stays in the language of the reader, unless what it names is written in another one", () => {
    expect(linked("guide.md", "pt")).toBe(opening("?menu=pt&amp;lang=pt&amp;id=7"));
    expect(linked("../../en/html/tour.html", "pt")).toBe(opening("?menu=pt&amp;lang=pt&amp;id=9"));
    expect(linked("../../en/md/guide.md", "pt")).toBe(opening("?menu=en&amp;lang=en&amp;id=7"));
  });

  it.each(["#first-run", "?id=7", "missing.md", "https://example.com/guide.md", "//example.com/guide.md", "mailto:team@example.com", "", "http://["])(
    "is left as it is when it names no document of the documentation: %j",
    (address) => {
      expect(linked(address)).toBe(opening(address));
    },
  );

  it("keeps everything else of the text, and of the link itself", () => {
    const html = '<p title="guide.md">guide.md <a class="x" href=\'guide.md\' title="Read">a</a> <img src="guide.md"> <a href="guide.md">b</a></p>';
    expect(linkDocuments(html, { path: `${FOLDER}/en/md/start.md`, language: "en", pages: PAGES })).toBe(
      '<p title="guide.md">guide.md <a class="x" href="?menu=en&amp;lang=en&amp;id=7" title="Read">a</a> <img src="guide.md"> <a href="?menu=en&amp;lang=en&amp;id=7">b</a></p>',
    );
  });

  it("leads to the first of the pages that show the same file", () => {
    const pages = documentPages([{ id: 3, path: { en: "a/x.md" } }, { id: 4, path: { en: "a/x.md" } }]);
    expect(linkDocuments('<a href="x.md">x</a>', { path: "a/y.md", language: "en", pages })).toBe('<a href="?menu=en&amp;lang=en&amp;id=3">x</a>');
  });
});
