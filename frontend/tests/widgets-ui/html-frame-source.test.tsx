// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PageContentArea } from "@/widgets/docs-shell/ui/page-content-area";
import { useDocsShellNavigationState } from "@/widgets/docs-shell/model/use-docs-shell-navigation-state";
import { useDocsShellLabels } from "@/widgets/docs-shell/model/use-docs-shell-labels";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import type { ContentTypeRouteConfig, LoadedDocsData } from "@/entities/docs";
import { makeDocsData } from "../widgets-model/fixtures";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

const SITE_REPOSITORY_VARIABLE = "NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY";
const SITE_COMMIT_VARIABLE = "NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT";
const SITE_REPOSITORY = { owner: "Vidigal-code", repo: "git-page-docs" };
const ROUTE_ID = 7;
const PAGE_TOP_ID = "page-top";

beforeEach(() => {
  vi.stubEnv(SITE_REPOSITORY_VARIABLE, `${SITE_REPOSITORY.owner}/${SITE_REPOSITORY.repo}`);
  vi.stubEnv(SITE_COMMIT_VARIABLE, "0123456789abcdef0123456789abcdef01234567");
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  // No file and no repository is ever answered: only the frame of the page matters here.
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => undefined)));
});

afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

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

/** The sandbox of the frame of an HTML route of the documentation of `activeRepository`. */
function sandboxFor(activeRepository: LoadedDocsData["activeRepository"], route: Partial<ContentTypeRouteConfig>, html = ""): string[] {
  const config: ContentTypeRouteConfig = { id: ROUTE_ID, ...route };
  render(<Harness data={makeDocsData({ activeRepository, pages: [{ id: ROUTE_ID, html: { routeId: ROUTE_ID, config, htmlByLanguage: { en: html } } }] })} />);
  return screen.getByTitle("HTML content").getAttribute("sandbox")?.split(" ") ?? [];
}

const ownAddress = () => ({ url: { en: `${window.location.origin}/introduction-guide/` } });

it("keeps the origin of a page of the site when the site shows its own repository by its address", () => {
  expect(sandboxFor({ source: "remote", requested: true, ...SITE_REPOSITORY }, ownAddress())).toContain("allow-same-origin");
});

it("keeps the origin of an inline page of the repository the site was built from", () => {
  expect(sandboxFor({ source: "remote", requested: true, ...SITE_REPOSITORY }, {}, "<p>Own</p>")).toContain("allow-same-origin");
});

it("gives no origin to a page of the site that another repository names, nor to its inline pages", () => {
  const visited = { source: "remote", requested: true, owner: "someone", repo: "git-page-docs" } as const;

  expect(sandboxFor(visited, ownAddress())).not.toContain("allow-same-origin");
  cleanup();
  expect(sandboxFor(visited, {}, "<p>Visited</p>")).not.toContain("allow-same-origin");
});

it("gives no origin to the repository the site was built from when the build named no commit", () => {
  vi.stubEnv(SITE_COMMIT_VARIABLE, "");

  expect(sandboxFor({ source: "remote", requested: true, ...SITE_REPOSITORY }, {}, "<p>Own</p>")).not.toContain("allow-same-origin");
});
