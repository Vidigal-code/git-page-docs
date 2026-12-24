import { pointAt } from "../../model/in-place/text-runs";
import { leaveWritten, makeWritable } from "./writable";

export interface PlainWritingOptions {
  /** What the page draws the text in, with nothing else in it. */
  element: HTMLElement;
  /** What the text is called while it is written, for who does not see it. */
  label: string;
  /** After how many of its letters the writing starts; after all of them, when it is not said. */
  offset?: number;
  /** Whether the page can go without the text: one left empty is handed over so, and any other keeps what it said. */
  isOptional?: boolean;
  /** Whether the text waits for something it was asked, with the focus somewhere else. */
  isHeld: () => boolean;
  /** Told once, with what was written, which is nothing for a text that was left empty; null when the text is as it was. */
  onEnd: (text: string | null) => void;
}

/** The writing of a text of the page that is one field, such as a title. */
export interface PlainWriting {
  element: HTMLElement;
  /** Ends the writing and hands over what was written. */
  end: () => void;
}

/** A text as a field keeps it: on one line, with no space around it. */
const asField = (text: string): string => text.replaceAll(/\s+/g, " ").trim();

function caretAt(element: HTMLElement, offset: number): void {
  const point = pointAt(element, Math.min(offset, element.textContent?.length ?? 0));
  document.getSelection()?.collapse(point.node, point.offset);
}

/** Writes letters where the caret is, in the place of what is chosen. */
function insertLetters(text: string): void {
  const selection = document.getSelection();
  if (!selection || selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0);
  range.deleteContents();
  range.insertNode(document.createTextNode(text));
  range.collapse(false);
}

/**
 * Lets a text of the page that is one field be written where it is drawn.
 * Enter and Escape end the writing, as they do in a text of a document. The
 * page finds its own elements as it left them, saying what was written.
 */
export function writePlainText({ element, label, offset, isOptional = false, isHeld, onEnd }: PlainWritingOptions): PlainWriting {
  const before = element.textContent ?? "";
  const drawn = [...element.childNodes];
  const listeners = new AbortController();
  const { signal } = listeners;

  /** Puts the elements of the page back, with a text in them. */
  const settle = (text: string): void => {
    leaveWritten(element);
    const [first] = drawn;
    if (first instanceof Text) first.data = text;
    element.replaceChildren(...drawn);
  };
  const end = (): void => {
    if (signal.aborted) return;
    listeners.abort();
    const text = asField(element.textContent ?? "");
    const isNew = (text !== "" || isOptional) && text !== asField(before);
    settle(isNew ? text : before);
    onEnd(isNew ? text : null);
  };

  makeWritable(element, { label });
  element.addEventListener("keydown", (event) => {
    if (event.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
    event.preventDefault();
    event.stopPropagation();
    end();
  }, { signal });
  element.addEventListener("paste", (event) => {
    event.preventDefault();
    insertLetters(asField(event.clipboardData?.getData("text/plain") ?? ""));
  }, { signal });
  element.addEventListener("drop", event => event.preventDefault(), { signal });
  element.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!element.contains(document.activeElement) && !isHeld()) end();
    });
  }, { signal });
  element.focus({ preventScroll: true });
  caretAt(element, offset ?? before.length);
  return { element, end };
}
