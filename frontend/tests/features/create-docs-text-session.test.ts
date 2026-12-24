// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { editableMarkdown } from "@/page-slices/create-docs/model/in-place/editable-markdown";
import { TextSession, type TextState } from "@/page-slices/create-docs/ui/in-place/text-session";

let article: HTMLElement;
let session: TextSession;
let state: TextState;
let ended: ReturnType<typeof vi.fn<(markdown: string) => void>>;
let isHeld = false;

/** Opens a text of a document; `settle` does to the page what the site does once it drew the document. */
function open(markdown: string, place = 0, range: { start: number; end: number } | "end" | "all" = "end", settle: (page: HTMLElement) => void = () => undefined): void {
  article = document.createElement("div");
  article.innerHTML = editableMarkdown(markdown).html;
  settle(article);
  document.body.replaceChildren(article);
  ended = vi.fn<(markdown: string) => void>();
  session = new TextSession({
    article, markdown, label: "Writing", hint: "Write here",
    onState: (next) => { state = next; },
    onEnd: ended,
    isHeld: () => isHeld,
  });
  session.openAt(place, range);
}
const written = (): string => {
  session.end();
  return ended.mock.calls[0][0];
};
const shown = (): string[] => [...article.querySelectorAll<HTMLElement>("[data-block]")].map(({ dataset, textContent }) => `${dataset.block}:${textContent}`);
/** Types over what is chosen, as a browser does. */
function type(text: string): void {
  const event = new InputEvent("beforeinput", { inputType: "insertText", data: text, bubbles: true, cancelable: true });
  session.element.dispatchEvent(event);
  if (event.defaultPrevented) return;
  const range = document.getSelection()?.getRangeAt(0);
  range?.deleteContents();
  const { startContainer, startOffset } = range ?? {};
  if (startContainer instanceof Text) startContainer.insertData(startOffset ?? 0, text);
  else range?.insertNode(document.createTextNode(text));
  const end = startContainer instanceof Text ? { node: startContainer, at: (startOffset ?? 0) + text.length } : { node: session.element, at: session.element.childNodes.length };
  document.getSelection()?.collapse(end.node, end.at);
  session.element.dispatchEvent(new InputEvent("input", { inputType: "insertText", bubbles: true }));
}
const input = (inputType: string): boolean => session.element.dispatchEvent(new InputEvent("beforeinput", { inputType, bubbles: true, cancelable: true }));
const press = (key: string, options: KeyboardEventInit = {}): boolean => session.element.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options }));

beforeEach(() => { isHeld = false; });
afterEach(() => session.end());

describe("a text written where the page draws it", () => {
  it("is written into its document when the writing ends", () => {
    open("# Title\n\nOne two.\n", 1);
    type(" Three.");
    expect(session.element.textContent).toBe("One two. Three.");
    expect(written()).toBe("# Title\n\nOne two. Three.\n");
    expect(ended).toHaveBeenCalledTimes(1);
  });

  it("leaves the page as it was, with nothing to be written on it", () => {
    open("One.\n");
    const { element } = session;
    expect(element.contentEditable).not.toBe("");
    session.end();
    expect(element.hasAttribute("contenteditable")).toBe(false);
    expect(element.hasAttribute("role")).toBe(false);
    expect(ended).toHaveBeenCalledWith("One.\n");
  });

  it("starts where it was pressed", () => {
    open("One two.\n", 0, { start: 3, end: 3 });
    type("!");
    expect(written()).toBe("One! two.\n");
  });

  it("is told apart by its kind, its level, its alignment and what can be done to it", () => {
    open("## Title\n\nText\n", 0);
    expect(state).toMatchObject({ kind: "heading", level: 2, align: undefined, abilities: { canLevel: true, canMoveUp: false, canMoveDown: true } });
  });
});

