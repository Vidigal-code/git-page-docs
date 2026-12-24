import { withBlockText } from "./block-text";
import { editableMarkdown } from "./editable-markdown";
import { fixedSpacesOf, inlineSource, type FixedSpaces, type Writing } from "./inline-source";
import type { Block } from "./markdown-outline";
import { addressOf, footnoteOf, OBJECT, rawOf, readRuns, type TextRun } from "./text-runs";

/** What a text said when it was opened to be written. */
export interface OpenedText {
  html: string;
  /** What each part of it that has marks of its own said, and how the document writes it. */
  parts: ReadonlySet<string>;
  fixedSpaces: FixedSpaces;
}

/** A text as the page has it now, and as it was opened. */
export interface TextWriting {
  element: HTMLElement;
  opened: OpenedText;
}

/** How a text is written, from the one that says it most plainly to the one that is read the same wherever it stands. */
const WRITINGS: readonly Writing[] = [
  {},
  { keepsLineStarts: true },
  { keepsLineStarts: true, letters: /[\\*`[\]<~&]/g },
  { keepsLineStarts: true, letters: /[\\*_`[\]<>~&!|]/g },
  { keepsLineStarts: true, letters: /[\\*_`[\]<>~&!|]/g, usesTags: true },
];

const partOf = (element: HTMLElement): string => `${element.dataset.raw}\n${element.innerHTML}`;

/** Reads what a text says before it is written. */
export function openText(element: HTMLElement): OpenedText {
  return {
    html: element.innerHTML,
    parts: new Set([...element.querySelectorAll<HTMLElement>("[data-raw]")].map(partOf)),
    fixedSpaces: fixedSpacesOf(element),
  };
}

/** Whether a link says its own address, which the page makes a link of wherever it is written. */
function saysItsAddress(link: HTMLElement): boolean {
  const said = link.textContent ?? "";
  return said !== "" && [said, `http://${said}`, `mailto:${said}`].includes(addressOf(link));
}

/** The elements of a text that are around it for the page alone. */
const isPlain = (element: HTMLElement): boolean =>
  (element.dataset.raw === undefined && (element.tagName === "SPAN" || element.tagName === "MARK")) || (element.tagName === "A" && saysItsAddress(element));

/** What stands in a reading for a break of line, and around the marks of a part: signs that are kept for a program, which no text has. */
const LINE_BREAK = "\uFDD0";
const MARKS_START = "\uFDD1";
const MARKS_END = "\uFDD2";

/** What a part that is no text is. */
function objectName({ node, text }: TextRun): string {
  if (text === "\n" && !(node instanceof Text)) return LINE_BREAK;
  if (text !== OBJECT) return text;
  const footnote = node instanceof Element ? footnoteOf(node) : undefined;
  return OBJECT + (footnote ?? "");
}

/**
 * What a text says and how each of its parts is marked, the same for two that
 * are read the same: the spaces that follow one another are one, and a mark on
 * a space is none.
 */
export function readingOf(element: HTMLElement): string {
  let reading = "";
  let marks = "";
  let isSpaced = false;
  for (const run of readRuns(element)) {
    const own = run.around.filter(holder => !isPlain(holder)).map(holder => holder.tagName).sort((one, other) => one.localeCompare(other)).join();
    for (const word of objectName(run).match(/\s+|\S+/g) ?? []) {
      if (!word.trim()) {
        isSpaced = true;
        continue;
      }
      reading += isSpaced ? " " : "";
      reading += own === marks ? word : MARKS_START + own + MARKS_END + word;
      isSpaced = false;
      marks = own;
    }
  }
  const lines = reading.split(LINE_BREAK).map(line => line.trim());
  return lines.slice(0, lines.findLastIndex(Boolean) + 1).join(LINE_BREAK);
}

function drawnBlock(markdown: string, place: number): { element: HTMLElement; block: Block; count: number } | undefined {
  const { html, blocks } = editableMarkdown(markdown);
  const page = document.createElement("template");
  page.innerHTML = html;
  const element = page.content.querySelector<HTMLElement>(`[data-block="${place}"]`);
  return element ? { element, block: blocks[place], count: blocks.length } : undefined;
}

/**
 * The document with a text as it was written where the page draws it. What was
 * not changed is written as it was, and each way of writing the rest is read
 * again before it is taken: the page says the same afterwards.
 */
export function withWrittenText(markdown: string, place: number, { element, opened }: TextWriting): string {
  if (element.innerHTML === opened.html) return markdown;
  const { blocks } = editableMarkdown(markdown);
  const block = blocks[place];
  const isOneLine = block?.kind === "heading" || block?.kind === "cell";
  const reading = readingOf(element);
  if (reading === readingOf(drawnText(opened.html)) && !hasOtherAddresses(element, opened)) return markdown;
  const written = WRITINGS.map(writing => () => {
    const text = inlineSource(element, {
      ...writing,
      lineBreak: isOneLine ? "<br>" : "\\\n",
      fixedSpaces: opened.fixedSpaces,
      isUntouched: part => opened.parts.has(partOf(part)),
    });
    return withBlockText(markdown, place, withoutLastBreak(text));
  });
  let last = markdown;
  for (const write of written) {
    last = write();
    const next = drawnBlock(last, place);
    if (next?.count === blocks.length && next.block.kind === block?.kind && next.block.level === block.level && readingOf(next.element) === reading) return last;
  }
  return last;
}

/** A text without the break a browser leaves at its end. */
const withoutLastBreak = (text: string): string => text.replace(/(?:\\|<br>)$/, "").trimEnd();

function drawnText(html: string): HTMLElement {
  const element = document.createElement("div");
  element.innerHTML = html;
  return element;
}

/** Whether a link or a picture of a text was given another address, which no letter of the text tells. */
function hasOtherAddresses(element: HTMLElement, { html }: OpenedText): boolean {
  const addresses = (root: HTMLElement): string => [...root.querySelectorAll<HTMLElement>("a, img")].map(part => `${rawOf(part) ?? ""} ${addressOf(part)} ${part.getAttribute("alt") ?? ""}`).join("\n");
  return addresses(element) !== addresses(drawnText(html));
}
