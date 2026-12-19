// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { FiChevronsUp } from "react-icons/fi";
import { PageContentArea } from "@/widgets/docs-shell/ui/page-content-area";
import { useContainerPagination } from "@/widgets/docs-shell/model/use-container-pagination";
import { useDocsShellNavigationState } from "@/widgets/docs-shell/model/use-docs-shell-navigation-state";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";
import type { ContentTypeRouteConfig, LoadedDocsData, LoadedMdContent, LoadedPage, SiteConfig } from "@/entities/docs";

const PAGE_TOP_ID = "page-top";
const VIEWPORT_HEIGHT = 800;
const TALL_PAGE_HEIGHT = VIEWPORT_HEIGHT * 3;
const BACK_TO_TOP = { name: "Back to top" };
const ON = { backToTop: { enabled: true } };

function setPageHeight(height: number): void {
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(height);
}

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("innerHeight", VIEWPORT_HEIGHT);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
  setPageHeight(TALL_PAGE_HEIGHT);
});

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const everyRoute = (): boolean => true;

function Harness({ data, pageTopId }: Readonly<{ data: LoadedDocsData; pageTopId: string | undefined }>) {
  const nav = useDocsShellNavigationState({ data, language: "en", setSidebarOpen: () => undefined, setMenuOpen: () => undefined });
  const labels = useDocsShellLabels(data, "en");
  const pagination = useContainerPagination({ data, language: "en", canAccess: everyRoute });
  return (
    <main id={PAGE_TOP_ID} tabIndex={-1}>
      <PageContentArea pageTopId={pageTopId} currentPage={pagination.pages[0]} data={data} language="en" labels={labels} browse={nav.browse} navigation={{
        pagination,
        routeGuideEnabled: false, breadcrumbTrail: [], onMenuClick: nav.onMenuClick, homePathClick: undefined, homeAncestorKeys: [],
        routeGuideIconConfig: resolveRouteGuideIconConfig({}, false, ""),
        audioRouteControlsConfig: { playLabel: "Play", pauseLabel: "Pause", restartLabel: "Restart", loopOnLabel: "Loop", loopOffLabel: "Stop loop" },
      }} />
    </main>
  );
}

interface Documentation {
  pages: LoadedPage[];
  site?: Partial<SiteConfig>;
  /** Left out where the page is not what scrolls, as inside a fullscreen view. */
  pageTopId?: string | null;
}

function renderDocumentation({ pages, site, pageTopId = PAGE_TOP_ID }: Documentation): void {
  render(<Harness data={makeDocsData({ pages, config: makeConfig({ site: makeSite(site) }) })} pageTopId={pageTopId ?? undefined} />);
}

function markdown(routeId: number, options: Partial<ContentTypeRouteConfig> = {}): LoadedMdContent {
  return { routeId, config: { id: routeId, path: { en: `lesson-${routeId}.md` }, ...options }, markdownByLanguage: { en: `<h1>Lesson ${routeId}</h1>` } };
}

function containerEnds(): HTMLElement[] {
  return screen.queryAllByTestId("container-end");
}

it("offers the way back to the top of the page at the end of a container whose route asks for it", () => {
  renderDocumentation({ pages: [{ id: 1, md: markdown(1, ON) }] });
  fireEvent.click(screen.getByRole("button", BACK_TO_TOP));
  expect(document.activeElement).toBe(screen.getByRole("main"));
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
});

it("leaves a container as it was when neither its route nor the site asks for the button", () => {
  renderDocumentation({ pages: [{ id: 1, md: markdown(1) }] });
  expect(screen.queryByRole("button", BACK_TO_TOP)).toBeNull();
  expect(containerEnds()).toEqual([]);
});

it.each([
  { height: TALL_PAGE_HEIGHT - 1, backToTop: { enabled: true }, shown: false },
  { height: TALL_PAGE_HEIGHT, backToTop: { enabled: true, minPageHeightViewports: 4 }, shown: false },
  { height: VIEWPORT_HEIGHT * 2, backToTop: { enabled: true, minPageHeightViewports: 2 }, shown: true },
])("shows the button only on a page as tall as its options ask: $height px, $backToTop", ({ height, backToTop, shown }) => {
  setPageHeight(height);
  renderDocumentation({ pages: [{ id: 1, md: markdown(1, { backToTop }) }] });
  expect(screen.queryAllByRole("button", BACK_TO_TOP)).toHaveLength(shown ? 1 : 0);
});

it("is turned on by the site for every container, and turned off by a route for its own", () => {
  renderDocumentation({
    site: { containerBackToTop: { enabled: true } },
    pages: [{ id: 9, blocks: [
      { id: "first", type: "md", content: markdown(1) },
      { id: "second", type: "md", content: markdown(2, { backToTop: { enabled: false } }) },
      { id: "third", type: "md", content: markdown(3) },
    ] }],
  });
  const ends = containerEnds();
  expect(ends).toHaveLength(2);
  for (const end of ends) expect(within(end).getByRole("button", BACK_TO_TOP)).toBeTruthy();
});

