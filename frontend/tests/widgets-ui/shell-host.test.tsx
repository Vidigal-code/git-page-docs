// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PageContentArea } from "@/widgets/docs-shell/ui/page-content-area";
import { DocsShellMenuTree } from "@/widgets/docs-shell/ui/docs-shell-menu-tree";
import { ShellHostProvider, type HostedContainer, type HostedMenuItem, type ShellHost } from "@/widgets/docs-shell";
import type { MenuNode } from "@/widgets/docs-shell/model/menu-tree";
import { useContainerPagination } from "@/widgets/docs-shell/model/use-container-pagination";
import { useDocsShellNavigationState } from "@/widgets/docs-shell/model/use-docs-shell-navigation-state";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { makeDocsData } from "../widgets-model/fixtures";
import type { LoadedDocsData, LoadedMdContent, LoadedPage } from "@/entities/docs";

afterEach(cleanup);

function Harness({ data, isUrlFullscreen = false }: Readonly<{ data: LoadedDocsData; isUrlFullscreen?: boolean }>) {
  const nav = useDocsShellNavigationState({ data, language: "en", setSidebarOpen: () => undefined, setMenuOpen: () => undefined });
  const labels = useDocsShellLabels(data, "en");
  return <PageContentArea currentPage={data.pages?.[0]} data={data} language="en" labels={labels} browse={nav.browse} isUrlFullscreen={isUrlFullscreen} navigation={{
    routeGuideEnabled: false, breadcrumbTrail: [], onMenuClick: nav.onMenuClick, homePathClick: undefined, homeAncestorKeys: [],
    routeGuideIconConfig: resolveRouteGuideIconConfig({}, false, ""),
    audioRouteControlsConfig: { playLabel: "Play", pauseLabel: "Pause", restartLabel: "Restart", loopOnLabel: "Loop", loopOffLabel: "Stop loop" },
  }} />;
}

function markdown(routeId: number, title: string): LoadedMdContent {
  return { routeId, config: { id: routeId, path: { en: `${title}.md` } }, markdownByLanguage: { en: `<h1>${title}</h1>` }, sourceByLanguage: { en: `# ${title}` } };
}

const HOST: ShellHost = {
  containerControls: ({ type, routeId }) => <button type="button">{`edit ${type} ${routeId}`}</button>,
  pageControls: pageId => <button type="button">{`edit page ${pageId}`}</button>,
};

const composed = (blocks: LoadedPage["blocks"]): LoadedDocsData => makeDocsData({ pages: [{ id: 39, blocks }] });
const hosted = (name: string): HTMLElement | null => screen.queryByRole("button", { name });
const isBefore = (first: Element, second: Element): boolean => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

it("puts the controls of the page that hosts the documentation above each container and above a page made of several", () => {
  const data = composed([
    { id: "text", type: "md", content: markdown(1, "First") },
    { id: "frame", type: "html", content: { routeId: 3, config: { id: 3, titleIsVisible: true, title: { en: "Embedded" } }, htmlByLanguage: { en: "<p>Page</p>" } } },
  ]);
  render(<ShellHostProvider value={HOST}><Harness data={data} /></ShellHostProvider>);

  const [page, text, frame] = [hosted("edit page 39"), hosted("edit md 1"), hosted("edit html 3")];
  if (!page || !text || !frame) throw new Error("The controls of the host were not drawn.");
  expect(isBefore(page, text)).toBe(true);
  expect(isBefore(text, screen.getByRole("heading", { name: "First" }))).toBe(true);
  expect(isBefore(screen.getByRole("heading", { name: "First" }), frame)).toBe(true);
  expect(isBefore(frame, screen.getByRole("heading", { name: "Embedded" }))).toBe(true);
});

