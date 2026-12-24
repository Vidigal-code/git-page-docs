// @vitest-environment jsdom
import { useState } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFreshStart } from "@/page-slices/create-docs/ui/use-fresh-start";
import { forgetReaderChoices } from "@/widgets/docs-shell";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("what a reader chose on a site", () => {
  const CHOICES = {
    "git-page-docs:theme:my-docs": "dracula-dark",
    "git-page-docs:mode:my-docs": "dark",
    "git-page-docs:version:my-docs": "0.0.2",
    "git-page-docs:block-menu-on-nav:my-docs": "true",
  };

  it("is forgotten, but the language they read in and what they chose on another site", () => {
    const kept = { "git-page-docs:language:my-docs": "pt", "git-page-docs:theme:other-docs": "nord-dark" };
    for (const [key, value] of Object.entries({ ...CHOICES, ...kept })) window.localStorage.setItem(key, value);

    forgetReaderChoices("My Docs");

    expect({ ...window.localStorage }).toEqual(kept);
  });

  it("is nothing to forget in a browser that keeps nothing", () => {
    const blocked = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    expect(() => forgetReaderChoices("My Docs")).not.toThrow();
    blocked.mockRestore();
  });
});

describe("a documentation that starts over", () => {
  /** The studio at an address: the documentation it has now is another one from the moment it starts over, and is drawn a while later. */
  function useStudio() {
    const [isDrawn, setIsDrawn] = useState(true);
    const start = useFreshStart(isDrawn);
    return { ...start, setIsDrawn };
  }
  const visit = (address: string) => {
    window.history.replaceState(null, "", address);
    const { result, rerender } = renderHook(useStudio);
    return {
      studio: () => result.current,
      startOver: (language: string) => act(() => {
        result.current.setIsDrawn(false);
        result.current.startOver(language);
      }),
      draw: () => act(() => result.current.setIsDrawn(true)),
      change: () => act(() => result.current.setIsDrawn(false)),
      goTo: (next: string) => {
        window.history.replaceState(null, "", next);
        rerender();
      },
    };
  };

  it("has an address that says its language alone, as on a first visit", () => {
    visit("/create-docs/?theme=own-dark&modetheme=dark&containerMode=modern&menu=pt&id=115#a-heading").startOver("pt");
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe("/create-docs/?lang=pt");
  });

  it("is not shown until it is drawn: what was shown was of the visit before", () => {
    const { studio, startOver, draw } = visit("/create-docs/?theme=own-dark");
    expect(studio()).toMatchObject({ visit: 0, isAwaited: false });

    startOver("en");
    expect(studio()).toMatchObject({ visit: 1, isAwaited: true });

    draw();
    expect(studio()).toMatchObject({ visit: 1, isAwaited: false });
  });

  it("is shown for good from then on, wherever its reader goes and whatever is changed", () => {
    const { studio, startOver, draw, change, goTo } = visit("/create-docs/?id=7");
    startOver("en");
    draw();

    goTo("/create-docs/?lang=en&theme=nord-dark");
    change();
    expect(studio()).toMatchObject({ visit: 1, isAwaited: false });
  });

  it("waits for its address too, which the page is told of after the browser has it", () => {
    const { studio, startOver, draw, goTo } = visit("/create-docs/?theme=own-dark");
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => undefined);
    startOver("es");
    draw();
    expect(studio().isAwaited).toBe(true);

    replaceState.mockRestore();
    goTo("/create-docs/?lang=es");
    expect(studio().isAwaited).toBe(false);
  });
});