describe("the keys of a text", () => {
  it("start another paragraph with Enter, with what was after the caret", () => {
    open("One two.\n", 0, { start: 4, end: 4 });
    input("insertParagraph");
    expect(shown()).toEqual(["0:One", "1:two."]);
    type("X");
    expect(written()).toBe("One\n\nXtwo.\n");
  });

  it("start another paragraph with Enter however the browser tells of it: where letters alone are written it calls that a break of line", () => {
    open("One two.\n", 0, { start: 4, end: 4 });
    expect(press("Enter")).toBe(false);
    expect(shown()).toEqual(["0:One", "1:two."]);
    session.end();

    // A keyboard on the screen may not say which key it is.
    open("One two.\n", 0, { start: 4, end: 4 });
    expect(input("insertLineBreak")).toBe(false);
    expect(shown()).toEqual(["0:One", "1:two."]);
  });

  it("start an empty one at the end, which is gone when nothing is written in it", () => {
    open("One.\n\nEnd.\n");
    input("insertParagraph");
    expect(session.element.textContent).toBe("");
    expect(session.element.dataset.hint).toBe("Write here");
    expect(written()).toBe("One.\n\nEnd.\n");
  });

  it("keep what is written in the new one", () => {
    open("One.\n\nEnd.\n");
    input("insertParagraph");
    type("Two.");
    expect(session.element.dataset.hint).toBe("Write here");
    expect(written()).toBe("One.\n\nTwo.\n\nEnd.\n");
  });

  it("leave a list with Enter on an item with nothing in it", () => {
    open("- a\n- b\n", 1);
    input("insertParagraph");
    input("insertParagraph");
    type("After");
    expect(written()).toBe("- a\n- b\n\nAfter\n");
  });

  it("write between the items of a list when it is left in the middle", () => {
    open("- a\n- b\n", 0);
    press("Enter");
    press("Enter");
    type("Between");
    expect(written()).toBe("- a\n\nBetween\n\n- b\n");
  });

  it("join two texts with Backspace at the start and Delete at the end", () => {
    open("One\n\nTwo\n", 1, { start: 0, end: 0 });
    expect(input("deleteContentBackward")).toBe(false);
    expect(shown()).toEqual(["0:OneTwo"]);
    type("-");
    expect(written()).toBe("One-Two\n");

    open("One\n\nTwo\n", 0, "end");
    expect(input("deleteContentForward")).toBe(false);
    expect(written()).toBe("OneTwo\n");
  });

  it("remove an empty text with Backspace and go to the end of the one before", () => {
    open("One\n\nTwo\n", 0);
    input("insertParagraph");
    input("deleteContentBackward");
    expect(shown()).toEqual(["0:One", "1:Two"]);
    type("!");
    expect(written()).toBe("One!\n\nTwo\n");
  });

  it("go on to the texts beside it with the arrows", () => {
    open("One\n\nTwo\n\nThree\n", 1, { start: 0, end: 0 });
    press("ArrowLeft");
    type("!");
    press("ArrowRight");
    type("*");
    expect(written()).toBe("One!\n\n*Two\n\nThree\n");
  });

  it("mark what is chosen, and take the mark away", () => {
    open("One two\n", 0, { start: 4, end: 7 });
    press("b", { ctrlKey: true });
    expect(state.marks.has("strong")).toBe(true);
    press("i", { ctrlKey: true });
    press("b", { ctrlKey: true });
    expect(written()).toBe("One *two*\n");
  });

  it("break a line with Shift and Enter, without starting another text", () => {
    open("One two\n", 0, { start: 3, end: 3 });
    expect(press("Enter", { shiftKey: true })).toBe(false);
    expect(shown()).toEqual(["0:One two"]);
    expect(session.element.querySelector("br")).not.toBeNull();
    session.end();
    expect(editableMarkdown(ended.mock.calls[0][0]).html).toContain("<br");
  });

  it("go from a cell to the next, and to one more row after the last", () => {
    open("| a | b |\n| - | - |\n| c | d |\n", 2);
    press("Tab");
    type("!");
    press("Enter");
    type("e");
    expect(editableMarkdown(written()).blocks).toHaveLength(6);
    // The next cell comes with all it says chosen, so what is typed takes its place.
    expect(ended.mock.calls[0][0]).toMatch(/\| c \| ! \|\n\|\s+\| e \|/);
  });

  it("finish with Escape and keep what was written", () => {
    open("One\n");
    type("!");
    press("Escape");
    expect(ended).toHaveBeenCalledWith("One!\n");
  });
});

const TABLE = "| a | b |\n| - | - |\n| c | d |\n";

