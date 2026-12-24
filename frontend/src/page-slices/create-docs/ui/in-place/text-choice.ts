import { lengthOf, offsetIn, pointAt, readRuns, type TextRange } from "../../model/in-place/text-runs";
import { caretBox, textAt, type Point } from "./caret";

/** What is chosen of the letters of a text; undefined while what is chosen is not all in it. */
export function chosenIn(element: HTMLElement): TextRange | undefined {
  const selection = document.getSelection();
  const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : undefined;
  if (!range || !element.contains(range.startContainer) || !element.contains(range.endContainer)) return undefined;
  return { start: offsetIn(element, range.startContainer, range.startOffset), end: offsetIn(element, range.endContainer, range.endOffset) };
}

/** Chooses letters of a text, or puts the caret among them. */
export function chooseIn(element: HTMLElement, { start, end }: TextRange): void {
  const [from, to] = [pointAt(element, start), pointAt(element, end)];
  const chosen = document.createRange();
  chosen.setStart(from.node, from.offset);
  chosen.setEnd(to.node, to.offset);
  const selection = document.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(chosen);
}

const WORDS = /[\p{L}\p{N}_-]+/gu;

/** The word the caret is in, for what is done to what is chosen while nothing is. */
export function wordOr(element: HTMLElement, range: TextRange): TextRange {
  if (range.start !== range.end) return range;
  const text = readRuns(element).map(run => run.text).join("");
  for (const { 0: word, index } of text.matchAll(WORDS)) {
    if (index <= range.start && range.start <= index + word.length) return { start: index, end: index + word.length };
  }
  return range;
}

/** Whether the caret is on the first line of a text, or on its last. */
function isOnEdgeLine(element: HTMLElement, { start }: TextRange, step: 1 | -1): boolean {
  const caret = caretBox();
  if (!caret) return step < 0 ? start === 0 : start === lengthOf(element);
  const text = element.getBoundingClientRect();
  return step < 0 ? caret.top - text.top < caret.height : text.bottom - caret.bottom < caret.height;
}

/** Which of the texts beside a text a key goes on to: none while the caret has room to go in it. */
export function stepOf(element: HTMLElement, range: TextRange, key: string): 1 | -1 | 0 {
  const { start, end } = range;
  if (start !== end) return 0;
  if (key === "ArrowLeft") return start === 0 ? -1 : 0;
  if (key === "ArrowRight") return end === lengthOf(element) ? 1 : 0;
  if (key === "ArrowUp") return isOnEdgeLine(element, range, -1) ? -1 : 0;
  return key === "ArrowDown" && isOnEdgeLine(element, range, 1) ? 1 : 0;
}

/** The place among the letters of a text of a point of the page; undefined for a point that is in none of them. */
export function letterAt(element: HTMLElement, point: Point): number | undefined {
  const at = textAt(point);
  return at && element.contains(at.node) ? offsetIn(element, at.node, at.offset) : undefined;
}
