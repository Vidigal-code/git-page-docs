// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PageContentArea } from "@/widgets/docs-shell/ui/page-content-area";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";
import type { ContentTypeRouteConfig, LoadedDocsData, LoadedMdContent, LoadedPage, SiteConfig } from "@/entities/docs";
import type { BrowseState } from "@/widgets/docs-shell/model/content-browse-props";

vi.mock("next/navigation", () => ({ usePathname: () => "/docs", useSearchParams: () => new URLSearchParams("menu=en&id=1") }));

const openRoute = vi.fn(() => true);
const none = (): void => undefined;
const BROWSE: BrowseState = {
  mdBrowseIndex: 0, htmlBrowseIndex: 0, videoBrowseIndex: 0, audioBrowseIndex: 0, pdfBrowseIndex: 0,
  setMdBrowseIndex: none, setHtmlBrowseIndex: none, setVideoBrowseIndex: none, setAudioBrowseIndex: none, setPdfBrowseIndex: none,
  mdItems: [], htmlItems: [], videoItems: [], audioItems: [], pdfItems: [],
};

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: none, removeEventListener: none }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); openRoute.mockClear(); });

function Harness({ data }: Readonly<{ data: LoadedDocsData }>) {
  const labels = useDocsShellLabels(data, "en");
  return (
    <PageContentArea currentPage={data.pages?.[0]} data={data} language="en" labels={labels} browse={BROWSE} navigation={{
      openRoute, standaloneLink: () => ({ href: "/docs?only=md", label: "Open on its own" }),
      routeGuideEnabled: false, breadcrumbTrail: [], onMenuClick: none, homePathClick: undefined, homeAncestorKeys: [],
      routeGuideIconConfig: resolveRouteGuideIconConfig({}, false, ""),
      audioRouteControlsConfig: { playLabel: "Play", pauseLabel: "Pause", restartLabel: "Restart", loopOnLabel: "Loop", loopOffLabel: "Stop loop" },
    }} />
  );
}

const lesson = (options: Partial<ContentTypeRouteConfig> = {}): LoadedMdContent => ({
  routeId: 1, fullscreenEnabled: true, config: { id: 1, path: { en: "lesson.md" }, ...options },
  markdownByLanguage: { en: '<h1 id="lesson">Lesson</h1><h2 id="first-steps">First steps</h2>' }, sourceByLanguage: { en: "# Lesson" },
});
function draw(options: Partial<ContentTypeRouteConfig> = {}, site: Partial<SiteConfig> = {}, page?: LoadedPage): void {
  render(<Harness data={makeDocsData({ pages: [page ?? { id: 1, md: lesson(options) }], config: makeConfig({ site: makeSite(site) }) })} />);
}
const drawnActions = (): string[] => [...document.querySelectorAll<HTMLElement>('[data-part="actions"]')].map(action => action.dataset.name ?? "");

describe("the bar above the content of a container", () => {
  it("offers all it can do until the site says otherwise", () => {
    draw();
    expect(drawnActions()).toEqual(["copy", "download", "openAlone", "fullscreen"]);
  });

  it("leaves out what the site turns off, and what a route turns off for its own container", () => {
    draw({ actions: { controls: { fullscreen: false } } }, { containerActions: { controls: { download: false, fullscreen: true } } });
    expect(drawnActions()).toEqual(["copy", "openAlone"]);
  });

  it("takes no room once nothing is left in it", () => {
    draw({ actions: { controls: { copy: false, download: false, openAlone: false, fullscreen: false } } });
    expect(drawnActions()).toEqual([]);
    expect(document.querySelector("article")?.firstElementChild?.querySelector("h1")).not.toBeNull();
  });

  it("stands where it is told", () => {
    draw({ actions: { alignment: "left" } });
    const bar = screen.getByRole("button", { name: /copy/i }).closest<HTMLElement>("[style*='--action-bar-align']");
    expect(bar?.style.getPropertyValue("--action-bar-align")).toBe("flex-start");
  });

  it("draws each action with the icon it is given", async () => {
    draw({ actions: { icons: { download: "FiClipboard" }, iconSize: "30px" } });
    const icon = screen.getByTestId("md-download").querySelector("span");
    expect(icon?.style.fontSize).toBe("30px");
    const shape = (): string | undefined => screen.getByTestId("md-download").querySelector("svg")?.innerHTML;
    const before = shape();
    await waitFor(() => expect(shape()).not.toBe(before), { timeout: 15000 });
  });

  it("is the same above a container that is not a text", () => {
    draw({}, { containerActions: { controls: { openAlone: false } } }, {
      id: 1, html: { routeId: 2, fullscreenEnabled: true, config: { id: 2, path: { en: "a.html" } }, htmlByLanguage: { en: "<p>Hi</p>" } },
    });
    expect(drawnActions()).toEqual(["fullscreen"]);
  });
});