describe("a text that is left with nothing", () => {
  it("gives its place to what is added after it", () => {
    open("One\n\nTwo\n", 1, "all");
    type("");
    session.add("heading");
    type("New");
    expect(written()).toBe("One\n\n## New\n");

    open("One\n");
    press("Enter");
    session.add("table");
    type("A");
    expect(written()).toBe("One\n\n| A |  |\n| --- | --- |\n|  |  |\n");

    open("One\n\nTwo\n", 0, "all");
    type("");
    session.add("divider");
    expect(state.kind).toBe("divider");
    // Where a document begins, the usual mark of a line begins what the document says of itself.
    expect(written()).toBe("***\n\nTwo\n");
  });

  it("goes with the table or the row that was added for it", () => {
    open("One\n");
    session.add("table");
    expect(written()).toBe("One\n");
    open(TABLE, 3);
    press("Enter");
    expect(shown()).toHaveLength(6);
    expect(written()).toBe(TABLE);
  });

  it("ends a table with Enter, as it ends a list", () => {
    open(`${TABLE}\nEnd\n`, 3);
    press("Enter");
    press("Enter");
    type("New");
    expect(written()).toBe(`${TABLE}\nNew\n\nEnd\n`);
  });

  it("does not come back when something else is done", () => {
    open(TABLE, 3, "all");
    type("");
    press("Tab");
    type("x");
    expect(written()).toBe("| a | b |\n| - | - |\n| c |  |\n| x |  |\n");

    open("One\n\nTwo\n", 1, "all");
    type("");
    session.copy();
    session.move(-1);
    expect(written()).toBe("One\n");
  });

  it.each(['<a name="x"></a>', "&nbsp;", "<kbd></kbd>"])("stays when nothing was written in it nor erased: %s", (quiet) => {
    const markdown = `One\n\n${quiet}\n\nTwo\n`;
    open(markdown);
    press("ArrowDown");
    expect(session.element.outerHTML).toContain('data-block="1"');
    session.openAt(2);
    expect(session.element.textContent).toBe("Two");
    expect(written()).toBe(markdown);
  });
});

describe("a program of a document", () => {
  const color = (page: HTMLElement): void => {
    for (const program of page.querySelectorAll("pre > code")) program.innerHTML = `<span style="color: red">${program.innerHTML}</span>`;
  };

  it("is written as it was when nothing of it was changed, whatever colors the page gives it", () => {
    const markdown = "One\n\n```js\na  \n\tb\n```\n";
    open(markdown, 1, "end", color);
    expect(written()).toBe(markdown);
    expect(article.querySelector("pre span")).not.toBeNull();
  });

  it("keeps its language when its fence does not start with its line", () => {
    open("1. Step\n\n    ```js\n    a\n    ```\n", 1, { start: 1, end: 1 });
    type("b");
    expect(written()).toBe("1. Step\n\n    ```js\n    ab\n    ```\n");
  });

  it("is written with what was typed again after it was undone", () => {
    open("```\na\n```\n", 0, { start: 1, end: 1 });
    type("b");
    session.undo();
    type("b");
    expect(written()).toBe("```\nab\n```\n");
  });

  it("is shown when the writing gets to it, wherever it is folded", () => {
    open("One\n\n```mermaid\nA\n```\n\nTwo\n", 0, "end", (page) => {
      const program = page.querySelector("pre")!;
      const folded = document.createElement("details");
      program.replaceWith(folded);
      folded.append(program);
    });
    press("ArrowDown");
    expect(session.element.tagName).toBe("CODE");
    expect(article.querySelector("details")?.open).toBe(true);
  });
});

describe("a line across the page", () => {
  it("is reached with the arrows, moved and removed", () => {
    open("One\n\n---\n\nTwo\n");
    press("ArrowDown");
    expect(session.element.tagName).toBe("HR");
    session.move(-1);
    expect(state).toMatchObject({ kind: "divider", abilities: { canLevel: false, canAlign: false, canMoveUp: false, canMoveDown: true } });
    press("Delete");
    expect(written()).toBe("One\n\nTwo\n");
  });

  it("has a text written after it with Enter, and is left as it is written", () => {
    open("One\n\n---\n\nTwo\n", 1);
    press("Enter");
    type("New");
    expect(written()).toBe("One\n\n---\n\nNew\n\nTwo\n");
    open("One\n\n***\n", 1);
    press("ArrowUp");
    expect(session.element.textContent).toBe("One");
    expect(written()).toBe("One\n\n***\n");
  });
});

