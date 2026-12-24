import type { Block } from "./markdown-outline";
import { afterLead, continuation, openBlock, splice } from "./open-block";

/** A text on one line: a break the document writes in it is said with an element, and the end of any other line is a space. */
export function oneLine(text: string): string {
  const [first, ...lines] = text.split("\n");
  return lines.reduce((said, line) => {
    const next = line.trimStart();
    if (said.endsWith("\\")) return `${said.slice(0, -1)}<br>${next}`;
    return said.trimEnd() + (said.endsWith("  ") ? "<br>" : " ") + next;
  }, first);
}

/** A text with no line left empty: one would end the paragraph it is in. */
export const withoutBlankLines = (text: string): string => text.replaceAll(/\n(?:[^\S\n]*\n)+/g, "\n");
/** A text whose pipes are letters: in a table, any other ends the cell. */
const withLetterPipes = (text: string): string => text.replaceAll(/\\[\s\S]|\|/g, found => (found === "|" ? String.raw`\|` : found));

/** What begins the line that opens a block of code: the room before its marks, and the marks. What it says of the program comes after them. */
const FENCE = /^( {0,3})(`{3,}|~{3,})/;

/** How many of the marks of a fence begin a line of a program, when they are enough to end it. */
function marksOf(line: string, fence: string): number {
  const said = line.trimStart();
  return said.startsWith(fence) ? /^(?:`+|~+)/.exec(said)?.[0].length ?? 0 : 0;
}

/** A block of code with another text between its fences, which are longer than any the text has. */
function codeText(document: string, { start, end }: Block, text: string): string {
  const [first] = document.slice(start, end).split("\n");
  const [opening, room = "", fence = "```"] = FENCE.exec(first) ?? [];
  const info = opening === undefined ? "" : first.slice(opening.length);
  const lines = text === "" ? [] : text.replace(/\n$/, "").split("\n");
  const longest = lines.reduce((most, line) => Math.max(most, marksOf(line, fence)), 0);
  const mark = longest > 0 ? fence[0].repeat(longest + 1) : fence;
  return afterLead([room + mark + info, ...lines, mark].join("\n"), continuation(document, start) + room);
}

/** A text as the document writes it in the place of a block. */
export function writtenAs(document: string, block: Block, text: string): string {
  if (block.kind === "code") return codeText(document, block, text);
  if (block.kind === "heading") return oneLine(text);
  if (block.kind === "cell") return withLetterPipes(oneLine(text));
  return afterLead(block.kind === "html" ? text : withoutBlankLines(text), continuation(document, block.start));
}

/** The document with another text in the place of what a block says. */
export function withBlockText(markdown: string, place: number, text: string): string {
  const { document, block, close } = openBlock(markdown, place);
  return close(splice(document, block, writtenAs(document, block, text)));
}

/** What a block says, without the marks of what holds it before its lines. */
export function blockText(markdown: string, place: number): string {
  const { document, block } = openBlock(markdown, place);
  const said = document.slice(block.start, block.end);
  if (block.kind !== "html") return said.replaceAll(/\n[\s>]*/g, "\n");
  // The room a piece of HTML leaves before its own lines is a part of it.
  const lead = continuation(document, block.start);
  const [first, ...others] = said.split("\n");
  return [first, ...others.map(line => (line.startsWith(lead) ? line.slice(lead.length) : line.replace(/^[\s>]*/, "")))].join("\n");
}
