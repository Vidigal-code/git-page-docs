import { describe, expect, it } from "vitest";
import { STANDALONE_TYPES, buildStandaloneHref, parseStandaloneType } from "@/widgets/docs-shell/model/standalone-view";

describe("parseStandaloneType", () => {
  it("accepts the content types that open on their own and nothing else", () => {
    expect(STANDALONE_TYPES).toEqual(["md", "source-viewer", "html", "video", "audio", "pdf", "mmd", "code", "downloads", "home", "links"]);
    for (const type of STANDALONE_TYPES) expect(parseStandaloneType(type)).toBe(type);
    for (const value of ["sourceViewer", "MD", "", "true", null, undefined, "html<script>"]) expect(parseStandaloneType(value)).toBeNull();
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