describe("a piece of HTML of a document", () => {
  const CENTERED = '<p align="center">\n  <b>Hello</b>\n</p>';
  const FOLD = "<details>\n<summary>More</summary>\n\nInside\n\nLast\n\n</details>";
  const rewrite = (change: (source: string) => string): void => {
    input("insertText");
    session.element.textContent = change(session.element.textContent ?? "");
    session.element.dispatchEvent(new InputEvent("input", { inputType: "insertText", bubbles: true }));
  };

  it("is written as the document has it, and drawn as it was left", () => {
    open(`${CENTERED}\n\nText\n`);
    expect(session.element.textContent).toBe(CENTERED);
    expect(state).toMatchObject({ kind: "html", align: "center" });
    rewrite(source => source.replace("Hello", "Good morning"));
    expect(written()).toBe(`${CENTERED.replace("Hello", "Good morning")}\n\nText\n`);
    expect(article.querySelector("p[align=center] b")?.textContent).toBe("Good morning");
    expect(article.querySelector("pre")).toBeNull();
  });

  it("is drawn as its source says by now, a moment after the last letter, beside the source that is written", () => {
    vi.useFakeTimers();
    try {
      open(`${CENTERED}\n\nText\n`);
      const { element } = session;
      rewrite(source => source.replace("Hello", "Good"));
      rewrite(source => source.replace("Good", "Good morning"));
      expect(article.querySelector("p b")?.textContent).toBe("Hello");
      vi.runAllTimers();
      expect(article.querySelector("p b")?.textContent).toBe("Good morning");
      expect(session.element).toBe(element);
      expect(element.isConnected).toBe(true);
      session.undo();
      expect(article.querySelector("p b")?.textContent).toBe("Hello");
      expect(written()).toBe(`${CENTERED}\n\nText\n`);
    } finally {
      vi.useRealTimers();
    }
  });

  it("is written again where the page draws it, when the page was drawn again meanwhile", () => {
    const markdown = `${CENTERED}\n\nText\n`;
    open(markdown);
    rewrite(source => source.replace("Hello", "Good"));
    const next = document.createElement("div");
    next.innerHTML = editableMarkdown(markdown).html;
    article.replaceWith(next);
    session.continueIn(next, markdown);
    expect(session.element.textContent).toBe(CENTERED.replace("Hello", "Good"));
    expect(next.querySelectorAll("pre[data-source]")).toHaveLength(1);
    expect(written()).toBe(`${CENTERED.replace("Hello", "Good")}\n\nText\n`);
    expect(next.querySelector("p b")?.textContent).toBe("Good");
  });

  it("has a line of its source ended with Enter, and what is pasted in it as it was copied", () => {
    open("<p>One</p>\n", 0, { start: 0, end: 0 });
    press("Enter");
    // The first letter the page draws is after the tag.
    expect(session.element.textContent).toBe("<p>\nOne</p>");
    const pasted = new Event("paste", { bubbles: true, cancelable: true });
    Object.assign(pasted, { clipboardData: { getData: () => "<b>\n\ttwo\n</b>" } });
    session.element.dispatchEvent(pasted);
    expect(session.element.textContent).toBe("<p>\n<b>\n\ttwo\n</b>One</p>");
  });

  it("is left as it is when nothing of it was changed, and goes when all of it was erased", () => {
    open(`${CENTERED}\n\nText\n`);
    press("ArrowDown");
    expect(session.element.textContent).toBe("Text");
    expect(written()).toBe(`${CENTERED}\n\nText\n`);
    open(`${CENTERED}\n\nText\n`);
    rewrite(() => "");
    expect(written()).toBe("Text\n");
  });

  it("starts at the letter that was pressed on the page", () => {
    // The page draws "\n  Hello\n": its fifth letter is the second of the word.
    open(`${CENTERED}\n`, 0, { start: 5, end: 5 });
    const at = CENTERED.indexOf("Hello") + 2;
    expect(state.range).toEqual({ start: at, end: at });
  });

  it("is aligned by what it says of itself", () => {
    open(`${CENTERED}\n`);
    session.align("right");
    expect(state.align).toBe("right");
    expect(written()).toBe(`${CENTERED.replace("center", "right")}\n`);
  });

  it("is moved, copied and removed with the texts it holds", () => {
    open(`One\n\n${FOLD}\n\nTwo\n`, 1);
    expect(session.element.textContent).toBe("<details>\n<summary>More</summary>");
    session.move(1);
    session.end();
    expect(ended).toHaveBeenCalledWith(`One\n\nTwo\n\n${FOLD}\n`);
    open(`One\n\n${FOLD}\n\nTwo\n`, 1);
    session.remove();
    expect(written()).toBe("One\n\nTwo\n");
  });

  it("keeps what is done to the texts it holds inside of it", () => {
    open(`One\n\n${FOLD}\n`, 3);
    expect(session.element.textContent).toBe("Last");
    session.align("center");
    session.add("list");
    type("item");
    expect(written()).toBe(`One\n\n${FOLD.replace("Last", '<div align="center">\n\nLast\n\n</div>\n\n- item')}\n`);
    open("<details>\n<summary>More</summary>\n\nInside\n\n</details>\n\nTwo\n", 1);
    session.remove();
    expect(written()).toBe("<details>\n<summary>More</summary>\n\n</details>\n\nTwo\n");
  });
});

