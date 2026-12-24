import { describe, expect, it, vi } from "vitest";
import { hasMarkdownDocument, isPageWritten, resolvePageMarkdownHtml } from "@/entities/docs/lib/markdown/resolve-page-markdown";
import type { DocsContent, LoadedPage } from "@/entities/docs/model/types";
import { setWhenRead } from "@/shared/lib/set-when-read";

const page: LoadedPage = {
  id: 1,
  md: { routeId: 1, config: { id: 1, path: { en: "a.md", pt: "pt/a.md" } }, markdownByLanguage: { en: "<p>en</p>", pt: "<p>pt</p>" } },
};
const legacy: DocsContent[] = [{ routeId: 9, markdownByLanguage: { en: "<p>legacy</p>" } }];

describe("resolvePageMarkdownHtml", () => {
  it("returns the page markdown for the language", () => {
    expect(resolvePageMarkdownHtml(page, { legacyDocs: legacy, pageIndex: 0, language: "pt" })).toBe("<p>pt</p>");
  });

  it("does not expose the loader placeholder when the translated file path is absent", () => {
    const untranslated: LoadedPage = {
      id: 1,
      md: { routeId: 1, config: { id: 1, path: { en: "a.md" } }, markdownByLanguage: { pt: "<p>Missing language file path in config.</p>" } },
    };
    expect(resolvePageMarkdownHtml(untranslated, { legacyDocs: legacy, pageIndex: 0, language: "pt" })).toBe("");
  });

  it("requires a successfully loaded source when the loader supplies source metadata", () => {
    const unavailable: LoadedPage = {
      id: 1,
      md: { routeId: 1, config: { id: 1, path: { en: "missing.md" } }, markdownByLanguage: { en: "<p>Unable to load remote markdown file.</p>" }, sourceByLanguage: {} },
    };
    expect(resolvePageMarkdownHtml(unavailable, { legacyDocs: legacy, pageIndex: 0, language: "en" })).toBe("");
  });

  it("falls back to legacy docs only when no structured page exists", () => {
    expect(resolvePageMarkdownHtml(page, { legacyDocs: legacy, pageIndex: 0, language: "es" })).toBe("");
    expect(resolvePageMarkdownHtml(undefined, { legacyDocs: legacy, pageIndex: 0, language: "en" })).toBe("<p>legacy</p>");
    expect(resolvePageMarkdownHtml({ id: 2 }, { legacyDocs: legacy, pageIndex: 0, language: "en" })).toBe("");
  });

  it("returns an empty string when neither source has the language", () => {
    expect(resolvePageMarkdownHtml(page, { legacyDocs: legacy, pageIndex: 0, language: "fr" })).toBe("");
    expect(resolvePageMarkdownHtml(undefined, { legacyDocs: legacy, pageIndex: 5, language: "en" })).toBe("");
    expect(resolvePageMarkdownHtml(undefined, { legacyDocs: undefined, pageIndex: 0, language: "en" })).toBe("");
  });
});

describe("isPageWritten", () => {
  /** A page with a text whose HTML is worked out when someone reads it. */
  function pageOf(source: string, html: string) {
    const draw = vi.fn(() => html);
    const markdownByLanguage: Record<string, string> = {};
    setWhenRead(markdownByLanguage, "en", draw);
    const written: LoadedPage = { id: 1, md: { routeId: 1, config: { id: 1, path: { en: "a.md" } }, markdownByLanguage, sourceByLanguage: { en: source } } };
    return { written, draw };
  }
  const options = { legacyDocs: legacy, pageIndex: 0, language: "en" };

  it.each(["# Title", "Words", "  \n\n- item", "> quote", "```ts\ncode\n```", "![picture](a.png)", "**bold**", "| a |\n|---|", "1. one", "ação"])("knows that %j says something without drawing it", (source) => {
    const { written, draw } = pageOf(source, "<p>drawn</p>");
    expect(isPageWritten(written, options)).toBe(true);
    expect(draw).not.toHaveBeenCalled();
  });

  it.each(["", "  \n"])("knows that %j says nothing without drawing it", (source) => {
    const { written, draw } = pageOf(source, "<p>drawn</p>");
    expect(isPageWritten(written, options)).toBe(false);
    expect(draw).not.toHaveBeenCalled();
  });

  it.each(["---\ntitle: Alone\n---\n", "<!-- a remark -->", "[link]: https://example.com"])("draws %j, which may have nothing to be read", (source) => {
    expect(isPageWritten(pageOf(source, "").written, options)).toBe(false);
    expect(isPageWritten(pageOf(source, "<p>drawn</p>").written, options)).toBe(true);
  });

  it("answers for a page as its text does", () => {
    expect(isPageWritten(page, { ...options, language: "pt" })).toBe(true);
    expect(isPageWritten(page, { ...options, language: "fr" })).toBe(false);
    expect(isPageWritten({ id: 2 }, options)).toBe(false);
    expect(isPageWritten(undefined, options)).toBe(true);
    expect(isPageWritten(undefined, { ...options, pageIndex: 5 })).toBe(false);
    expect(isPageWritten({ ...page, authorization: { enabled: true }, blocks: [] }, { ...options, canAccessRoute: () => false })).toBe(false);
  });
});

describe("hasMarkdownDocument", () => {
  it("treats blank html as no document", () => {
    expect(hasMarkdownDocument("")).toBe(false);
    expect(hasMarkdownDocument("  \n\t")).toBe(false);
    expect(hasMarkdownDocument("<p>x</p>")).toBe(true);
  });
});
