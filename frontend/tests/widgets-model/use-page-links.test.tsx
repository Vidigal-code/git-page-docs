// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePageLinks } from "@/widgets/docs-shell/model/use-page-links";

const openRoute = vi.fn((id: number, _heading?: string) => id === 7);

function Page() {
  const pageLinks = usePageLinks("en", openRoute);
  const text = [
    '<a href="?menu=en&amp;lang=en&amp;id=7"><b>guide</b></a>',
    '<a href="?menu=en&amp;lang=en&amp;id=7#first%20run">heading</a>',
    '<a href="?menu=en&amp;lang=en&amp;id=7#100%">share</a>',
    '<a href="?menu=pt&amp;lang=pt&amp;id=7">guia</a>',
    '<a href="?menu=en&amp;lang=en&amp;id=99">nowhere</a>',
    '<a href="?theme=night">theme</a>',
    '<a href="#first-run">here</a>',
    '<a href="?menu=en&amp;lang=en&amp;id=7" target="_blank">tab</a>',
  ].join("");
  return (
    <div ref={pageLinks}>
      <div data-markdown="" dangerouslySetInnerHTML={{ __html: text }} />
      <div data-markdown=""><p contentEditable suppressContentEditableWarning><a href="?menu=en&lang=en&id=7">written</a></p></div>
      <a href="?menu=en&lang=en&id=7">outside</a>
    </div>
  );
}

/** Presses a link, and says whether the browser would follow it. */
const isFollowed = (name: string, options = {}): boolean => fireEvent.click(screen.getByText(name), options);

beforeEach(() => {
  window.history.replaceState({}, "", "/docs?menu=en&lang=en&id=1&version=0.0.2&only=md");
  render(<Page />);
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("a link of a text to a page of the documentation", () => {
  it("shows the page in place", () => {
    expect(isFollowed("guide")).toBe(false);
    expect(openRoute).toHaveBeenCalledExactlyOnceWith(7, undefined);
  });

  it("goes to the heading it names", () => {
    expect(isFollowed("heading")).toBe(false);
    expect(openRoute).toHaveBeenCalledExactlyOnceWith(7, "first run");
  });

  it("goes to a heading whose name is not written as an address asks", () => {
    expect(isFollowed("share")).toBe(false);
    expect(openRoute).toHaveBeenCalledExactlyOnceWith(7, "100%");
  });

  it.each([["another tab", { ctrlKey: true }], ["another window", { shiftKey: true }], ["a new tab of a Mac", { metaKey: true }]])(
    "is followed by its address when %s is asked for", (_name, keys) => {
      expect(isFollowed("guide", keys)).toBe(true);
      expect(openRoute).not.toHaveBeenCalled();
    });

  it.each(["guia", "nowhere", "theme", "here", "tab", "outside"])("is followed by its address when it is no page to be shown in place: %s", (name) => {
    expect(isFollowed(name)).toBe(true);
  });
});

describe("the address of a link that is about to be used", () => {
  const addressOf = (name: string): string | null | undefined => screen.getByText(name).closest("a")?.getAttribute("href");

  it.each([["pressed", fireEvent.pointerDown], ["reached with the keyboard", fireEvent.focusIn]])("says what the one being read says once it is %s", (_name, use) => {
    use(screen.getByText("heading"));
    expect(addressOf("heading")).toBe("?menu=en&lang=en&id=7&version=0.0.2#first%20run");
    expect(isFollowed("heading"), "it is still shown in place").toBe(false);
  });

  it.each(["here", "tab", "outside", "written"])("stays as it is written when it is no link of the documentation, or its author is writing it: %s", (name) => {
    const before = addressOf(name);
    fireEvent.pointerDown(screen.getByText(name));
    expect(addressOf(name)).toBe(before);
  });
});
