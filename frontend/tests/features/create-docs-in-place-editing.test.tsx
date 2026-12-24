// @vitest-environment jsdom
import { useMemo, useRef, useState } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { pageBlocks } from "@/page-slices/create-docs/model/arrangement";
import { listContainers, type ContainerRef } from "@/page-slices/create-docs/model/containers";
import { editableMarkdown } from "@/page-slices/create-docs/model/in-place/editable-markdown";
import { containerText } from "@/page-slices/create-docs/model/in-place/page-texts";
import { format, siteOf, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { InPlaceEditing } from "@/page-slices/create-docs/ui/in-place/in-place-editing";
import { StudioScopeProvider, type StudioScope } from "@/page-slices/create-docs/ui/studio-scope";
import { VERSION_FOLDER, official, versionOf, withVersion } from "./create-docs-fixtures";

const TEXTS = getStudioTexts("en");
const WORDS = TEXTS.inPlace;
const MD: ContainerRef = { type: "md", id: 1 };
const PATH = `${VERSION_FOLDER}en/md/old.md`;
const LINKS = `${VERSION_FOLDER}en/links/all.json`;

const start = (): Project => ({
  ...withVersion(official(), (config) => {
    config.routesMd = [{ id: 1, title: { en: "Old" }, titleIsVisible: true, routeGuideBrand: true, path: { en: PATH }, buttons: { items: [{ label: "Go", route: 1 }] } }];
    config.routesLinks = [{ id: 7, title: { en: "Links" }, path: { en: LINKS } }];
  }),
  [PATH]: "# One\n\nTwo words here.\n\n## Three\n",
  [LINKS]: format({ items: [{ title: "Site", url: "https://a.example" }, { title: "Other", description: "Says", url: "https://b.example" }] }),
});

const onNext = vi.fn();
const edit = vi.fn();
const done = vi.fn();
const showParts = vi.fn();
let files: Project;
let drawnLate = false;
let settle: () => void = () => undefined;
let undo: (before: Project) => void = () => undefined;

/** A document as the site draws it: again only when it says something else. */
function Article({ text }: Readonly<{ text: string }>) {
  const markup = useMemo(() => ({ __html: editableMarkdown(text).html }), [text]);
  return <div data-markdown="" dangerouslySetInnerHTML={markup} />;
}

/** A page as the site draws it, with nothing but what the studio reads of it. */
function Page({ files: shown }: Readonly<{ files: Project }>) {
  const route = (versionOf(shown).routesMd as JsonObject[])[0];
  const title = route.title as JsonObject;
  const buttons = ((route.buttons as JsonObject | undefined)?.items ?? []) as JsonObject[];
  const items = (JSON.parse(String(shown[LINKS])) as { items: JsonObject[] }).items;
  return (
    <main>
      <header><strong data-part="brand">Docs</strong><button type="button">Theme</button></header>
      <div data-container="md:1" data-page={1} />
      <div>
        {route.titleIsVisible === true && <h1 data-part="title">{String(title.en)}</h1>}
        <aside data-part="guide"><a href="#one">One</a></aside>
        <Article text={containerText(shown, MD, "en") ?? ""} />
        <div className="picture">picture</div>
        {buttons.map((button, position) => <a key={position} href="?id=1" data-part="buttons" data-name={position}>{typeof button.label === "string" ? button.label : String((button.label as JsonObject).en)}</a>)}
      </div>
      <div data-container="links:7" />
      <ul>{items.map((item, position) => <li key={position}><fieldset data-card={String(item.title)} data-position={position} /><h3>{String(item.title)}</h3><p>{String(item.description ?? "")}</p></li>)}</ul>
      <nav data-part="documentNavigation"><button type="button" onClick={onNext}>Next</button></nav>
    </main>
  );
}

function Studio({ initial }: Readonly<{ initial: Project }>) {
  const [kept, setKept] = useState(initial);
  const [draft, setDraft] = useState<Project | null>(null);
  const [drawn, setDrawn] = useState(initial);
  const region = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLElement>(null);
  files = kept;
  const shown = drawnLate ? drawn : draft ?? kept;
  settle = () => setDrawn(kept);
  undo = setKept;
  const scope = { texts: TEXTS, names: { texts: TEXTS, containers: listContainers(kept), themes: [], language: "en" }, edit, showParts, blocksOf: (id: number) => pageBlocks(kept, id) } as unknown as StudioScope;
  return (
    <StudioScopeProvider value={scope}>
      <div ref={region}><Page files={shown} /></div>
      <InPlaceEditing region={region} files={kept} drawn={shown} language="en" pageId={1} dock={dock} apply={setKept} preview={setDraft} done={done} report={(reason) => { throw reason; }} />
    </StudioScopeProvider>
  );
}

const page = (selector: string): HTMLElement => {
  const found = document.querySelector<HTMLElement>(`main ${selector}`);
  if (!found) throw new Error(`${selector} is on the page`);
  return found;
};
const press = (element: Element): boolean => fireEvent.click(element, { detail: 1 });
/** Starts again with a page that draws a change only when it is told to. */
function startDrawnLate(): void {
  cleanup();
  drawnLate = true;
  render(<Studio initial={start()} />);
}
const bar = (): HTMLElement => screen.getByRole("toolbar");
const button = (name: string | RegExp): HTMLElement => within(bar()).getByRole("button", { name });
const route = (type = "routesMd", at = 0): JsonObject => (versionOf(files)[type] as JsonObject[])[at];

beforeEach(() => {
  drawnLate = false;
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
  vi.stubGlobal("ResizeObserver", class { observe(): void { /* nothing has a size here */ } disconnect(): void { /* nor is watched */ } });
  Element.prototype.scrollIntoView = () => undefined;
  render(<Studio initial={start()} />);
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(document, "elementFromPoint");
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("a text of a document that is pressed", () => {
  it("is written where it is, and kept once when something else is pressed", async () => {
    press(page("p[data-block]"));
    expect(page("p[data-block]").hasAttribute("contenteditable")).toBe(true);
    expect(bar().getAttribute("aria-label")).toBe(WORDS.toolbar.replace("{name}", WORDS.text));
    page("p[data-block]").textContent = "Two other words.";
    press(page("h1[data-block]"));
    // The same document is still being written.
    expect(files[PATH]).toBe(start()[PATH]);
    fireEvent.keyDown(page("h1[data-block]"), { key: "Escape" });
    await waitFor(() => expect(files[PATH]).toBe("# One\n\nTwo other words.\n\n## Three\n"));
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(page("p[data-block]").textContent).toBe("Two other words.");
  });

  it("is aligned, marked, copied and removed with its bar", async () => {
    press(page("p[data-block]"));
    fireEvent.click(button(`${WORDS.settings.align}: ${WORDS.choices.center}`));
    expect(button(`${WORDS.settings.align}: ${WORDS.choices.center}`).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button(WORDS.done));
    await waitFor(() => expect(files[PATH]).toContain('<div align="center">\n\nTwo words here.\n\n</div>'));
    press(page("h2[data-block]"));
    fireEvent.click(button(TEXTS.remove));
    fireEvent.click(button(WORDS.done));
    await waitFor(() => expect(files[PATH]).not.toContain("Three"));
  });

  it("is a heading of another level, or a paragraph", async () => {
    press(page("p[data-block]"));
    fireEvent.change(within(bar()).getByRole("combobox", { name: WORDS.textKind }), { target: { value: "3" } });
    await waitFor(() => expect(page("h3[data-block]").textContent).toBe("Two words here."));
    fireEvent.click(button(WORDS.done));
    await waitFor(() => expect(files[PATH]).toContain("### Two words here."));
  });

  it("gets another text after it", async () => {
    press(page("p[data-block]"));
    fireEvent.click(button(WORDS.addAfter));
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: WORDS.added.quote }));
    await waitFor(() => expect(page("blockquote [data-writing]")).toBeTruthy());
    page("blockquote [data-writing]").textContent = "Said";
    fireEvent.click(button(WORDS.done));
    await waitFor(() => expect(files[PATH]).toBe("# One\n\nTwo words here.\n\n> Said\n\n## Three\n"));
  });

  it("makes a link of what is chosen, with the address asked in a dialog", async () => {
    const [text] = [...page("p[data-block]").childNodes];
    document.getSelection()?.setBaseAndExtent(text, 0, text, 3);
    press(page("p[data-block]"));
    fireEvent.click(button(WORDS.link));
    const dialog = await screen.findByRole("dialog", { name: WORDS.link });
    fireEvent.change(within(dialog).getByRole("textbox", { name: WORDS.address }), { target: { value: "https://a.example" } });
    fireEvent.click(within(dialog).getByRole("button", { name: WORDS.done }));
    await waitFor(() => expect(page("p[data-block] a").textContent).toBe("Two"));
    fireEvent.click(button(WORDS.done));
    await waitFor(() => expect(files[PATH]).toContain("[Two](https://a.example) words here."));
  });

  it("has what a dialog answered before any key that comes after it", async () => {
    const [text] = [...page("p[data-block]").childNodes];
    document.getSelection()?.setBaseAndExtent(text, 0, text, 3);
    press(page("p[data-block]"));
    fireEvent.click(button(WORDS.link));
    const dialog = await screen.findByRole("dialog", { name: WORDS.link });
    fireEvent.change(within(dialog).getByRole("textbox", { name: WORDS.address }), { target: { value: "https://a.example" } });
    fireEvent.click(within(dialog).getByRole("button", { name: WORDS.done }));
    // Nothing is waited for: a key may come as soon as the dialog is gone.
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(page("p[data-block]"));
    fireEvent.keyDown(page("p[data-block]"), { key: "Escape" });
    await waitFor(() => expect(files[PATH]).toBe("# One\n\n[Two](https://a.example) words here.\n\n## Three\n"));
  });

  it("is of the level that was chosen at once, with the keys back in it", () => {
    press(page("p[data-block]"));
    fireEvent.change(within(bar()).getByRole("combobox", { name: WORDS.textKind }), { target: { value: "3" } });
    expect(page("h3[data-block]").textContent).toBe("Two words here.");
    expect(document.activeElement).toBe(page("h3[data-block]"));
  });

  it("is of the level that was chosen in the dialog of a small screen, with the keys back in it", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
    press(page("p[data-block]"));
    fireEvent.keyDown(within(bar()).getByRole("combobox", { name: WORDS.textKind }), { key: "Enter" });
    fireEvent.click(within(screen.getByRole("dialog", { name: WORDS.textKind })).getByRole("button", { name: WORDS.headingLevel.replace("{level}", "2") }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(page("[data-writing]").outerHTML).toMatch(/^<h2[^>]*>Two words here\.<\/h2>$/);
    expect(document.activeElement).toBe(page("[data-writing]"));
  });
});

describe("letters that are chosen from inside of a text to past its end", () => {
  it("are chosen and nothing else: the text goes on being written", () => {
    press(page("p[data-block]"));
    const [text] = [...page("p[data-block]").childNodes];
    document.getSelection()?.setBaseAndExtent(text, 4, text, 9);
    // The pointer went down in the text and up beside it, so what is pressed is what holds both.
    press(page("[data-markdown]").parentElement as HTMLElement);
    expect(page("p[data-block]").hasAttribute("contenteditable")).toBe(true);
    expect(bar().getAttribute("aria-label")).toBe(WORDS.toolbar.replace("{name}", WORDS.text));
    expect(document.getSelection()?.toString()).toBe("words");
  });
});

describe("a text that is written as its source", () => {
  const DIAGRAM = "```mermaid\ngraph TD\n```\n";
  const labels = (): string[] => within(bar()).getAllByRole("button").map(each => each.getAttribute("aria-label") ?? "");
  const startWith = (text: string): void => {
    cleanup();
    render(<Studio initial={{ ...start(), [PATH]: text }} />);
  };

  it("has in its bar only what is done to it, and nothing that is of letters", () => {
    startWith("```js\na\n```\n\n---\n\n<p>One</p>\n");
    const ofLetters = [WORDS.bold, WORDS.italic, WORDS.strike, WORDS.code, WORDS.link, WORDS.picture];
    for (const [selector, canAlign] of [["pre", false], ["hr", false], ["p", true]] as const) {
      press(page(`${selector}[data-block]`));
      expect(labels().filter(label => ofLetters.includes(label)), selector).toEqual([]);
      expect(within(bar()).queryByRole("combobox"), selector).toBeNull();
      expect(within(bar()).queryByRole("group", { name: WORDS.settings.align }) !== null, selector).toBe(canAlign);
      expect(labels(), selector).toEqual(expect.arrayContaining([WORDS.addAfter, TEXTS.duplicate, TEXTS.remove]));
    }
    fireEvent.click(button(WORDS.addAfter));
    const added = within(screen.getByRole("dialog", { name: WORDS.addAfter })).getAllByRole("button").map(each => each.textContent);
    expect(added).toContain(WORDS.added.text);
    expect(added).not.toContain(WORDS.added.like);
  });

  it("is the program of a drawing that is pressed, but not of one that is moved", () => {
    startWith(DIAGRAM);
    const program = page("pre[data-block]");
    const drawing = Object.assign(document.createElement("div"), { innerHTML: "<div data-markdown-diagram-image><svg></svg></div><details><summary>Mermaid</summary></details>" });
    drawing.dataset.markdownDiagram = "";
    program.replaceWith(drawing);
    drawing.querySelector("details")?.append(program);
    const picture = page("[data-markdown-diagram-image] svg");
    fireEvent.pointerDown(picture, { clientX: 10, clientY: 10 });
    fireEvent.click(picture, { detail: 1, clientX: 60, clientY: 40 });
    expect(screen.queryByRole("toolbar")).toBeNull();
    fireEvent.pointerDown(picture, { clientX: 10, clientY: 10 });
    fireEvent.click(picture, { detail: 1, clientX: 11, clientY: 10 });
    expect(page("[data-writing]").textContent).toBe("graph TD\n");
    expect(page("details").hasAttribute("open")).toBe(true);
  });

  it("is what is folded, for a press on what unfolds it", () => {
    startWith("<details>\n<summary>More</summary>\nInside\n</details>\n");
    press(page("summary"));
    expect(page("[data-writing]").textContent).toBe("<details>\n<summary>More</summary>\nInside\n</details>");
    expect(page("details").hasAttribute("open")).toBe(true);
  });
});

describe("a field of a bar", () => {
  const writeIn = (value: string): void => {
    press(page("[data-part=buttons]"));
    const field = within(bar()).getByRole("textbox", { name: WORDS.settings.text });
    field.focus();
    fireEvent.change(field, { target: { value } });
  };

  it("keeps what was typed in it when the bar is closed with its button", async () => {
    writeIn("Gone");
    const finish = button(WORDS.done);
    // A browser gives the focus to the button that is pressed, unless the bar keeps it from doing so.
    if (fireEvent.mouseDown(finish)) finish.focus();
    fireEvent.click(finish);
    expect(screen.queryByRole("toolbar")).toBeNull();
    await waitFor(() => expect(JSON.stringify(route().buttons)).toContain("Gone"));
    expect(page("[data-part=buttons]").textContent).toBe("Gone");
  });

  it("leaves the page as it is kept when its bar is gone before what was typed is", async () => {
    writeIn("Gone");
    await waitFor(() => expect(page("[data-part=buttons]").textContent).toBe("Gone"));
    act(() => undo({ ...start(), [PATH]: "Another text.\n" }));
    act(() => undo({ ...files, ...withVersion(files, (config) => { (config.routesMd as JsonObject[])[0].buttons = { items: [] }; }) }));
    await waitFor(() => expect(document.querySelector("[data-part=buttons]")).toBeNull());
  });
});

describe("the key that goes through the texts of a page", () => {
  const go = (options: KeyboardEventInit = {}): boolean => fireEvent.keyDown(document.activeElement ?? document.body, { key: "F2", ...options });
  const writtenNow = (): string | null | undefined => document.querySelector("[data-writing]")?.textContent;
  beforeEach(() => {
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList);
  });
  afterEach(() => vi.restoreAllMocks());

  it("writes the first of them, goes on to each that follows, and back", async () => {
    go();
    expect(writtenNow()).toBe("Old");
    go();
    expect(writtenNow()).toBe("One");
    go();
    expect(writtenNow()).toBe("Two words here.");
    go({ shiftKey: true });
    expect(writtenNow()).toBe("One");
    go();
    go();
    expect(writtenNow()).toBe("Three");
    // Then the texts of the cards, each in a field of its file.
    go();
    expect(writtenNow()).toBe("Site");
    go();
    go();
    expect(writtenNow()).toBe("Says");
    go();
    expect(writtenNow()).toBe("Says");
  });

  it("keeps what was written in each", async () => {
    go();
    (document.querySelector("[data-writing]") as HTMLElement).textContent = "New title";
    go();
    expect(writtenNow()).toBe("One");
    await waitFor(() => expect(JSON.stringify(route().title)).toContain("New title"));
  });

  it("is of a dialog while one is open", () => {
    document.body.append(Object.assign(document.createElement("dialog"), { open: true }));
    go();
    expect(writtenNow()).toBeUndefined();
    document.querySelector("body > dialog")?.remove();
  });
});

