// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LoadedDocsData, LoadedPage } from "@/entities/docs";
import type { BrowseNavigationProps, BrowseState, ContentLabels } from "@/widgets/docs-shell/model/content-browse-props";
import { StandaloneLinkButton } from "@/widgets/docs-shell/ui/content-type-containers/standalone-link-button";
import { DocsShellStandaloneView } from "@/widgets/docs-shell/ui/docs-shell-standalone-view";

const contentArea = vi.hoisted(() => vi.fn());
const hierarchy = vi.hoisted(() => vi.fn());

vi.mock("@/widgets/docs-shell/ui/page-content-area", () => ({
  PageContentArea: (props: Record<string, unknown>) => {
    contentArea(props);
    return <div data-testid="content-area" />;
  },
}));

vi.mock("@/entities/docs", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/entities/docs")>()),
  resolvePageHierarchy: hierarchy,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const UNAVAILABLE = "This content is not available.";

function renderView(type: "md" | "mmd" | "video" | "home", page: unknown) {
  return render(
    <DocsShellStandaloneView
      type={type}
      currentPage={page as LoadedPage | undefined}
      data={{ config: {} } as LoadedDocsData}
      language="en"
      isDarkMode={false}
      labels={{} as ContentLabels}
      browse={{} as BrowseState}
      navigation={{} as BrowseNavigationProps}
      unavailableLabel={UNAVAILABLE}
    />,
  );
}

describe("DocsShellStandaloneView", () => {
  it("renders only the requested content of the page, expanded", () => {
    hierarchy.mockReturnValue(["mmd"]);
    renderView("mmd", { id: 71 });

    expect(screen.getByTestId("standalone-view").dataset.contentType).toBe("mmd");
    expect(screen.getByTestId("content-area")).toBeTruthy();
    expect(contentArea).toHaveBeenCalledWith(expect.objectContaining({ contentTypeFilter: "mmd", isUrlFullscreen: true }));
    expect(screen.queryByTestId("standalone-unavailable")).toBeNull();
  });

  it("accepts the content of a page made of ordered blocks", () => {
    renderView("video", { id: 39, blocks: [{ id: "a", type: "md", routeId: 1 }, { id: "b", type: "video", routeId: 5 }] });

    expect(screen.getByTestId("content-area")).toBeTruthy();
    expect(hierarchy).not.toHaveBeenCalled();
  });

  it.each([
    ["the page does not exist", undefined],
    ["the page has no content of that type", { id: 71 }],
    ["no block of the page has that type", { id: 39, blocks: [{ id: "a", type: "md", routeId: 1 }] }],
  ])("says the content is not available when %s", (_reason, page) => {
    hierarchy.mockReturnValue([]);
    renderView("video", page);

    expect(screen.getByRole("status").textContent).toBe(UNAVAILABLE);
    expect(screen.queryByTestId("content-area")).toBeNull();
  });
});

describe("side margin of the content-only view", () => {
  const sideMargin = () => {
    const { style } = screen.getByTestId("standalone-view");
    return ["min", "fluid", "max"].map((name) => style.getPropertyValue(`--standalone-side-${name}`));
  };

  it("is the default one for a content that does not configure it", () => {
    hierarchy.mockReturnValue(["mmd"]);
    renderView("mmd", { id: 71 });
    expect(sideMargin()).toEqual(["20px", "4vw", "64px"]);
  });

  it("is the one the cover configures, in the language shown", () => {
    hierarchy.mockReturnValue(["home"]);
    renderView("home", { id: 100, home: { documentByLanguage: { en: { sideMargin: { min: 8, max: 96, fluid: 6 } }, pt: { sideMargin: { min: 0, max: 0, fluid: 0 } } } } });
    expect(sideMargin()).toEqual(["8px", "6vw", "96px"]);
  });

  it("stays the default one when another content of a page with a cover is shown", () => {
    hierarchy.mockReturnValue(["mmd"]);
    renderView("mmd", { id: 100, home: { documentByLanguage: { en: { sideMargin: { min: 8, max: 96, fluid: 6 } } } } });
    expect(sideMargin()).toEqual(["20px", "4vw", "64px"]);
  });
});

describe("StandaloneLinkButton", () => {
  it("is a named link that opens the content in a new tab", () => {
    render(<StandaloneLinkButton link={{ href: "/?menu=en&id=12&only=audio", label: "Open only this content in a new tab" }} />);

    const link = screen.getByRole("link", { name: "Open only this content in a new tab" });
    expect(link.getAttribute("href")).toBe("/?menu=en&id=12&only=audio");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
  });
});