describe("what a document writes in its own way", () => {
  it("is kept when another word is written: an address between angles, and the spaces a line is not broken at", () => {
    open("Write to <admin@example.com> now.\n");
    type(" Please");
    expect(written()).toBe("Write to <admin@example.com> now. Please\n");
    open("A&nbsp;&nbsp;B word\n");
    type("s");
    expect(written()).toBe("A&nbsp;&nbsp;B words\n");
  });

  it("is a break of line also in a heading", () => {
    open("One\n");
    press("Enter", { shiftKey: true });
    type("two");
    session.level(2);
    expect(written()).toBe("## One<br>two\n");
  });
});

describe("the edges of a document", () => {
  it("have a paragraph before a heading with Enter at its start", () => {
    open("## Title\n\nText\n", 0, { start: 0, end: 0 });
    press("Enter");
    type("Before");
    expect(written()).toBe("Before\n\n## Title\n\nText\n");
  });

  it("have nothing to join with Delete at the end of the last text", () => {
    const failed = vi.fn((event: Event) => event.preventDefault());
    window.addEventListener("error", failed, { once: true });
    open("One\n");
    input("deleteContentForward");
    window.removeEventListener("error", failed);
    expect(failed).not.toHaveBeenCalled();
    expect(written()).toBe("One\n");
  });

  it("are at the left inside of what is aligned otherwise", () => {
    open('<div align="center">\n\nOne\n\nTwo\n\n</div>\n', 1);
    session.align(undefined);
    expect(state.align).toBe("left");
    expect(written()).toBe('<div align="center">\n\nOne\n\n<div align="left">\n\nTwo\n\n</div>\n\n</div>\n');
  });
});

describe("undoing what was written", () => {
  it("goes back over a burst of letters, then over what was done to the text, and forth again", () => {
    open("One\n");
    type("!");
    type("?");
    input("insertParagraph");
    type("Two");
    session.undo();
    expect(session.element.textContent).toBe("");
    session.undo();
    expect(shown()).toEqual(["0:One!?"]);
    session.undo();
    expect(session.element.textContent).toBe("One");
    expect(state.canUndo).toBe(false);
    session.redo();
    session.redo();
    session.redo();
    expect(written()).toBe("One!?\n\nTwo\n");
  });

  it("answers the keys of a field that is written", () => {
    open("One\n");
    type("!");
    press("z", { ctrlKey: true });
    expect(session.element.textContent).toBe("One");
    press("y", { ctrlKey: true });
    expect(session.element.textContent).toBe("One!");
  });
});