describe("the buttons the author of a page puts on a container", () => {
  const label = { en: "Go" };
  const group = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>("[data-testid='container-buttons']")];

  it("are drawn under what it shows, in their order, each with its look", () => {
    draw({ buttons: { alignment: "left", items: [{ label, route: 3 }, { label: { en: "Site" }, url: "https://example.com", style: "secondary" }] } });
    expect(group()).toHaveLength(1);
    expect(group()[0].dataset.alignment).toBe("left");
    const links = screen.getAllByRole("link").filter(link => link.dataset.part === "buttons");
    expect(links.map(link => [link.textContent, link.dataset.name, link.dataset.style])).toEqual([["Go", "0", "primary"], ["Site", "1", "secondary"]]);
    const article = document.querySelector("article");
    expect(article && article.compareDocumentPosition(group()[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("are drawn above it, or in both places, when told so", () => {
    draw({ buttons: { placement: "both", items: [{ label, route: 3 }] } });
    expect(group()).toHaveLength(2);
    cleanup();
    draw({ buttons: { placement: "top", items: [{ label, route: 3 }] } });
    const article = document.querySelector("article");
    expect(group()).toHaveLength(1);
    expect(article && article.compareDocumentPosition(group()[0]) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  });

  it("open a page of the documentation in place, and keep its address for whoever copies it", () => {
    draw({ buttons: { items: [{ label, route: 3 }] } });
    const link = screen.getByRole("link", { name: "Go" });
    expect(link.getAttribute("href")).toContain("id=3");
    expect(fireEvent.click(link)).toBe(false);
    expect(openRoute).toHaveBeenCalledWith(3);
  });

  it("go to a heading of the page they are on", async () => {
    draw({ buttons: { items: [{ label, anchor: "first-steps" }] } });
    const link = screen.getByRole("link", { name: "Go" });
    expect(link.getAttribute("href")).toBe("#first-steps");
    expect(fireEvent.click(link)).toBe(false);
    await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled());
    expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts[0]).toBe(document.getElementById("first-steps"));
  });

  it("go to a heading of another page once that page is drawn", () => {
    draw({ buttons: { items: [{ label, route: 3, anchor: "far" }] } });
    const link = screen.getByRole("link", { name: "Go" });
    expect(link.getAttribute("href")).toMatch(/id=3.*#far$/);
    expect(fireEvent.click(link)).toBe(false);
    expect(openRoute).toHaveBeenCalledWith(3, "far");
  });

  it("open an address in another tab, which is told nothing of this one", () => {
    draw({ buttons: { items: [{ label, url: "https://example.com" }] } });
    const link = screen.getByRole("link", { name: "Go" });
    expect([link.getAttribute("href"), link.getAttribute("target"), link.getAttribute("rel")]).toEqual(["https://example.com", "_blank", "noopener noreferrer"]);
  });

  it("show the page of an address right there, and take it away again", () => {
    draw({ buttons: { items: [{ label, url: "https://example.com/guide", open: "inPage" }] } });
    const button = screen.getByRole("button", { name: "Go" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("iframe")).toBeNull();

    fireEvent.click(button);
    const frame = screen.getByTitle<HTMLIFrameElement>("Go");
    expect(frame.src).toBe("https://example.com/guide");
    expect(frame.getAttribute("sandbox")).toContain("allow-scripts");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(button.getAttribute("aria-controls") ?? "")?.contains(frame)).toBe(true);

    fireEvent.click(button);
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("are named by where they lead when they are an icon alone", () => {
    draw({ buttons: { items: [{ icon: "FiZap", url: "https://example.com" }] } });
    expect(screen.getByRole("link", { name: "https://example.com" })).toBeTruthy();
  });

  it("are left out one by one, and say why to the author of the page", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(none);
    draw({ buttons: { items: [{ label, url: "javascript:alert(1)" }, { label: "Kept", route: 3 }] } });
    expect(screen.queryByRole("link", { name: "Go" })).toBeNull();
    expect(screen.getByRole("link", { name: "Kept" })).toBeTruthy();
    expect(warn.mock.calls.flat().join(" ")).toContain("buttons.items[0]");
  });

  it("are not there for a site that turns them off", () => {
    draw({ buttons: { items: [{ label, route: 3 }] } }, { containerButtons: { enabled: false } });
    expect(group()).toEqual([]);
  });
});