describe("a text that is pressed before the page drew the last change", () => {
  it("is written at once when its document says what it said", async () => {
    startDrawnLate();
    press(page("[data-part=title]"));
    fireEvent.click(button(`${WORDS.settings.align}: ${WORDS.choices.left}`));
    press(page("p[data-block]"));
    expect(document.activeElement).toBe(page("p[data-block]"));
    page("p[data-block]").textContent = "Other words.";
    act(() => settle());
    fireEvent.keyDown(page("[data-writing]"), { key: "Escape" });
    await waitFor(() => expect(files[PATH]).toBe("# One\n\nOther words.\n\n## Three\n"));
    expect(route().titlePosition).toBe("left");
  });

  it("is written at once after another text of its document was, and goes on where the page draws both", async () => {
    startDrawnLate();
    press(page("p[data-block]"));
    page("p[data-block]").textContent = "Other words.";
    fireEvent.keyDown(page("p[data-block]"), { key: "Escape" });
    await waitFor(() => expect(files[PATH]).toBe("# One\n\nOther words.\n\n## Three\n"));

    press(page("h2[data-block]"));
    expect(document.activeElement).toBe(page("h2[data-block]"));
    page("h2[data-block]").textContent = "Thr";
    const written = page("h2[data-block]");
    act(() => settle());
    await waitFor(() => expect(written.isConnected).toBe(false));
    expect(page("p[data-block]").textContent).toBe("Other words.");
    expect(document.activeElement).toBe(page("h2[data-block]"));
    expect(page("h2[data-block]").textContent).toBe("Thr");
    fireEvent.keyDown(page("h2[data-block]"), { key: "Escape" });
    await waitFor(() => expect(files[PATH]).toBe("# One\n\nOther words.\n\n## Thr\n"));
  });

  it("waits when its document was changed somewhere else: the page draws another one", async () => {
    startDrawnLate();
    act(() => undo({ ...start(), [PATH]: "Said before.\n\n# One\n\nTwo words here.\n" }));
    press(page("p[data-block]"));
    expect(document.querySelector("[data-writing]")).toBeNull();
    // What is at the place of the press by then is what is written; nothing has a place here, so it is told.
    Object.assign(document, { elementFromPoint: () => page("p[data-block]") });
    act(() => settle());
    await waitFor(() => expect(page("[data-writing]").textContent).toBe("Said before."));
  });
});

