import { describe, expect, it } from "vitest";
import type { LoadedPage } from "@/entities/docs";
import { STANDALONE_TYPES, buildPageHref, buildStandaloneHref, completeAddress, parseStandaloneType, standaloneRequest, standaloneTypeOf, withoutContent } from "@/widgets/docs-shell/model/standalone-view";
import { PAGE_INDEX, makeDocsData } from "./fixtures";

describe("parseStandaloneType", () => {
  it("accepts the content types that open on their own and nothing else", () => {
    expect(STANDALONE_TYPES).toEqual(["md", "source-viewer", "html", "video", "audio", "pdf", "mmd", "code", "downloads", "home", "links"]);
    for (const type of STANDALONE_TYPES) expect(parseStandaloneType(type)).toBe(type);
    for (const value of ["sourceViewer", "MD", "", "true", null, undefined, "html<script>"]) expect(parseStandaloneType(value)).toBeNull();
  });
});

describe("standaloneTypeOf", () => {
  const data = makeDocsData();
  const [intro, , landing, film] = data.pages;

  it("is the content the address asks for when the page has it", () => {
    expect(standaloneTypeOf("md", intro, data.config)).toBe("md");
    expect(standaloneTypeOf("html", landing, data.config)).toBe("html");
  });

  it("is nothing for a page that has none of that content: the page opens in the documentation as usual", () => {
    expect(standaloneTypeOf("md", landing, data.config)).toBeNull();
    expect(standaloneTypeOf("home", intro, data.config)).toBeNull();
  });

  it("is nothing for no page, for no request and for a name that is not a content", () => {
    expect(standaloneTypeOf("md", undefined, data.config)).toBeNull();
    expect(standaloneTypeOf(null, intro, data.config)).toBeNull();
    expect(standaloneTypeOf("everything", intro, data.config)).toBeNull();
  });

  it("reads a page made of ordered blocks by its blocks", () => {
    if (!intro.md || !film.video) throw new Error("the fixture pages must hold a document and a video");
    const composed: LoadedPage = { id: 39, blocks: [{ id: "a", type: "md", content: intro.md }, { id: "b", type: "video", content: film.video }] };
    expect(standaloneTypeOf("video", composed, data.config)).toBe("video");
    expect(standaloneTypeOf("pdf", composed, data.config)).toBeNull();
  });
});

describe("withoutContent", () => {
  it.each(["only=md", "mdfull=en&file=docs%2Fa.md", "htmlfull=en&file=a.html", "videofull=pt&slug=lesson", "audiofull=pt&slug=talk"])(
    "leaves the content shown on its own or over the whole screen (%s), and nothing else", (content) => {
      const params = new URLSearchParams(`theme=nord-dark&containerMode=modern&menu=pt&id=100&${content}`);
      const before = params.toString();
      expect(withoutContent(params).toString()).toBe("theme=nord-dark&containerMode=modern&menu=pt&id=100");
      expect(params.toString()).toBe(before);
    });
});

describe("buildPageHref", () => {
  it("names another page, in a language, with all the address says but the content it shows", () => {
    const current = new URLSearchParams("menu=en&id=3&version=0.0.5&mdfull=en&file=a.md&only=md");
    expect(buildPageHref("/docs", current, { pageId: 7, language: "es" })).toBe("/docs?menu=es&id=7&version=0.0.5");
  });
});

describe("completeAddress", () => {
  it("gives a link what the address being read says and the link does not", () => {
    const current = new URLSearchParams("menu=en&lang=en&id=3&version=0.0.5&authRoles=admin&only=md");
    expect(completeAddress({ search: "?menu=en&lang=en&id=7", hash: "#set%20up" }, current)).toBe("?menu=en&lang=en&id=7&version=0.0.5&authRoles=admin#set%20up");
  });
});

describe("buildStandaloneHref", () => {
  it("names the page, the language and the content", () => {
    expect(buildStandaloneHref("/", new URLSearchParams(), { type: "html", pageId: 12, language: "pt" })).toBe("/?menu=pt&id=12&only=html");
  });

  it("keeps the version and replaces the page, language and fullscreen parameters of the current address", () => {
    const current = new URLSearchParams("menu=en&id=3&version=0.0.5&htmlfull=en&file=page%3A3&slug=x&only=md");
    const href = buildStandaloneHref("/git-page-docs/owner/repo/", current, { type: "mmd", pageId: 71, language: "es" });
    const [path, query] = href.split("?");
    expect(path).toBe("/git-page-docs/owner/repo/");
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({ menu: "es", id: "71", version: "0.0.5", only: "mmd" });
  });

  it("does not change the parameters it was given", () => {
    const current = new URLSearchParams("mdfull=en&file=a.md");
    buildStandaloneHref("/", current, { type: "md", pageId: 1, language: "en" });
    expect(current.toString()).toBe("mdfull=en&file=a.md");
  });
});

const params = (search: string) => new URLSearchParams(search);

describe("the content an address asks to show on its own", () => {
  const data = makeDocsData();
  const intro = data.pages[PAGE_INDEX.intro];
  const landing = data.pages[PAGE_INDEX.landing];

  it("is taken from the page shown when that page has it", () => {
    expect(standaloneRequest(data, params("only=md"), { pageIndex: PAGE_INDEX.intro, page: intro })).toEqual({ type: "md", page: intro });
  });

  it("is nothing for a page that has none of that content, or for an address that asks for none", () => {
    expect(standaloneRequest(data, params("only=home"), { pageIndex: PAGE_INDEX.intro, page: intro })).toEqual({ type: null, page: intro });
    expect(standaloneRequest(data, params("menu=en&id=20"), { pageIndex: PAGE_INDEX.landing, page: landing })).toEqual({ type: null, page: landing });
  });

  it("is known by its name alone until the page the address names is the one shown: nothing of the page before is drawn", () => {
    const address = params("menu=en&id=20&only=html");

    expect(standaloneRequest(data, address, { pageIndex: PAGE_INDEX.intro, page: intro })).toEqual({ type: "html", page: undefined });
    expect(standaloneRequest(data, address, { pageIndex: PAGE_INDEX.landing, page: landing })).toEqual({ type: "html", page: landing });
  });

  it("is taken from the page shown when the reader may not open the page the address names", () => {
    const address = params("menu=en&id=20&only=md");

    expect(standaloneRequest(data, address, { pageIndex: PAGE_INDEX.intro, page: intro, canOpen: () => false })).toEqual({ type: "md", page: intro });
  });
});
