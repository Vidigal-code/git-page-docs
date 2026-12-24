// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PageContentArea } from "@/widgets/docs-shell/ui/page-content-area";
import { useContainerPagination } from "@/widgets/docs-shell/model/use-container-pagination";
import { useDocsShellNavigationState } from "@/widgets/docs-shell/model/use-docs-shell-navigation-state";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { expandVersionConfig } from "@/entities/docs/lib/expand-version-config";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";
import type { ContentTypeRouteConfig, LoadedDocsData, SiteConfig } from "@/entities/docs";

const ROUTE_ID = 1;
const DOCUMENT = '<h1 id="overview">Overview</h1><h2 id="packages">Packages</h2><h3 id="stack">Stack</h3>';

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
  vi.stubGlobal("IntersectionObserver", class { observe(): void { /* nothing is scrolled here */ } disconnect(): void { /* nothing was observed */ } });
});

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const everyRoute = (): boolean => true;

function Harness({ data }: Readonly<{ data: LoadedDocsData }>) {
  const nav = useDocsShellNavigationState({ data, language: "en", setSidebarOpen: () => undefined, setMenuOpen: () => undefined });
  const labels = useDocsShellLabels(data, "en");
  const pagination = useContainerPagination({ data, language: "en", canAccess: everyRoute });
  return (
    <main>
      <PageContentArea currentPage={pagination.pages[0]} data={data} language="en" labels={labels} browse={nav.browse} navigation={{
        pagination,
        routeGuideEnabled: false, breadcrumbTrail: [], onMenuClick: nav.onMenuClick, homePathClick: undefined, homeAncestorKeys: [],
        routeGuideIconConfig: resolveRouteGuideIconConfig({}, false, ""),
        audioRouteControlsConfig: { playLabel: "Play", pauseLabel: "Pause", restartLabel: "Restart", loopOnLabel: "Loop", loopOffLabel: "Stop loop" },
      }} />
    </main>
  );
}

/** A document with a guide, as its route and its site configure it. */
function renderDocument(route: Partial<ContentTypeRouteConfig> = {}, site: Partial<SiteConfig> = {}): void {
  const config: ContentTypeRouteConfig = { id: ROUTE_ID, path: { en: "overview.md" }, routeGuideBrand: true, ...route };
  const pages = [{ id: ROUTE_ID, md: { routeId: ROUTE_ID, config, markdownByLanguage: { en: DOCUMENT } } }];
  render(<Harness data={makeDocsData({ pages, config: makeConfig({ site: makeSite(site) }) })} />);
}

/** Where the entries of the guide stand, on a wide and on a narrow screen. */
function entryAlignment(): { wide: string | undefined; narrow: string | undefined } {
  const { alignment, narrowAlignment } = screen.getByRole("navigation", { name: "Table of contents" }).dataset;
  return { wide: alignment, narrow: narrowAlignment };
}

it.each(["left", "center", "right"] as const)("sets the entries of the guide at the %s on every screen when its route asks for it", (alignment) => {
  renderDocument({ routeGuideBrandAlignment: alignment });
  expect(entryAlignment()).toEqual({ wide: alignment, narrow: alignment });
});

it("gives every guide the alignment of the site, and a route that writes one its own", () => {
  renderDocument({}, { routeGuideBrandAlignmentDefault: "right" });
  expect(entryAlignment()).toEqual({ wide: "right", narrow: "right" });
  cleanup();
  renderDocument({ routeGuideBrandAlignment: "left" }, { routeGuideBrandAlignmentDefault: "right" });
  expect(entryAlignment()).toEqual({ wide: "left", narrow: "left" });
});

it.each([
  { position: undefined, wide: "center" },
  { position: "center", wide: "center" },
  { position: "left", wide: "left" },
  { position: "right", wide: "left" },
] as const)("leaves the entries where they stood when nothing sets them: a guide standing at $position", ({ position, wide }) => {
  renderDocument({ routeGuideBrandPosition: position });
  expect(entryAlignment()).toEqual({ wide, narrow: "center" });
});

it("tells its box where its entries stand, for it to keep the same room at both sides", () => {
  renderDocument({ routeGuideBrandPosition: "left" });
  const box = screen.getByRole("complementary", { name: "Table of contents" });
  expect({ wide: box.dataset.alignment, narrow: box.dataset.narrowAlignment }).toEqual({ wide: "left", narrow: "center" });
});

it("aligns the guide apart from where it stands", () => {
  renderDocument({ routeGuideBrandPosition: "left", routeGuideBrandAlignment: "right" });
  expect(screen.getByRole("complementary", { name: "Table of contents" }).dataset.position).toBe("left");
  expect(entryAlignment()).toEqual({ wide: "right", narrow: "right" });
});

it("counts an alignment it cannot use as left out", () => {
  renderDocument({ routeGuideBrandAlignment: "middle" as never }, { routeGuideBrandAlignmentDefault: "right" });
  expect(entryAlignment()).toEqual({ wide: "right", narrow: "right" });
});

it("applies the alignment of the route defaults of a version, which a route replaces with its own", () => {
  const version = expandVersionConfig<{ routeDefaults: Partial<ContentTypeRouteConfig>; routesMd: ContentTypeRouteConfig[] }>({
    routeDefaults: { routeGuideBrandAlignment: "right" },
    routesMd: [{ id: 1 }, { id: 2, routeGuideBrandAlignment: "left" }],
  });
  renderDocument(version.routesMd[0]);
  expect(entryAlignment()).toEqual({ wide: "right", narrow: "right" });
  cleanup();
  renderDocument(version.routesMd[1]);
  expect(entryAlignment()).toEqual({ wide: "left", narrow: "left" });
});
