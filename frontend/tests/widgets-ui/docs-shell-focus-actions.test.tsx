// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentTypeRouteConfig, SiteConfig } from "@/entities/docs";
import { DocsShell } from "@/widgets/docs-shell";
import { INTRO, makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("menu=en&lang=en&id=1"), usePathname: () => "/", useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

/** The names of what the bar of the reading mode offers, for a documentation that says these things of its bars. */
async function offered(site: Partial<SiteConfig>, route: Partial<ContentTypeRouteConfig> = {}): Promise<(string | undefined)[]> {
  render(<DocsShell data={makeDocsData({
    pages: [{ id: 1, md: { routeId: 1, config: { id: 1, path: { en: INTRO }, ...route }, markdownByLanguage: { en: "<h1>Introduction</h1>" }, sourceByLanguage: { en: "# Introduction" } } }],
    pathToPageMap: { [INTRO]: { pageIndex: 0, contentType: "md" } },
    config: makeConfig({ site: makeSite({ aiChatEnabled: false, focusMode: { enabled: true, copyEnabled: true, downloadEnabled: true }, ...site }), menusHeaderHtml: [], menusHeaderMd: [{ id: 1, en: { title: "Introduction", pathClick: INTRO } }] }),
  })} />);
  fireEvent.click(await screen.findByRole("button", { name: "Focus mode" }));
  const reading = screen.getByRole("dialog", { name: "Focus mode" });
  return [...within(reading).getAllByRole("button")].map(button => button.dataset.name).filter(name => name !== undefined);
}

describe("the bar of the reading mode", () => {
  it("offers what the site and the document offer above the text", async () => {
    expect(await offered({})).toEqual(["copy", "download"]);
  });

  it("leaves out what the site turns off above every text", async () => {
    expect(await offered({ containerActions: { controls: { download: false } } })).toEqual(["copy"]);
  });

  it("leaves out what the document turns off above its own", async () => {
    expect(await offered({}, { actions: { controls: { copy: false } } })).toEqual(["download"]);
  });

  it("leaves out what the reading mode turns off, whatever is above the text", async () => {
    expect(await offered({ focusMode: { enabled: true, copyEnabled: false }, containerActions: { controls: { copy: true } } })).toEqual(["download"]);
  });
});
