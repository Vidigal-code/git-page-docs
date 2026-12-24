import { blockText, withBlockText } from "../../model/in-place/block-text";
import type { BlockKind } from "../../model/in-place/markdown-outline";
import { readRuns, rawOf } from "../../model/in-place/text-runs";
import { openText, withWrittenText } from "../../model/in-place/written-text";

/** A block of a document, as the page draws it. */
export interface DrawnBlock {
  kind: BlockKind;
  element: HTMLElement;
  /** The document, and the place of the block in it. */
  markdown: string;
  place: number;
}

/** What a block of a document is written in, where the page draws it. */
export interface WritingSurface {
  /** What has the letters, and the focus. */
  element: HTMLElement;
  /** What the studio put on the page for the block to be written in: the element itself, when it is what the page draws. */
  frame: HTMLElement;
  /** Whether letters are written in it: a line across the page has none. */
  hasLetters: boolean;
  /** Whether the page shows what is written in it as the document will: a piece of HTML is drawn beside its source. */
  isDrawn: boolean;
  isEmpty: () => boolean;
  /** Whether it says what it said when it was opened. */
  isAsOpened: () => boolean;
  /** The document with what the surface says, or with what a copy of its element does. */
  written: (markdown: string, copy?: HTMLElement) => string;
  /** Takes away what was on the page for the writing alone. What was written stays. */
  close: () => void;
  /** Leaves the page as it was when the block was opened. */
  restore: () => void;
}

/** Drops the breaks of line at the end of a text, which show nothing. */
function dropLastBreaks(element: HTMLElement): void {
  for (let last = readRuns(element).at(-1); last?.node instanceof HTMLBRElement; last = readRuns(element).at(-1)) last.node.remove();
}

/** Whether an element is one the document writes as such, which says something even with no letters in it: the place of an address, or a key. */
const isWrittenElement = (element: HTMLElement): boolean => element.tagName !== "BR" && (rawOf(element)?.startsWith("<") ?? false);

/** Whether a text says nothing. */
export const isBlankText = (element: HTMLElement): boolean =>
  readRuns(element).every(({ text }) => !text.trim()) && ![...element.querySelectorAll<HTMLElement>("[data-raw]")].some(isWrittenElement);

/** A text is written in the element that draws it. */
function textSurface({ element, place }: DrawnBlock): WritingSurface {
  const opened = openText(element);
  return {
    element,
    frame: element,
    hasLetters: true,
    isDrawn: true,
    isEmpty: () => isBlankText(element),
    isAsOpened: () => element.innerHTML === opened.html,
    written: (markdown, copy = element) => {
      dropLastBreaks(copy);
      return withWrittenText(markdown, place, { element: copy, opened });
    },
    close: () => undefined,
    restore: () => {
      element.innerHTML = opened.html;
    },
  };
}

/** What a source of letters alone is written in: a program, or a piece of HTML. */
function sourceSurface(element: HTMLElement, place: number): Pick<WritingSurface, "element" | "hasLetters" | "isEmpty" | "isAsOpened" | "written"> {
  const before = element.textContent ?? "";
  const said = (): string => element.textContent ?? "";
  const isAsOpened = (): boolean => said() === before;
  return {
    element,
    hasLetters: true,
    isEmpty: () => said().trim() === "",
    isAsOpened,
    written: markdown => (isAsOpened() ? markdown : withBlockText(markdown, place, said())),
  };
}

/** A program is written in a copy of what draws it: what colors a program would write over a letter that was just typed. */
function programSurface({ element: drawn, place }: DrawnBlock): WritingSurface {
  const program = drawn.querySelector<HTMLElement>(":scope > code") ?? drawn;
  const element = program.cloneNode(false) as HTMLElement;
  element.textContent = program.textContent;
  program.replaceWith(element);
  const source = sourceSurface(element, place);
  const restore = (): void => element.replaceWith(program);
  // One that says what it said has its colors again.
  return { ...source, frame: element, isDrawn: true, close: () => source.isAsOpened() && restore(), restore };
}

/** A piece of HTML is written as its source, right before what is drawn of it. */
function htmlSurface({ element: drawn, markdown, place }: DrawnBlock): WritingSurface {
  const frame = document.createElement("pre");
  const element = document.createElement("code");
  frame.dataset.source = "";
  element.textContent = blockText(markdown, place);
  frame.append(element);
  drawn.before(frame);
  const close = (): void => frame.remove();
  return { ...sourceSurface(element, place), frame, isDrawn: false, close, restore: close };
}

/** A line across the page has the focus, for what is done to it, and nothing to be written. */
function dividerSurface({ element }: DrawnBlock): WritingSurface {
  element.tabIndex = -1;
  const close = (): void => element.removeAttribute("tabindex");
  return { element, frame: element, hasLetters: false, isDrawn: true, isEmpty: () => false, isAsOpened: () => true, written: markdown => markdown, close, restore: close };
}

/** Opens a block to be written where the page draws it. */
export function openSurface(block: DrawnBlock): WritingSurface {
  if (block.kind === "code") return programSurface(block);
  if (block.kind === "html") return htmlSurface(block);
  return block.kind === "divider" ? dividerSurface(block) : textSurface(block);
}
