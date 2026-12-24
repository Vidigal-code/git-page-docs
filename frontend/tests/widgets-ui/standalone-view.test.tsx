// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveContainerActions, type LoadedDocsData, type LoadedPage } from "@/entities/docs";
import type { BrowseNavigationProps, BrowseState, ContentLabels } from "@/widgets/docs-shell/model/content-browse-props";
import { StandaloneLinkButton } from "@/widgets/docs-shell/ui/content-type-containers/standalone-link-button";
import { DocsShellStandaloneView } from "@/widgets/docs-shell/ui/docs-shell-standalone-view";

const contentArea = vi.hoisted(() => vi.fn());

vi.mock("@/widgets/docs-shell/ui/page-content-area", () => ({
  PageContentArea: (props: Record<string, unknown>) => {
    contentArea(props);
    return <div data-testid="content-area" />;
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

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
    />,
  );
}

describe("DocsShellStandaloneView", () => {
  it("renders only the requested content of the page, expanded", () => {
    renderView("mmd", { id: 71 });

    expect(screen.getByTestId("standalone-view").dataset.contentType).toBe("mmd");
    expect(screen.getByTestId("content-area")).toBeTruthy();
    expect(contentArea).toHaveBeenCalledWith(expect.objectContaining({ contentTypeFilter: "mmd", isUrlFullscreen: true }));
  });

  it("draws nothing of another page while the page of the address is still being opened", () => {
    renderView("video", undefined);

    const view = screen.getByTestId("standalone-view");
    expect(view.dataset.contentType).toBe("video");
    expect(view.textContent).toBe("");
    expect(screen.queryByTestId("content-area")).toBeNull();
  });
});

describe("side margin of the content-only view", () => {
  const sideMargin = () => {
    const { style } = screen.getByTestId("standalone-view");
    return ["min", "fluid", "max"].map((name) => style.getPropertyValue(`--standalone-side-${name}`));
  };

  it("is the default one for a content that does not configure it", () => {
    renderView("mmd", { id: 71 });
    expect(sideMargin()).toEqual(["20px", "4vw", "64px"]);
  });

  it("is the one the cover configures, in the language shown", () => {
    renderView("home", { id: 100, home: { documentByLanguage: { en: { sideMargin: { min: 8, max: 96, fluid: 6 } }, pt: { sideMargin: { min: 0, max: 0, fluid: 0 } } } } });
    expect(sideMargin()).toEqual(["8px", "6vw", "96px"]);
  });

  it("stays the default one when another content of a page with a cover is shown", () => {
    renderView("mmd", { id: 100, home: { documentByLanguage: { en: { sideMargin: { min: 8, max: 96, fluid: 6 } } } } });
    expect(sideMargin()).toEqual(["20px", "4vw", "64px"]);
  });
});

describe("StandaloneLinkButton", () => {
  it("is a named link that opens the content in a new tab", () => {
    const link = { href: "/?menu=en&id=12&only=audio", label: "Open only this content in a new tab" };
    render(<StandaloneLinkButton link={link} actions={resolveContainerActions(undefined, undefined)} />);

    const anchor = screen.getByRole("link", { name: link.label });
    expect(anchor.getAttribute("href")).toBe(link.href);
    expect(anchor.getAttribute("target")).toBe("_blank");
    expect(anchor.getAttribute("rel")).toBe("noopener");
  });
});
