// @vitest-environment jsdom
import { isValidElement, type ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toShellDocsData, type LoadedDocsData } from "@/entities/docs";
import { makeDocsData } from "../widgets-model/fixtures";

const loading = vi.hoisted(() => ({ result: undefined as unknown }));
vi.mock("@/processes/docs-loading", () => ({ loadDocsRouteData: async () => loading.result }));
vi.mock("@/widgets/docs-shell", () => ({ DocsShell: () => null }));
vi.mock("@/shared/lib/repository-search", () => ({ isRepositorySearchEnabled: () => true }));
vi.mock("next/navigation", () => ({
  notFound: () => { throw new Error("not found"); },
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

const FOOTER_LABEL = { en: "Project", pt: "Projeto" };

function fullData(overrides: Partial<LoadedDocsData> = {}): LoadedDocsData {
  const data = makeDocsData(overrides);
  data.config.translations = { footer: { footerLabel: FOOTER_LABEL }, notFound: { title: { en: "Not found" } } };
  data.activeVersion = { ...data.activeVersion!, projectLink: "https://example.com/project" };
  data.activeRepository = { owner: "octo", repo: "docs", requested: true, hasGitPageDocs: false, source: "remote" };
  data.themes = { "aurora-dark": { colors: { background: "#000000" }, components: {} } as LoadedDocsData["themes"][string] };
  return data;
}

/** What a page carries of the data it hands to a screen. */
const carried = (element: unknown): Record<string, unknown> => {
  if (!isValidElement(element)) throw new Error("The page gave no screen");
  return (element as ReactElement<{ data: Record<string, unknown> }>).props.data;
};

describe("toShellDocsData", () => {
  it("keeps what a screen shown in place of the documentation reads, and nothing of its pages", () => {
    const data = fullData();

    expect(toShellDocsData(data)).toEqual({
      config: { site: data.config.site, translations: { footer: { footerLabel: FOOTER_LABEL } } },
      activeVersion: { projectLink: "https://example.com/project" },
      activeRepository: data.activeRepository,
      availableLanguages: data.availableLanguages,
      layoutsConfig: data.layoutsConfig,
      themes: data.themes,
    });
  });

  it("leaves out what the documentation does not have", () => {
    const data = makeDocsData({ activeVersion: undefined });
    data.config.translations = undefined;

    const shell = toShellDocsData(data);

    expect(shell.activeVersion).toBeUndefined();
    expect(shell.config.translations).toBeUndefined();
    expect(Object.keys(shell)).not.toContain("activeVersion");
    expect(Object.keys(shell.config)).toEqual(["site"]);
  });
});

describe("a page shown in place of the documentation", () => {
  beforeEach(() => {
    loading.result = undefined;
  });

  const expectNoPages = (data: Record<string, unknown>) => {
    expect(Object.keys(data).sort()).toEqual(["activeRepository", "activeVersion", "availableLanguages", "config", "layoutsConfig", "themes"]);
    expect(Object.keys(data.config as object).sort()).toEqual(["site", "translations"]);
  };

  it("carries no page of the documentation to the search home", async () => {
    const { DocsRoutePage } = await import("@/page-slices/docs-route/ui/docs-route-page");
    loading.result = { data: fullData(), repositoryNotUsingGitPageDocs: true, shouldShowRepositorySearch: true };

    expectNoPages(carried(await DocsRoutePage({ repoSlug: undefined })));
  });

  it("carries no page of the documentation to the configuration error", async () => {
    const { DocsRoutePage } = await import("@/page-slices/docs-route/ui/docs-route-page");
    const configError = { kind: "outdatedFormat" as const, file: "gitpagedocs/config.json", keys: [] };
    loading.result = { data: fullData({ configError }), repositoryNotUsingGitPageDocs: false, shouldShowRepositorySearch: false };

    const screen = await DocsRoutePage({ repoSlug: undefined });

    expectNoPages(carried(screen));
    expect((screen as ReactElement<{ error: unknown }>).props.error).toEqual(configError);
  });

  it("carries no page of the documentation to the source viewer", async () => {
    const { default: SourceViewerRoutePage } = await import("@/app/source-viewer/[[...source]]/page");
    loading.result = { data: fullData(), repositoryNotUsingGitPageDocs: false, shouldShowRepositorySearch: true };

    expectNoPages(carried(await SourceViewerRoutePage({ params: Promise.resolve({ source: [] }) })));
  });

  it("still gives the documentation itself all of its pages", async () => {
    const { DocsRoutePage } = await import("@/page-slices/docs-route/ui/docs-route-page");
    const data = fullData();
    loading.result = { data, repositoryNotUsingGitPageDocs: false, shouldShowRepositorySearch: false };

    expect(carried(await DocsRoutePage({ repoSlug: undefined }))).toBe(data);
  });
});
