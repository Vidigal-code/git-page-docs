// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { act, renderHook, cleanup } from "@testing-library/react";
import { useFocusMode } from "@/widgets/docs-shell/model/use-focus-mode";
import type { SoughtHeading } from "@/widgets/docs-shell/model/use-sought-heading";

const INTRO = "<p>Welcome to the guide.</p>";
const H1 = "<h1 id=\"install\">Install</h1><p>Run the installer.</p>";
const H2 = "<h2 id=\"configure\">Configure</h2><p>Edit config.json.</p>";
const THREE_PAGES = `${INTRO}\n${H1}\n${H2}`;

afterEach(cleanup);

/** The reading mode of a document, open. */
function openReading(html: string) {
  const hook = renderHook(({ text }) => useFocusMode(text), { initialProps: { text: html } });
  act(() => hook.result.current.openFocusMode());
  return hook;
}

describe("useFocusMode", () => {
  it("keeps focus open and resets its section when the document identity changes", () => {
    const { result, rerender } = renderHook(({ documentId }) => useFocusMode(THREE_PAGES, documentId), {
      initialProps: { documentId: "first:en" },
    });
    act(() => result.current.openFocusMode());
    act(() => result.current.onFocusModeNavigate("next"));
    expect(result.current.focusModeCurrentHtml).toBe(H1);

    rerender({ documentId: "second:en" });
    expect(result.current.focusModeOpen).toBe(true);
    expect(result.current.focusModeCurrentHtml).toBe(INTRO);
    rerender({ documentId: "first:en" });
    expect(result.current.focusModeCurrentHtml).toBe(INTRO);
  });

  it("yields no pages for empty markdown and falls back to the raw html", () => {
    const { result } = openReading("   ");
    expect(result.current.focusModePages).toEqual([]);
    expect(result.current.focusModeCurrentHtml).toBe("   ");
    expect(result.current.safeFocusModePageIndex).toBe(0);
    expect(result.current.canFocusModeGoPrevious).toBe(false);
    expect(result.current.canFocusModeGoNext).toBe(false);
  });

  it("keeps heading-less markdown as a single trimmed page", () => {
    const { result } = openReading("  <p>Only text</p>  ");
    expect(result.current.focusModePages).toEqual(["<p>Only text</p>"]);
    expect(result.current.focusModeCurrentHtml).toBe("<p>Only text</p>");
  });

  it("splits the intro and every heading section into its own page", () => {
    const { result } = openReading(THREE_PAGES);
    expect(result.current.focusModePages).toEqual([INTRO, H1, H2]);
    expect(result.current.focusModeCurrentHtml).toBe(INTRO);
    expect(result.current.canFocusModeGoNext).toBe(true);
  });

  it("omits the intro page when the markdown starts with a heading", () => {
    const { result } = openReading(`${H1}${H2}`);
    expect(result.current.focusModePages).toEqual([H1, H2]);
  });

  it("navigates within bounds and ignores offsets past either edge", () => {
    const { result } = openReading(THREE_PAGES);

    act(() => result.current.onFocusModeNavigate("previous"));
    expect(result.current.safeFocusModePageIndex).toBe(0);

    act(() => result.current.onFocusModeNavigate("next"));
    expect(result.current.safeFocusModePageIndex).toBe(1);
    expect(result.current.focusModeCurrentHtml).toBe(H1);
    expect(result.current.canFocusModeGoPrevious).toBe(true);
    expect(result.current.canFocusModeGoNext).toBe(true);

    act(() => result.current.onFocusModeNavigate("next"));
    expect(result.current.safeFocusModePageIndex).toBe(2);
    expect(result.current.canFocusModeGoNext).toBe(false);

    act(() => result.current.onFocusModeNavigate("next"));
    expect(result.current.safeFocusModePageIndex).toBe(2);
  });

  it("opens on the first page, closes, and exposes the raw setter", () => {
    const { result } = openReading(THREE_PAGES);
    act(() => result.current.onFocusModeNavigate("next"));
    act(() => result.current.closeFocusMode());
    expect(result.current.focusModeOpen).toBe(false);
    expect(result.current.visibleMarkdown.html, "the page shows the whole document").toBe(THREE_PAGES);

    act(() => result.current.openFocusMode());
    expect(result.current.focusModeOpen).toBe(true);
    expect(result.current.safeFocusModePageIndex).toBe(0);

    act(() => result.current.closeFocusMode());
    expect(result.current.focusModeOpen).toBe(false);

    act(() => result.current.setFocusModeOpen(true));
    expect(result.current.focusModeOpen).toBe(true);
  });

  it("clamps a stale page index when the markdown shrinks", () => {
    const { result, rerender } = openReading(THREE_PAGES);
    act(() => result.current.onFocusModeNavigate("next"));
    act(() => result.current.onFocusModeNavigate("next"));
    expect(result.current.safeFocusModePageIndex).toBe(2);

    rerender({ text: H1 });
    expect(result.current.focusModePages).toEqual([H1]);
    expect(result.current.safeFocusModePageIndex).toBe(0);
    expect(result.current.focusModeCurrentHtml).toBe(H1);
  });

  describe("a heading the reader asks for", () => {
    const read = (sought: SoughtHeading | null, documentId = "guide") => ({ sought, documentId });
    function openAt(initialProps: ReturnType<typeof read>) {
      const hook = renderHook(({ sought, documentId }) => useFocusMode(THREE_PAGES, documentId, { sought }), { initialProps });
      act(() => hook.result.current.openFocusMode());
      return hook;
    }

    it("opens its section, in the document being read and in another one", () => {
      const { result, rerender } = openAt(read(null));
      rerender(read({ id: "configure" }));
      expect(result.current.focusModeCurrentHtml).toBe(H2);
      rerender(read({ id: "install" }, "another"));
      expect(result.current.focusModeCurrentHtml).toBe(H1);
    });

    it("is asked for once: the reader goes on from there, and a page opened by its name starts at its start", () => {
      const sought = { id: "install" };
      const { result, rerender } = openAt(read(null));
      rerender(read(sought));
      act(() => result.current.onFocusModeNavigate("next"));
      rerender(read(sought));
      expect(result.current.focusModeCurrentHtml).toBe(H2);
      rerender(read({ ...sought }));
      expect(result.current.focusModeCurrentHtml, "asked for again").toBe(H1);
      rerender(read(sought, "another"));
      rerender(read(null, "one more"));
      expect(result.current.focusModeCurrentHtml).toBe(INTRO);
    });

    it("moves nobody when no section has it", () => {
      const { result, rerender } = openAt(read(null));
      act(() => result.current.onFocusModeNavigate("last"));
      rerender(read({ id: "missing" }));
      expect(result.current.focusModeCurrentHtml).toBe(H2);
      rerender(read({ id: "missing" }, "another"));
      expect(result.current.focusModeCurrentHtml).toBe(INTRO);
    });
  });
});