it("stands beside the pagination that closes its container, where that pagination stands", () => {
  renderDocumentation({
    site: { containerPagination: { alignment: "left" } },
    pages: [
      { id: 1, md: markdown(1, { ...ON, pagination: { items: [{ routeId: 1 }, { routeId: 2 }] } }) },
      { id: 2, md: markdown(2) },
    ],
  });
  const [end] = containerEnds();
  const pages = within(end).getByRole("navigation", { name: "Pages" });
  const button = within(end).getByRole("button", BACK_TO_TOP);
  expect(end.dataset.alignment).toBe("left");
  // The button closes the row: it comes after the controls of the pagination.
  expect(pages.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(within(pages).getAllByRole("button").map((control) => control.getAttribute("aria-label"))).toEqual(["First page", "Previous page", "Next page", "Last page"]);
});

it("stands alone at the end of a container without pagination, where its own options set it", () => {
  renderDocumentation({ pages: [{ id: 1, md: markdown(1, { backToTop: { enabled: true, alignment: "center" } }) }] });
  const [end] = containerEnds();
  expect(end.dataset.alignment).toBe("center");
  expect(within(end).queryByRole("navigation")).toBeNull();
  expect(end.children).toHaveLength(1);
});

it("keeps its own place at the end of a container whose pagination stands at the top", () => {
  renderDocumentation({
    site: { containerPagination: { alignment: "left", placement: "top" } },
    pages: [
      { id: 1, md: markdown(1, { backToTop: { enabled: true, alignment: "center" }, pagination: { items: [{ routeId: 1 }, { routeId: 2 }] } }) },
      { id: 2, md: markdown(2) },
    ],
  });
  const [end] = containerEnds();
  expect(end.dataset.alignment).toBe("center");
  expect(within(end).queryByRole("navigation")).toBeNull();
  expect(screen.getByRole("navigation", { name: "Pages" }).compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it("follows the route that owns a paginated container on every one of its pages", () => {
  renderDocumentation({ pages: [
    { id: 1, md: markdown(1, { ...ON, pagination: { items: [{ routeId: 1 }, { routeId: 2 }] } }) },
    { id: 2, md: markdown(2, { backToTop: { enabled: false } }) },
  ] });
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(screen.getByRole("heading", { name: "Lesson 2" })).toBeTruthy();
  expect(screen.getByRole("button", BACK_TO_TOP)).toBeTruthy();
});

it("is not offered where the page is not what scrolls", () => {
  renderDocumentation({ pageTopId: null, pages: [{ id: 1, md: markdown(1, ON) }] });
  expect(containerEnds()).toEqual([]);
  expect(screen.queryByRole("button", BACK_TO_TOP)).toBeNull();
});

it("is drawn as its icon alone, or as its text when its options ask for it", () => {
  renderDocumentation({ pages: [{ id: 9, blocks: [
    { id: "icon", type: "md", content: markdown(1, ON) },
    { id: "text", type: "md", content: markdown(2, { backToTop: { enabled: true, display: "text" } }) },
  ] }] });
  const [icon, text] = screen.getAllByRole("button", BACK_TO_TOP);
  expect(icon.textContent).toBe("");
  expect(icon.querySelector("svg")).not.toBeNull();
  expect(text.textContent).toBe("Back to top");
  expect(text.querySelector("svg")).toBeNull();
});

it("draws the icon its options name, in the size they set", async () => {
  renderDocumentation({ pages: [{ id: 1, md: markdown(1, { backToTop: { enabled: true, icon: "FiChevronsUp", iconSize: "28px" } }) }] });
  const button = screen.getByRole("button", BACK_TO_TOP);
  expect(button.querySelector("span")?.style.fontSize).toBe("28px");
  const named = render(<FiChevronsUp />).container.querySelector("svg")?.innerHTML;
  await waitFor(() => expect(button.querySelector("svg")?.innerHTML).toBe(named));
});

it("is called what the language of the reader calls it", () => {
  renderDocumentation({ site: { langmenu: { en: { backToTop: "Return to the beginning" } } }, pages: [{ id: 1, md: markdown(1, ON) }] });
  const button = screen.getByRole("button", { name: "Return to the beginning" });
  expect(button.getAttribute("title")).toBe("Return to the beginning");
});

it("returns without animation for a reader who asked for less motion", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(prefers-reduced-motion: reduce)", media: query }));
  renderDocumentation({ pages: [{ id: 1, md: markdown(1, ON) }] });
  fireEvent.click(screen.getByRole("button", BACK_TO_TOP));
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
});
