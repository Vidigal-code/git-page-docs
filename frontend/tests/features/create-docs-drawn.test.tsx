// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen, waitFor } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LinkItem, LinksDocument, LoadedLayouts } from "@/entities/docs";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { format, type Project } from "@/page-slices/create-docs/model/project";
import { useStudioDocs } from "@/page-slices/create-docs/model/use-studio-docs";
import { useCardActions } from "@/page-slices/create-docs/ui/use-card-actions";
import { ShellHostProvider } from "@/widgets/docs-shell";
import { LinksContainer } from "@/widgets/docs-shell/ui/content-type-containers/links-container";
import { VERSION_FOLDER, official, withVersion } from "./create-docs-fixtures";

const LAYOUTS: LoadedLayouts = { layoutsConfig: { layouts: [] }, themes: {} };
const LIST = `${VERSION_FOLDER}en/links/useful.json`;
const CARDS = [{ title: "Repository", url: "https://example.test/code" }, { title: "Site", url: "https://example.test/" }];

function documentation(cards: readonly object[] = CARDS): Project {
  const project = withVersion(official(), (config) => {
    config.routesLinks = [{ id: 2, title: { en: "Useful" }, path: { en: LIST } }];
  });
  return { ...project, [LIST]: format({ items: cards as [] }) };
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the documentation a project draws", () => {
  it("says which project it was read from, which is another one until a change is drawn", async () => {
    const [first, second] = [documentation(), documentation([...CARDS].reverse())];
    const { result, rerender } = renderHook(({ files }) => useStudioDocs(files, LAYOUTS), { initialProps: { files: first } });
    expect(result.current.drawn).toBeUndefined();
    await waitFor(() => expect(result.current.drawn).toBe(first));

    rerender({ files: second });
    // What was drawn stays until the new one is ready, and still says what it is.
    expect(result.current.data).toBeTruthy();
    expect(result.current.drawn).toBe(first);
    await waitFor(() => expect(result.current.drawn).toBe(second));
  });
});

describe("the address of a file the page shows", () => {
  const GUIDE = `${VERSION_FOLDER}en/pdf/guide.pdf`;
  const withGuide = (byte: number): Project => {
    const project = withVersion(official(), (config) => {
      config.routesPdf = [{ id: 3, title: { en: "Guide" }, pdf: { pathPdf: { en: GUIDE } } }];
    });
    return { ...project, [GUIDE]: new Uint8Array([byte]) };
  };

  it("is let go of once the page that shows another in its place is drawn, and not before", async () => {
    const seen: string[] = [];
    vi.spyOn(URL, "createObjectURL").mockReturnValueOnce("blob:first").mockReturnValueOnce("blob:second");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(address => void seen.push(`lets go of ${address}`));
    function Page({ files }: Readonly<{ files: Project }>) {
      const { data } = useStudioDocs(files, LAYOUTS);
      const address = data?.pages?.find(page => page.pdf)?.pdf?.pathPdfByLanguage.en;
      useLayoutEffect(() => {
        if (address) seen.push(`shows ${address}`);
      }, [address]);
      return null;
    }
    const { rerender } = render(<Page files={withGuide(1)} />);
    await waitFor(() => expect(seen).toEqual(["shows blob:first"]));

    rerender(<Page files={withGuide(2)} />);
    await waitFor(() => expect(seen).toHaveLength(3));
    expect(seen).toEqual(["shows blob:first", "shows blob:second", "lets go of blob:first"]);
  });
});

describe("a press on a card that is drawn as the documentation no longer is", () => {
  it("changes nothing: the place it says is of the list as it was", () => {
    const apply = vi.fn();
    const attempt = vi.fn((done: () => unknown) => { done(); });
    const files = documentation();
    const { result, rerender } = renderHook(({ isDrawn }) => useCardActions({ files, isDrawn, language: "en", texts: getStudioTexts("en"), apply, attempt, edit: vi.fn() }), { initialProps: { isDrawn: false } });

    act(() => result.current.changeCards({ type: "links", id: 2 }, { kind: "remove", position: 0 }));
    expect(attempt).not.toHaveBeenCalled();
    expect(apply).not.toHaveBeenCalled();

    rerender({ isDrawn: true });
    act(() => result.current.changeCards({ type: "links", id: 2 }, { kind: "remove", position: 0 }));
    expect(apply).toHaveBeenCalledTimes(1);
  });
});

describe("a card whose list is arranged in another order", () => {
  const card = (title: string, url: string): LinkItem => ({ title, url, target: "newTab", button: { iconVisible: true, width: "full" } });
  const CODE = card("Repository", "https://example.test/code");
  const SITE = card("Site", "https://example.test/");
  const listOf = (...items: LinkItem[]): LinksDocument => ({ columns: 1, pageSize: 4, items, issues: [] });
  const page = (document: LinksDocument) => (
    <ShellHostProvider value={{ cardControls: ({ name, position }) => <button type="button">{`${name} at ${position}`}</button> }}>
      <LinksContainer language="en" fullscreenExpandLabel="Fullscreen" fullscreenCloseLabel="Close" document={document} config={{ id: 2 }} />
    </ShellHostProvider>
  );

  it("is the same card in its new place, so the button that moved it keeps the focus and moves it again", () => {
    const { rerender } = render(page(listOf(CODE, SITE)));
    const button = screen.getByRole("button", { name: "Repository at 0" });
    button.focus();

    rerender(page(listOf(SITE, { ...CODE })));

    expect(screen.getByRole("button", { name: "Repository at 1" })).toBe(button);
    expect(document.activeElement).toBe(button);
  });

  it("is told from another card that says the same by which time the list says it", () => {
    const { rerender } = render(page(listOf(CODE, { ...CODE }, SITE)));
    expect(screen.getAllByTestId("link-item")).toHaveLength(3);
    const site = screen.getByRole("button", { name: "Site at 2" });

    rerender(page(listOf(CODE, SITE)));

    expect(screen.getAllByTestId("link-item")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Site at 1" })).toBe(site);
  });
});