describe("a part of the page that is pressed", () => {
  it("is changed at once with its bar", () => {
    press(page("[data-part=title]"));
    fireEvent.click(button(`${WORDS.settings.align}: ${WORDS.choices.right}`));
    expect(route().titlePosition).toBe("right");
    expect(button(`${WORDS.settings.align}: ${WORDS.choices.right}`).getAttribute("aria-pressed")).toBe("true");
  });

  it("has its text written where it is", async () => {
    press(page("[data-part=title]"));
    const title = page("[data-part=title]");
    title.textContent = "New";
    fireEvent.keyDown(title, { key: "Enter" });
    await waitFor(() => expect(route().title).toEqual({ en: "New" }));
    expect(page("[data-part=title]").textContent).toBe("New");
  });

  it("is hidden, and the bar goes with it", () => {
    press(page("[data-part=title]"));
    fireEvent.click(button(WORDS.hide));
    expect(route().titleIsVisible).toBe(false);
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(done).toHaveBeenCalledWith("wasHidden");
  });

  it("has the tags of the guide turned on and off", () => {
    press(page("[data-part=guide] a"));
    fireEvent.click(button(/^h2/));
    expect(route().routeGuideTags).toEqual(["h1", "h3", "h4", "h5", "h6"]);
    fireEvent.click(button(`${WORDS.settings.position}: ${WORDS.choices.left}`));
    expect(route().routeGuideBrandPosition).toBe("left");
  });

  it("is set for every page once that is asked", () => {
    press(page("[data-part=guide]"));
    fireEvent.click(button(WORDS.everyPage));
    // It stands at the right of every page already, so there is nothing to change.
    fireEvent.click(button(`${WORDS.settings.position}: ${WORDS.choices.right}`));
    expect(files).toEqual(start());
    fireEvent.click(button(`${WORDS.settings.position}: ${WORDS.choices.left}`));
    expect(route()).not.toHaveProperty("routeGuideBrandPosition");
    expect(siteOf(files).routeGuideBrandPositionDefault).toBe("left");
  });

  it("has one way to its options, which leads to all of them in the editor", () => {
    press(page("ul"));
    fireEvent.click(button(TEXTS.options));
    const panel = screen.getByRole("region", { name: /Links/ });
    fireEvent.click(within(panel).getByRole("button", { name: WORDS.moreOptions }));
    expect(edit).toHaveBeenLastCalledWith({ kind: "container", type: "links", id: 7 }, expect.objectContaining({ from: files }));

    press(page("[data-part=title]"));
    fireEvent.click(button(TEXTS.options));
    fireEvent.click(within(screen.getByRole("region")).getByRole("button", { name: WORDS.moreOptions }));
    expect(edit).toHaveBeenLastCalledWith({ kind: "container", ...MD }, expect.objectContaining({ field: "title" }));

    press(page("header [data-part=brand]"));
    fireEvent.click(button(TEXTS.options));
    fireEvent.click(within(screen.getByRole("region")).getByRole("button", { name: WORDS.moreOptions }));
    expect(edit).toHaveBeenLastCalledWith({ kind: "site", section: "header" }, expect.anything());
  });

  it("closes with what it is of, when that is undone", () => {
    press(page("ul"));
    expect(bar()).toBeTruthy();
    const without = withVersion(start(), (config) => {
      config.routesLinks = [];
    });
    act(() => undo(without));
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("still does what it does, when it is used", () => {
    press(page("[data-part=documentNavigation] button"));
    expect(onNext).not.toHaveBeenCalled();
    fireEvent.click(button(`${WORDS.settings.align}: ${WORDS.choices.left}`));
    expect((siteOf(files).documentNavigation as JsonObject).position).toBe("left");
    fireEvent.click(button(WORDS.use));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("shows all of its options, each with its name", () => {
    press(page("[data-part=documentNavigation]"));
    fireEvent.click(button(TEXTS.options));
    const panel = screen.getByRole("region", { name: WORDS.moreOptionsOf.replace("{name}", WORDS.parts.documentNavigation) });
    fireEvent.change(within(panel).getByRole("combobox", { name: WORDS.settings.display }), { target: { value: "text" } });
    expect((siteOf(files).documentNavigation as JsonObject).display).toBe("text");
    fireEvent.click(within(panel).getByRole("switch", { name: WORDS.settings.visible }));
    expect((siteOf(files).documentNavigation as JsonObject).enabled).toBe(false);
  });
});

describe("a button of a container", () => {
  const items = (): JsonValue[] => (route().buttons as { items: JsonValue[] }).items;

  it("has its text written in its bar, as one change", () => {
    press(page("[data-part=buttons]"));
    const field = within(bar()).getByRole("textbox", { name: WORDS.settings.text });
    fireEvent.change(field, { target: { value: "Go on" } });
    expect(items()).toEqual([{ label: "Go", route: 1 }]);
    fireEvent.blur(field);
    expect(items()).toEqual([{ label: { en: "Go on", pt: "Go", es: "Go" }, route: 1 }]);
  });

  it("is added from the bar of its container, and opens to be changed", async () => {
    press(page(".picture"));
    fireEvent.click(button(WORDS.addButton));
    expect(items()).toHaveLength(2);
    expect(items()[1]).toMatchObject({ label: { en: WORDS.newButton, pt: getStudioTexts("pt").inPlace.newButton }, route: 1 });
    expect(bar().getAttribute("aria-label")).toBe(WORDS.toolbar.replace("{name}", WORDS.parts.buttons));
    const panel = screen.getByRole("region");
    fireEvent.change(within(panel).getByRole("combobox", { name: WORDS.leadsTo }), { target: { value: "address" } });
    const address = within(panel).getByRole("textbox", { name: WORDS.address });
    fireEvent.change(address, { target: { value: "https://a.example" } });
    fireEvent.blur(address);
    expect(items()[1]).toMatchObject({ url: "https://a.example" });
    expect(items()[1]).not.toHaveProperty("route");
    fireEvent.change(within(panel).getByRole("combobox", { name: WORDS.opens }), { target: { value: "inPage" } });
    expect(items()[1]).toMatchObject({ open: "inPage" });
  });

  it("is copied, moved and removed", () => {
    press(page("[data-part=buttons]"));
    fireEvent.click(button(TEXTS.duplicate));
    expect(items()).toHaveLength(2);
    fireEvent.click(button(TEXTS.remove));
    expect(items()).toHaveLength(1);
    expect(screen.queryByRole("toolbar")).toBeNull();
  });
});

describe("anything else of a container that is pressed", () => {
  it("opens the bar of the container, which goes to its editor", () => {
    press(page(".picture"));
    fireEvent.click(button(WORDS.openEditor));
    expect(edit).toHaveBeenCalledWith({ kind: "container", type: "md", id: 1 }, expect.objectContaining({ opensOn: "content", from: files }));
  });

  it("is a text of a card, written into its field", async () => {
    press(page("li:nth-child(2) p"));
    const words = page("li:nth-child(2) p");
    expect(words.hasAttribute("contenteditable")).toBe(true);
    words.textContent = "Says more";
    fireEvent.keyDown(words, { key: "Enter" });
    await waitFor(() => expect(JSON.parse(String(files[LINKS]))).toMatchObject({ items: [{ title: "Site" }, { title: "Other", description: "Says more" }] }));
  });
});

describe("the bar", () => {
  it("closes with Escape, and when nothing that is changed is pressed", () => {
    press(page("[data-part=guide]"));
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("toolbar")).toBeNull();
    press(page("[data-part=guide]"));
    expect(press(page("header button"))).toBe(true);
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("waits for the page to show the last change before another part of it is changed", async () => {
    startDrawnLate();
    press(page("[data-part=title]"));
    fireEvent.click(button(`${WORDS.settings.align}: ${WORDS.choices.left}`));
    press(page("[data-part=buttons]"));
    expect(bar().getAttribute("aria-label")).toBe(WORDS.toolbar.replace("{name}", WORDS.parts.title));
    act(() => settle());
    await waitFor(() => expect(bar().getAttribute("aria-label")).toBe(WORDS.toolbar.replace("{name}", WORDS.parts.buttons)));
  });
});