it("draws the controls of a container right before the container, beside it, which is how a press on it is told from one on another", () => {
  const data = composed([
    { id: "text", type: "md", content: markdown(1, "First") },
    { id: "other", type: "md", content: markdown(2, "Second") },
  ]);
  render(<ShellHostProvider value={HOST}><Harness data={data} /></ShellHostProvider>);

  const [first, second] = [hosted("edit md 1"), hosted("edit md 2")];
  if (!first || !second) throw new Error("The controls of the host were not drawn.");
  const [firstTitle, secondTitle] = [screen.getByRole("heading", { name: "First" }), screen.getByRole("heading", { name: "Second" })];
  expect(first.nextElementSibling?.contains(firstTitle)).toBe(true);
  expect(first.nextElementSibling?.contains(secondTitle)).toBe(false);
  expect(second.nextElementSibling?.contains(secondTitle)).toBe(true);
  expect(second.nextElementSibling?.contains(firstTitle)).toBe(false);
});

it("names the route a page of its own shows", () => {
  render(<ShellHostProvider value={HOST}><Harness data={makeDocsData({ pages: [{ id: 7, md: markdown(7, "Alone") }] })} /></ShellHostProvider>);
  expect(hosted("edit md 7")).not.toBeNull();
  expect(hosted("edit page 7")).toBeNull();
});

it("tells its host the page a container is read in, and what a page made of several calls it", () => {
  const containerControls = vi.fn<(container: HostedContainer) => null>(() => null);
  const data = composed([
    { id: "text", type: "md", content: markdown(1, "First") },
    { id: "again", type: "md", content: markdown(1, "First") },
  ]);
  const { unmount } = render(<ShellHostProvider value={{ containerControls }}><Harness data={data} /></ShellHostProvider>);
  // The same route shown twice is two places of the page, told apart by what the page calls each.
  expect(containerControls.mock.calls.map(([container]) => container)).toEqual(expect.arrayContaining([
    { type: "md", routeId: 1, pageId: 39, blockName: "text" },
    { type: "md", routeId: 1, pageId: 39, blockName: "again" },
  ]));
  unmount();
  containerControls.mockClear();

  render(<ShellHostProvider value={{ containerControls }}><Harness data={makeDocsData({ pages: [{ id: 7, md: markdown(7, "Alone") }] })} /></ShellHostProvider>);
  expect(containerControls).toHaveBeenCalledWith({ type: "md", routeId: 7, pageId: 7, blockName: undefined });
});

/** The documentation with the pages its containers show one at a time, as the shell draws it. */
function PagedHarness({ data }: Readonly<{ data: LoadedDocsData }>) {
  const nav = useDocsShellNavigationState({ data, language: "en", setSidebarOpen: () => undefined, setMenuOpen: () => undefined });
  const labels = useDocsShellLabels(data, "en");
  const pagination = useContainerPagination({ data, language: "en", canAccess: () => true });
  return <PageContentArea currentPage={pagination.pages[0]} data={data} language="en" labels={labels} browse={nav.browse} navigation={{
    pagination,
    routeGuideEnabled: false, breadcrumbTrail: [], onMenuClick: nav.onMenuClick, homePathClick: undefined, homeAncestorKeys: [],
    routeGuideIconConfig: resolveRouteGuideIconConfig({}, false, ""),
    audioRouteControlsConfig: { playLabel: "Play", pauseLabel: "Pause", restartLabel: "Restart", loopOnLabel: "Loop", loopOffLabel: "Stop loop" },
  }} />;
}

/** A text that shows itself and then the text of another route, one at a time. */
function paged(routeId: number, next: number): LoadedMdContent {
  const first = markdown(routeId, "First");
  return { ...first, config: { ...first.config, pagination: { items: [{ routeId }, { routeId: next }] } } };
}

