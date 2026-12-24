// @vitest-environment jsdom
import { useRef, type ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { listContainers, type ContainerRef } from "@/page-slices/create-docs/model/containers";
import type { Project } from "@/page-slices/create-docs/model/project";
import { InPlaceBar, type BarAction } from "@/page-slices/create-docs/ui/in-place/in-place-bar";
import { GuideEntries } from "@/page-slices/create-docs/ui/in-place/guide-rows";
import { LivePanel } from "@/page-slices/create-docs/ui/in-place/live-panel";
import { VisibilityPanel } from "@/page-slices/create-docs/ui/in-place/visibility-panel";
import { VERSION_FOLDER, official, withVersion } from "./create-docs-fixtures";

const TEXTS = getStudioTexts("en");
const WORDS = TEXTS.inPlace;
const MD: ContainerRef = { type: "md", id: 1 };
const PATH = `${VERSION_FOLDER}en/md/old.md`;

const documentation = (text = "# One\n\n## Two\n\n## Three\n"): Project => ({
  ...withVersion(official(), (config) => {
    config.routesMd = [{ id: 1, title: { en: "Old" }, titleIsVisible: true, routeGuideBrand: true, path: { en: PATH } }];
  }),
  [PATH]: text,
});
const namesOf = (files: Project) => ({ texts: TEXTS, containers: listContainers(files), themes: [], language: "en" });

/** A screen as wide as what a phone has, or as what a computer has. */
function setScreen(isSmall: boolean): void {
  vi.stubGlobal("matchMedia", (media: string) => ({ matches: isSmall, media, addEventListener: () => undefined, removeEventListener: () => undefined }));
}

beforeEach(() => {
  setScreen(false);
  Element.prototype.scrollIntoView = () => undefined;
  vi.stubGlobal("ResizeObserver", class { observe(): void { /* nothing has a size here */ } disconnect(): void { /* nor is watched */ } });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the panel of a part", () => {
  const open = ({ children = <button type="button">Inside</button>, ...props }: Partial<Parameters<typeof LivePanel>[0]> = {}) => {
    const onClose = vi.fn();
    render(<LivePanel title="Options: Title" texts={TEXTS} onClose={onClose} {...props}>{children}</LivePanel>);
    return onClose;
  };

  it("stands beside the page, which is still used, and is closed by its key and by its button", () => {
    const onClose = open();
    const panel = screen.getByRole("region", { name: "Options: Title" });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(within(panel).getByRole("button", { name: "Inside" }), { key: "Escape" });
    fireEvent.click(within(panel).getByRole("button", { name: WORDS.done }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("is a dialog at the center of a small screen", () => {
    setScreen(true);
    const onClose = open();
    const dialog = screen.getByRole("dialog", { name: "Options: Title" });
    expect(screen.queryByRole("region")).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: WORDS.done }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("hears nothing of a dialog that is open over it, which has a way out of its own", () => {
    const onClose = open({ children: <dialog open><button type="button">In the dialog</button></dialog> });
    fireEvent.keyDown(screen.getByRole("button", { name: "In the dialog" }), { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("gives the focus it took back to what had it, once it is closed", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();
    open({ takesFocus: true });
    expect(document.activeElement).toBe(screen.getByRole("region"));
    cleanup();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("leads to all there is of its part, and takes the focus only when nothing is being written", () => {
    const onAct = vi.fn();
    open({ more: { label: WORDS.moreOptions, onAct } });
    expect(document.activeElement).toBe(document.body);
    fireEvent.click(screen.getByRole("button", { name: WORDS.moreOptions }));
    expect(onAct).toHaveBeenCalledTimes(1);
    cleanup();
    open({ takesFocus: true });
    expect(document.activeElement).toBe(screen.getByRole("region"));
  });
});

describe("the bar of a part", () => {
  const actionOf = (id: string, rest: Partial<BarAction> = {}): BarAction => ({ id, label: id, icon: <i />, onAct: vi.fn(), ...rest });

  function Page({ actions, takesFocus = false, onLeave, onClose, children }: Readonly<{ actions: readonly BarAction[]; takesFocus?: boolean; onLeave?: () => void; onClose: () => void; children?: ReactNode }>) {
    const region = useRef<HTMLDivElement>(null);
    const dock = useRef<HTMLElement>(null);
    return (
      <>
        <div ref={region}><p>A text</p></div>
        <button type="button">Somewhere else</button>
        <InPlaceBar subject={{ name: "Title", region, dock, targetOf: () => region.current?.firstElementChild ?? null, takesFocus }} texts={TEXTS} actions={actions} onLeave={onLeave} onClose={onClose}>{children}</InPlaceBar>
      </>
    );
  }
  const draw = (props: Omit<Parameters<typeof Page>[0], "onClose">) => {
    const onClose = vi.fn();
    render(<Page {...props} onClose={onClose} />);
    return { onClose, bar: screen.getByRole("toolbar", { name: "Edit here: Title" }) };
  };
  const labels = (bar: HTMLElement): (string | null)[] => within(bar).getAllByRole("button").map(button => button.getAttribute("aria-label"));

  it("has a button for each thing that is done with it, and one that ends it", () => {
    const [hide, copy] = [actionOf("hide", { isMain: true }), actionOf("copy", { isDisabled: true })];
    const { bar, onClose } = draw({ actions: [hide, copy] });
    expect(labels(bar)).toEqual(["hide", "copy", WORDS.done]);
    fireEvent.click(within(bar).getByRole("button", { name: "hide" }));
    fireEvent.click(within(bar).getByRole("button", { name: WORDS.done }));
    expect([hide.onAct, onClose].map(called => vi.mocked(called).mock.calls.length)).toEqual([1, 1]);
    expect(within(bar).getByRole<HTMLButtonElement>("button", { name: "copy" }).disabled).toBe(true);
  });

  it("lists on a small screen what it has no room for, and does it once the list is gone", () => {
    setScreen(true);
    const dialogs = vi.fn(() => screen.queryAllByRole("dialog").length);
    const [hide, copy, move] = [actionOf("hide", { isMain: true }), actionOf("copy", { onAct: dialogs }), actionOf("move", { isDisabled: true })];
    const { bar } = draw({ actions: [hide, copy, move] });
    expect(labels(bar)).toEqual(["hide", TEXTS.more, WORDS.done]);
    fireEvent.click(within(bar).getByRole("button", { name: TEXTS.more }));
    const list = screen.getByRole("dialog", { name: "Title" });
    // What cannot be done now is not in the list.
    expect(within(list).queryByText("move")).toBeNull();
    fireEvent.click(within(list).getByRole("button", { name: "copy" }));
    // It was done at once, and there was no list anymore by then.
    expect(dialogs.mock.results.map(({ value }) => value as number)).toEqual([0]);
  });

  it("is walked with the arrows, which are left to what is written in it", () => {
    const { bar } = draw({ actions: [actionOf("one"), actionOf("two", { isDisabled: true }), actionOf("three")], takesFocus: true, children: <input aria-label="Text" /> });
    const field = within(bar).getByRole("textbox", { name: "Text" });
    expect(document.activeElement).toBe(field);
    fireEvent.keyDown(field, { key: "ArrowRight" });
    expect(document.activeElement).toBe(field);
    const button = (name: string): HTMLElement => within(bar).getByRole("button", { name });
    button("one").focus();
    fireEvent.keyDown(button("one"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(button("three"));
    fireEvent.keyDown(button("three"), { key: "ArrowRight" });
    fireEvent.keyDown(button(WORDS.done), { key: "ArrowRight" });
    expect(document.activeElement).toBe(field);
  });

  it("stays open when a dialog it opened is closed by its key", () => {
    setScreen(true);
    const { bar, onClose } = draw({ actions: [actionOf("copy")] });
    fireEvent.click(within(bar).getByRole("button", { name: TEXTS.more }));
    fireEvent.keyDown(within(screen.getByRole("dialog", { name: "Title" })).getByRole("button", { name: "copy" }), { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("leaves the focus where it is when a button is pressed, unless a field of it has it: that one is left, and keeps what was typed", () => {
    const { bar } = draw({ actions: [actionOf("one")], children: <input aria-label="Text" /> });
    const one = within(bar).getByRole("button", { name: "one" });
    expect(fireEvent.mouseDown(one)).toBe(false);
    within(bar).getByRole("textbox", { name: "Text" }).focus();
    expect(fireEvent.mouseDown(one)).toBe(true);
  });

  it("is closed by its key, and says when the focus went somewhere else", () => {
    vi.useFakeTimers();
    const onLeave = vi.fn();
    const { bar, onClose } = draw({ actions: [actionOf("one"), actionOf("two")], onLeave });
    const [one, two] = within(bar).getAllByRole("button");
    one.focus();
    two.focus();
    act(() => vi.runAllTimers());
    expect(onLeave).not.toHaveBeenCalled();
    screen.getByRole("button", { name: "Somewhere else" }).focus();
    act(() => vi.runAllTimers());
    expect(onLeave).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(two, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("the entries of a guide", () => {
  const entriesOf = (files: Project) => {
    const onToggle = vi.fn();
    render(<ul><GuideEntries files={files} text={{ container: MD }} names={namesOf(files)} onToggle={onToggle} /></ul>);
    return onToggle;
  };

  it("are the headings of the text, each left out alone", () => {
    const onToggle = entriesOf(documentation());
    expect(screen.getAllByRole("switch").map(entry => entry.closest("label")?.textContent)).toEqual(["H1 · One", "H2 · Two", "H2 · Three"]);
    fireEvent.click(screen.getByRole("switch", { name: "H2 · Two" }));
    expect(onToggle).toHaveBeenCalledWith({ id: "two", isKept: false });
  });

  it("keep the last one, and say when there is none", () => {
    entriesOf(documentation("# One\n"));
    expect(screen.getByRole<HTMLInputElement>("switch", { name: "H1 · One" }).disabled).toBe(true);
    cleanup();
    entriesOf(documentation("Only a text.\n"));
    expect(screen.getByText(WORDS.noEntries)).toBeTruthy();
  });
});

describe("what a page shows", () => {
  const show = (isSmall = false) => {
    setScreen(isSmall);
    const files = documentation();
    const onShow = vi.fn();
    render(<VisibilityPanel shown={{ container: MD }} files={files} names={namesOf(files)} onShow={onShow} onClose={vi.fn()} />);
    return onShow;
  };

  it("is turned on and off, each thing by its name, for this page or for all of them", () => {
    const onShow = show();
    const title = screen.getByRole<HTMLInputElement>("switch", { name: WORDS.parts.title });
    expect(title.checked).toBe(true);
    fireEvent.click(title);
    expect(onShow).toHaveBeenLastCalledWith(expect.objectContaining({ part: "title" }), false, "page");
    fireEvent.click(screen.getByRole("button", { name: WORDS.everyPage }));
    fireEvent.click(screen.getByRole("switch", { name: WORDS.parts.title }));
    expect(onShow).toHaveBeenLastCalledWith(expect.objectContaining({ part: "title" }), false, "site");
  });

  it("is where the keys go while its list is open", () => {
    show();
    expect(document.activeElement).toBe(screen.getByRole("region", { name: WORDS.visibility }));
  });

  it("is not listed any more once its container is gone, as when it was added and that is undone", () => {
    const [files, onClose] = [documentation(), vi.fn()];
    const panelOf = (kept: Project) => <VisibilityPanel shown={{ container: MD }} files={kept} names={namesOf(kept)} onShow={vi.fn()} onClose={onClose} />;
    const { rerender } = render(panelOf(files));
    rerender(panelOf(withVersion(files, (config) => { config.routesMd = []; })));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("has what is one for the whole site apart, which is always turned for every page", () => {
    const onShow = show(true);
    expect(within(screen.getByRole("dialog", { name: WORDS.visibility })).getByRole("heading", { name: WORDS.onlyEveryPage })).toBeTruthy();
    fireEvent.click(screen.getByRole("switch", { name: WORDS.parts.backToTop }));
    expect(onShow).toHaveBeenLastCalledWith(expect.objectContaining({ part: "backToTop" }), expect.any(Boolean), "site");
  });
});