describe("what a bar does to a text", () => {
  it("aligns, changes the level, copies, moves and removes it, with what was being written", () => {
    open("One\n\nTwo\n", 1);
    type("!");
    session.align("center");
    expect(state.align).toBe("center");
    session.align(undefined);
    session.level(3);
    expect(state).toMatchObject({ kind: "heading", level: 3 });
    session.move(-1);
    session.copy();
    session.remove();
    expect(written()).toBe("### Two!\n\nOne\n");
  });

  it("adds something after it, to be written at once", () => {
    open("One\n\nEnd\n", 0);
    session.add("list");
    type("item");
    expect(written()).toBe("One\n\n- item\n\nEnd\n");
  });

  it("adds a line across the page, which Enter goes on after and a key deletes", () => {
    open("One\n", 0);
    type("!");
    session.add("divider");
    expect(state.kind).toBe("divider");
    press("Enter");
    type("Two");
    expect(written()).toBe("One!\n\n---\n\nTwo\n");

    open("One\n\n---\n\nTwo\n", 1);
    press("Backspace");
    expect(session.element.textContent).toBe("One");
    expect(written()).toBe("One\n\nTwo\n");
  });

  it("makes a link of what is chosen, also after the focus went to a dialog", () => {
    open("One two\n", 0, { start: 4, end: 7 });
    isHeld = true;
    session.element.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    document.getSelection()?.removeAllRanges();
    session.link("https://a.example");
    expect(state.link?.address).toBe("https://a.example");
    expect(written()).toBe("One [two](https://a.example)\n");
  });

  it("goes back to what was chosen after something was asked about it in a dialog", () => {
    open("One two three.\n", 0, { start: 4, end: 7 });
    const { range } = state;
    expect(range).toEqual({ start: 4, end: 7 });
    document.getSelection()?.collapse(session.element, 0);
    document.dispatchEvent(new Event("selectionchange"));
    session.resume(range);
    session.mark("strong");
    expect(written()).toBe("One **two** three.\n");
  });

  it("writes the address itself when nothing is chosen", () => {
    open("One \n\nTwo\n", 1, { start: 0, end: 0 });
    session.link("https://a.example");
    expect(written()).toMatch(/^One ?\n\n(<https:\/\/a\.example>|https:\/\/a\.example|\[https:\/\/a\.example\]\(https:\/\/a\.example\))Two\n$/);
  });

  it("puts a picture where the caret is", () => {
    open("One\n", 0, "end");
    session.picture({ address: "https://a.example/p.png", text: "A picture" });
    expect(written()).toBe("One![A picture](https://a.example/p.png)\n");
  });

  it("writes the first text of a document with none", () => {
    open("");
    type("Hello");
    expect(written().trim()).toBe("Hello");
  });

  it("leaves a document with nothing when its only text is removed", () => {
    open("One\n");
    session.remove();
    expect(ended).toHaveBeenCalledWith(expect.stringMatching(/^\s*$/));
  });
});

describe("the page drawn again while a text is written", () => {
  it("has the text go on where it was", () => {
    open("One\n\nTwo\n", 1);
    type("!");
    const next = document.createElement("div");
    next.innerHTML = editableMarkdown("One\n\nTwo\n").html;
    article.replaceWith(next);
    article = next;
    session.continueIn(next, "One\n\nTwo\n");
    expect(session.element.textContent).toBe("Two!");
    type("?");
    expect(written()).toBe("One\n\nTwo!?\n");
  });
});

describe("text brought from somewhere else", () => {
  const paste = (text: string): void => {
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: (kind: string) => (kind === "text/plain" ? text : "") } });
    session.element.dispatchEvent(event);
  };

  it("comes as letters alone, one text for each of its paragraphs", () => {
    open("One\n", 0, "end");
    paste(" and\nmore\n\nSecond <b>\n");
    expect(written()).toBe("One and more\n\nSecond \\<b>\n");
  });

  it("stays in the cell it is brought to", () => {
    open("| a | b |\n| - | - |\n| c | d |\n", 0, "all");
    paste("x\n\ny");
    expect(written()).toMatch(/^\| x y \| b \|/);
  });
});

describe("the end of the writing", () => {
  it("comes when the focus goes elsewhere, and not while a dialog of the bar is open", async () => {
    open("One\n");
    isHeld = true;
    session.element.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 5));
    expect(ended).not.toHaveBeenCalled();
    isHeld = false;
    session.element.blur();
    session.element.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    await vi.waitFor(() => expect(ended).toHaveBeenCalledTimes(1));
  });
});
