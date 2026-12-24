import { StudioError } from "../project";
import { editableMarkdown, withPlainLines } from "./editable-markdown";
import type { Block, Range } from "./markdown-outline";

/** A document opened at one of its blocks. */
export interface OpenedBlock {
  /** The document with plain ends of line, which is what its places are told in. */
  document: string;
  blocks: readonly Block[];
  block: Block;
  /** The document as it is written: with the ends of line it had. */
  close: (document: string) => string;
}

export function openBlock(markdown: string, place: number): OpenedBlock {
  const document = withPlainLines(markdown);
  const { blocks } = editableMarkdown(document);
  const block = blocks[place];
  if (!block) throw new StudioError("unknownPart");
  return { document, blocks, block, close: text => (document === markdown ? text : text.replaceAll("\n", "\r\n")) };
}

/** What begins what a document says of itself, where the document begins. */
const FRONT_MATTER = /^(\uFEFF?)---(?!-)/;
/** A line across the page there, written with the same mark. */
const FIRST_DIVIDER = /^(\uFEFF?)---(?=[ \t]*(?:\n|$))/;

/**
 * A document with a text in the place of a range. What comes to be the first
 * of it is never read as the start of what a document says of itself, which
 * would take all that follows: a line across the page has another mark there,
 * and a text keeps its letters.
 */
export function splice(document: string, { start, end }: Range, text: string): string {
  const next = document.slice(0, start) + text + document.slice(end);
  return FRONT_MATTER.test(document) ? next : next.replace(FIRST_DIVIDER, "$1***").replace(FRONT_MATTER, String.raw`$1\---`);
}

const TASK_BOX = /\[[ xX]\][ \t]+$/;

/** What begins each line after the first of a text that starts at a place: the quotes it is in, and the room of the mark of its item. */
export function continuation(document: string, at: number): string {
  const before = document.slice(document.lastIndexOf("\n", at - 1) + 1, at);
  return before.replace(TASK_BOX, "").replaceAll(/[^>\t]/g, " ");
}

/** Lines with what holds them before each, but the first: that one stands where its text does already. */
export function afterLead(text: string, lead: string): string {
  const [first, ...others] = text.split("\n");
  return [first, ...others.map(line => (line === "" ? lead.trimEnd() : lead + line))].join("\n");
}

/** Whether lines say nothing but the quotes they are in. */
export const isBlank = (text: string): boolean => !/[^\s>]/.test(text);

/** Lines of a document, with what stands before each of them for what holds them. */
export interface HeldLines {
  text: string;
  lead: string;
}

/** A document with lines changed and a line left empty on each side of them that has something. */
export function spliceApart(document: string, range: Range, { text, lead }: HeldLines): string {
  const [before, after] = [document.slice(0, range.start), document.slice(range.end)];
  const blank = lead.trimEnd();
  const previous = before.slice(before.lastIndexOf("\n", before.length - 2) + 1);
  const next = after.slice(1, Math.max(after.indexOf("\n", 1), 0) || undefined);
  return splice(document, range, (isBlank(previous) ? "" : `${blank}\n`) + text + (isBlank(next) ? "" : `\n${blank}`));
}