it("tells its host the page of a sequence a container shows, read in the page that shows the container", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
  const containerControls = vi.fn<(container: HostedContainer) => null>(() => null);
  const shown = (): HostedContainer | undefined => containerControls.mock.lastCall?.[0];

  // A page of one id: what is read is the page of the container, whatever page of its sequence is shown.
  const alone = render(<ShellHostProvider value={{ containerControls }}><PagedHarness data={makeDocsData({ pages: [{ id: 1, md: paged(1, 2) }, { id: 2, md: markdown(2, "Second") }] })} /></ShellHostProvider>);
  expect(shown()).toEqual({ type: "md", routeId: 1, pageId: 1, blockName: undefined });
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(screen.getByRole("heading", { name: "Second" })).not.toBeNull();
  expect(shown()).toEqual({ type: "md", routeId: 2, pageId: 1, blockName: undefined });
  alone.unmount();
  containerControls.mockClear();

  // A page made of several: the block keeps the name its page gives it.
  const data = makeDocsData({ pages: [{ id: 39, blocks: [{ id: "text", type: "md", content: paged(1, 2) }] }, { id: 2, md: markdown(2, "Second") }] });
  render(<ShellHostProvider value={{ containerControls }}><PagedHarness data={data} /></ShellHostProvider>);
  expect(shown()).toEqual({ type: "md", routeId: 1, pageId: 39, blockName: "text" });
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(shown()).toEqual({ type: "md", routeId: 2, pageId: 39, blockName: "text" });
  vi.unstubAllGlobals();
});

it("puts the controls of its host beside every item of the menu, the ones that only hold others included", () => {
  const leaf: MenuNode = { key: "install", id: 2, title: "Install", pathClick: "docs/install.md", active: true, level: 1, searchLabel: "Guide / Install", ancestorKeys: ["guide"], children: [] };
  const heading: MenuNode = { key: "section-md", id: -1, title: "Markdown", pathClick: "", active: false, level: 0, searchLabel: "Markdown", ancestorKeys: [], children: [], isSectionHeader: true, sectionType: "md" };
  const nodes: MenuNode[] = [heading, { key: "guide", id: 1, title: "Guide", pathClick: "", active: false, level: 0, searchLabel: "Guide", ancestorKeys: [], children: [leaf] }];
  const onItem = vi.fn<(item: HostedMenuItem) => void>();
  const onMenuClick = vi.fn<(pathClick: string) => void>();
  const host: ShellHost = { menuItemControls: item => <button type="button" onClick={() => onItem(item)}>{`edit item ${item.title}`}</button> };
  const tree = <DocsShellMenuTree nodes={nodes} keyPrefix="test" isNodeExpanded={() => true} onToggleNode={() => undefined} onMenuClick={onMenuClick} />;
  const { unmount } = render(<ShellHostProvider value={host}>{tree}</ShellHostProvider>);

  // The heading of a menu says the type its items are of, which an item does not.
  fireEvent.click(screen.getByRole("button", { name: "edit item Markdown" }));
  expect(onItem).toHaveBeenLastCalledWith({ title: "Markdown", pathClick: "", section: "md" });
  fireEvent.click(screen.getByRole("button", { name: "edit item Guide" }));
  expect(onItem).toHaveBeenLastCalledWith({ title: "Guide", pathClick: "", section: undefined });
  fireEvent.click(screen.getByRole("button", { name: "edit item Install" }));
  expect(onItem).toHaveBeenLastCalledWith({ title: "Install", pathClick: "docs/install.md", section: undefined });
  // A control of the host is not the item: pressing it opens nothing.
  expect(onMenuClick).not.toHaveBeenCalled();
  unmount();

  render(tree);
  expect(screen.queryByRole("button", { name: /^edit item / })).toBeNull();
  expect(screen.getByRole("button", { name: "Install" })).not.toBeNull();
});

it("keeps the controls of a page that has no container yet, for its host to give it some", () => {
  render(<ShellHostProvider value={HOST}><Harness data={composed([])} /></ShellHostProvider>);
  expect(hosted("edit page 39")).not.toBeNull();
});

it("leaves the documentation as it is where it has no host, and where it fills the screen", () => {
  const data = composed([{ id: "text", type: "md", content: markdown(1, "First") }]);
  const { unmount } = render(<Harness data={data} />);
  expect(screen.getByRole("heading", { name: "First" })).not.toBeNull();
  expect(screen.queryByRole("button", { name: /^edit / })).toBeNull();
  unmount();

  render(<ShellHostProvider value={HOST}><Harness data={data} isUrlFullscreen /></ShellHostProvider>);
  expect(screen.getByRole("heading", { name: "First" })).not.toBeNull();
  expect(screen.queryByRole("button", { name: /^edit / })).toBeNull();
});
