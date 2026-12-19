// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { DocsShell } from "@/widgets/docs-shell";
import { DocsShellStandaloneView } from "@/widgets/docs-shell/ui/docs-shell-standalone-view";
import { DocsShellUrlFullscreenOverlay } from "@/widgets/docs-shell/ui/docs-shell-url-fullscreen-overlay";
import { useDocsShellNavigationState } from "@/widgets/docs-shell/model/use-docs-shell-navigation-state";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { INTRO, makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";
import type { LoadedDocsData, SiteConfig } from "@/entities/docs";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams(), router: { replace: vi.fn(), push: vi.fn() } }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/",
  useRouter: () => navigation.router,
}));

const VIEWPORT_HEIGHT = 800;
const BACK_TO_TOP = { name: "Back to top" };

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("innerHeight", VIEWPORT_HEIGHT);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() }));
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(VIEWPORT_HEIGHT * 3);
});

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

/** A site whose first page is one Markdown container that offers the way back to the top. */
function documentation(site: Partial<SiteConfig> = {}): LoadedDocsData {
  return makeDocsData({
    config: makeConfig({ site: makeSite({ aiChatEnabled: false, ...site }) }),
    pages: [{ id: 1, md: { routeId: 1, config: { id: 1, path: { en: INTRO }, backToTop: { enabled: true } }, markdownByLanguage: { en: "<h1>Intro</h1>" } } }],
  });
}

type View = "content-only" | "fullscreen";

function ViewHarness({ view }: Readonly<{ view: View }>) {
  const data = documentation();
  const nav = useDocsShellNavigationState({ data, language: "en", setSidebarOpen: () => undefined, setMenuOpen: () => undefined });
  const shared = {
    data, language: "en", isDarkMode: false, labels: useDocsShellLabels(data, "en"), browse: nav.browse,
    navigation: {
      routeGuideEnabled: false, breadcrumbTrail: [], onMenuClick: nav.onMenuClick, homePathClick: undefined, homeAncestorKeys: [],
      routeGuideIconConfig: resolveRouteGuideIconConfig({}, false, ""),
      audioRouteControlsConfig: { playLabel: "Play", pauseLabel: "Pause", restartLabel: "Restart", loopOnLabel: "Loop", loopOffLabel: "Stop loop" },
    },
  };
  return view === "content-only"
    ? <DocsShellStandaloneView {...shared} type="md" currentPage={data.pages?.[0]} unavailableLabel="Not available" />
    : <DocsShellUrlFullscreenOverlay {...shared} isOpen params={{ type: "md", lang: "en", file: INTRO }} onClose={() => undefined} />;
}

it("goes back to the top of the documentation page its container is in", () => {
  render(<DocsShell data={documentation({ backToTop: { enabled: false } })} />);
  const main = screen.getByRole("main");
  const button = within(within(main).getByTestId("container-end")).getByRole("button", BACK_TO_TOP);
  fireEvent.click(button);
  expect(document.activeElement).toBe(main);
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
});

it("stands beside the button of the page, which keeps its own setting", () => {
  render(<DocsShell data={documentation()} />);
  expect(screen.getAllByRole("button", BACK_TO_TOP)).toHaveLength(2);
});

it("goes back to the top of the content-only view, which is what scrolls there", () => {
  render(<ViewHarness view="content-only" />);
  const view = screen.getByTestId("standalone-view");
  fireEvent.click(within(view).getByRole("button", BACK_TO_TOP));
  expect(document.activeElement).toBe(view);
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
});

it("stays out of the fullscreen view opened from the address, where the page does not scroll", () => {
  render(<ViewHarness view="fullscreen" />);
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).getByRole("heading", { name: "Intro" })).toBeTruthy();
  expect(screen.queryByRole("button", BACK_TO_TOP)).toBeNull();
});
