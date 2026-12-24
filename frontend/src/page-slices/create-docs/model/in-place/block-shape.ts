import { StudioError } from "../project";
import { blockText, oneLine } from "./block-text";
import { attributeOf, htmlTags, withAttributeOf, type HtmlTag } from "./html-pieces";
import { outermost, regionOf, type Block, type BlockAlign, type Range } from "./markdown-outline";
import { afterLead, openBlock, splice, spliceApart, type HeldLines } from "./open-block";
import { alignLine, cellRanges, tableOf } from "./table-cells";

/** The side of a text while nothing says it. */
const USUAL_SIDE: BlockAlign = "left";

/** Lines inside of an element that aligns them. */
export function alignedLines({ text, lead }: HeldLines, align: BlockAlign): string {
  const blank = lead.trimEnd();
  return [`${lead}<div align="${align}">`, blank, text, blank, `${lead}</div>`].join("\n");
}

/** What the line under the heading of a table says of a column. */
function alignMark(align: BlockAlign | undefined, length: number): string {
  const width = Math.max(3, length);
  const marks: Record<BlockAlign, string> = { left: `:${"-".repeat(width - 1)}`, center: `:${"-".repeat(width - 2)}:`, right: `${"-".repeat(width - 1)}:` };
  return align ? marks[align] : "-".repeat(width);
}

function withColumnAlign(document: string, block: Block, align: BlockAlign | undefined): string {
  const line = alignLine(document, tableOf(block));
  const range = cellRanges(document.slice(line.start, line.end))[block.column ?? 0];
  if (!range) throw new StudioError("unknownPart");
  return splice(document, { start: line.start + range.start, end: line.start + range.end }, alignMark(align, range.end - range.start));
}

/** The tag a piece of HTML says its own side with. */
function ownSideTag(document: string, { kind, start, end }: Block): HtmlTag | undefined {
  const [first] = kind === "html" ? htmlTags(document.slice(start, end)) : [];
  return first && attributeOf(first, "align") ? first : undefined;
}

/** Whether a block can be put at a side. A program and a line across the page are as wide as the page, and what is around an element that is never closed would close it. */
export const canAlign = (document: string, block: Block): boolean =>
  block.kind !== "code" && block.kind !== "divider" && (!block.isUnclosed || ownSideTag(document, block) !== undefined);

/**
 * The document with a block at a side: a cell with its column, a piece of HTML
 * that says its own as it says it, and anything else with the whole of what it
 * is in, by an element around it. No side is the one a text has while nothing
 * says it.
 */
export function withBlockAlign(markdown: string, place: number, align: BlockAlign | undefined): string {
  const { document, block, close } = openBlock(markdown, place);
  if (block.kind === "cell") return close(withColumnAlign(document, block, align));
  if (!canAlign(document, block)) return markdown;
  const unit = outermost(block.unit);
  const side = align ?? USUAL_SIDE;
  const own = ownSideTag(document, block);
  if (own) {
    const isSaidAround = side === (unit.align ?? regionOf(unit) ?? USUAL_SIDE);
    return close(splice(document, block, withAttributeOf(document.slice(block.start, block.end), own, "align", isSaidAround ? undefined : side)));
  }
  const { start, end } = unit.inner ?? unit;
  const said = document.slice(start, end);
  if (side === (regionOf(unit) ?? USUAL_SIDE)) return close(splice(document, unit, said));
  return close(spliceApart(document, unit, { text: alignedLines({ text: said, lead: unit.lead }, side), lead: unit.lead }));
}

/** The lines a heading or a paragraph is written on, without the element that aligns it. */
const ownLines = ({ unit }: Block): Range => unit.inner ?? unit;

/** Whether a block can be written as a heading or as a paragraph: it is one, and its lines hold nothing else. */
export function canLevel(document: string, block: Block): boolean {
  const isText = block.kind === "heading" || block.kind === "paragraph";
  return isText && block.unit.group.kind === "flow" && /^[\s>#]*$/.test(document.slice(ownLines(block).start, block.start));
}

/** The document with a block as a heading of a level, or as a paragraph for the level 0. */
export function withBlockLevel(markdown: string, place: number, level: number): string {
  const { document, block, close } = openBlock(markdown, place);
  if (!canLevel(document, block)) return markdown;
  const { lead } = block.unit;
  const text = blockText(document, place);
  if (level > 0) return close(splice(document, ownLines(block), `${lead}${"#".repeat(level)} ${oneLine(text)}`));
  return close(spliceApart(document, ownLines(block), { text: lead + afterLead(text, lead), lead }));
}
