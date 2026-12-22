// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { PageContentArea } from "@/widgets/docs-shell/ui/page-content-area";
import { useDocsShellNavigationState } from "@/widgets/docs-shell/model/use-docs-shell-navigation-state";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { makeDocsData } from "../widgets-model/fixtures";
import { CONTENT_TYPES } from "@/entities/docs/model/types/config";
import { DEFAULT_HOME_MOTION, type CodeDocument, type ContentType, type ContentTypeRouteConfig, type HomeDocument, type LoadedDocsData, type LoadedPage, type MermaidDocument } from "@/entities/docs";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));
vi.mock("@/shared/lib/mermaid/render-mermaid", async (original) => ({
  ...(await original<typeof import("@/shared/lib/mermaid/render-mermaid")>()),
  renderMermaid: () => Promise.resolve(null),
}));

const PAGE_TOP_ID = "page-top";
const VIEWPORT_HEIGHT = 800;
const ROUTE_ID = 7;

beforeEach(() => {
  vi.stubGlobal("innerHeight", VIEWPORT_HEIGHT);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  // No file and no repository is ever answered: only the frame around each content matters here.
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => undefined)));
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(VIEWPORT_HEIGHT * 3);
});

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const DIAGRAM: MermaidDocument = {
  source: "flowchart LR\n  cart --> pay", fileName: "checkout.mmd", scenarios: [], details: [], issues: [],
  playback: { stepDurationMs: 1000, speeds: [1], defaultSpeed: 1, autoPlay: false, loop: false },
};
const PROGRAM: CodeDocument = {
  language: "javascript", source: "console.log(1);", fileName: "one.js", input: "", steps: [], breakpoints: [], issues: [],
  playback: { stepDurationMs: 1000, speeds: [1], defaultSpeed: 1 },
};
const CARDS = { columns: 1, pageSize: 4, items: [], issues: [] };
const COVER: HomeDocument = { title: "Project", motion: DEFAULT_HOME_MOTION, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] };

/** A page that is one content of each type, whose route is `config`. */
const PAGES: Record<ContentType, (config: ContentTypeRouteConfig) => Omit<LoadedPage, "id">> = {
  md: (config) => ({ md: { routeId: ROUTE_ID, config, markdownByLanguage: { en: "<h1>Lesson</h1>" } } }),
  "source-viewer": (config) => ({ sourceViewer: { routeId: ROUTE_ID, config, sourceViewerPath: "https://github.com/demo/docs/tree/main" } }),
  html: (config) => ({ html: { routeId: ROUTE_ID, config, htmlByLanguage: { en: "<p>Lesson</p>" } } }),
  video: (config) => ({ video: { routeId: ROUTE_ID, config, videoTypeByLanguage: { en: "mp4" }, pathVideoByLanguage: { en: "/lesson.mp4" } } }),
  audio: (config) => ({ audio: { routeId: ROUTE_ID, config, audioTypeByLanguage: { en: "wav" }, pathAudioByLanguage: { en: "/lesson.wav" } } }),
  pdf: (config) => ({ pdf: { routeId: ROUTE_ID, config, pathPdfByLanguage: { en: "https://example.com/guide.pdf" } } }),
  mmd: (config) => ({ mmd: { routeId: ROUTE_ID, config, documentByLanguage: { en: DIAGRAM } } }),
  code: (config) => ({ code: { routeId: ROUTE_ID, config, documentByLanguage: { en: PROGRAM } } }),
  downloads: (config) => ({ downloads: { routeId: ROUTE_ID, config, documentByLanguage: { en: CARDS } } }),
  home: (config) => ({ home: { routeId: ROUTE_ID, config, documentByLanguage: { en: COVER } } }),
  links: (config) => ({ links: { routeId: ROUTE_ID, config, documentByLanguage: { en: CARDS } } }),
};

function Harness({ data }: Readonly<{ data: LoadedDocsData }>) {
  const nav = useDocsShellNavigationState({ data, language: "en", setSidebarOpen: () => undefined, setMenuOpen: () => undefined });
  const labels = useDocsShellLabels(data, "en");
  return (
    <main id={PAGE_TOP_ID} tabIndex={-1}>
      <PageContentArea pageTopId={PAGE_TOP_ID} currentPage={data.pages?.[0]} data={data} language="en" labels={labels} browse={nav.browse} navigation={{
        routeGuideEnabled: false, breadcrumbTrail: [], onMenuClick: nav.onMenuClick, homePathClick: undefined, homeAncestorKeys: [],
        routeGuideIconConfig: resolveRouteGuideIconConfig({}, false, ""),
        audioRouteControlsConfig: { playLabel: "Play", pauseLabel: "Pause", restartLabel: "Restart", loopOnLabel: "Loop", loopOffLabel: "Stop loop" },
      }} />
    </main>
  );
}

function renderPage(type: ContentType, backToTop: ContentTypeRouteConfig["backToTop"]): void {
  render(<Harness data={makeDocsData({ pages: [{ id: ROUTE_ID, ...PAGES[type]({ id: ROUTE_ID, backToTop }) }] })} />);
}

/** A container that arrives after the page, as the cover does, is read and prepared the first time it is asked for, which takes a while under test. */
const ARRIVAL = { timeout: 30_000 };

it.each(CONTENT_TYPES)("offers the way back to the top of the page at the end of a %s container whose route asks for it", { timeout: 2 * ARRIVAL.timeout }, async (type) => {
  renderPage(type, { enabled: true });
  const end = await screen.findByTestId("container-end", undefined, ARRIVAL);
  // Such a container measures the page once it is there.
  expect(await within(end).findByRole("button", { name: "Back to top" }, ARRIVAL)).toBeTruthy();
});
