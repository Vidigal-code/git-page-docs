import { withBlockAdded, withBlockJoined, withBlockSplit, withListLeft, withRowAdded, withTableLeft, type AddedKind } from "../../model/in-place/added-blocks";
import { blockAbilities, isEmptyGroup, withBlockCopied, withBlockMoved, withBlockRemoved, withoutGroup, type BlockAbilities, type BlockChange } from "../../model/in-place/block-changes";
import { withBlockAlign, withBlockLevel } from "../../model/in-place/block-shape";
import { blockText } from "../../model/in-place/block-text";
import { editableMarkdown, withPlainLines } from "../../model/in-place/editable-markdown";
import { placeInHtml } from "../../model/in-place/html-pieces";
import type { Block, BlockAlign, BlockKind } from "../../model/in-place/markdown-outline";
import { groupOf, tableOf, type CellGroup } from "../../model/in-place/table-cells";
import {
  TEXT_MARKS,
  isMarked,
  lengthOf,
  linkAt,
  replaceRange,
  setLink,
  setPicture,
  toggleMark,
  type TextLink,
  type TextMark,
  type TextPicture,
  type TextRange,
} from "../../model/in-place/text-runs";
import { caretBox } from "./caret";
import { redrawText } from "./redraw-text";
import { chooseIn, chosenIn, letterAt, stepOf, wordOr } from "./text-choice";
import { hearKeys, type TextCommands } from "./text-keys";
import { leaveWritten, makeWritable, markWritten } from "./writable";
import { WritingHistory } from "./writing-history";
import { isBlankText, openSurface, type WritingSurface } from "./writing-surface";

/** The text being written, as its bar shows it. */
export interface TextState {
  kind: BlockKind;
  level?: number;
  align?: BlockAlign;
  /** Whether it has a level, marks and links: what is written as its source has letters alone, and a line across the page has none. */
  hasMarks: boolean;
  abilities: BlockAbilities;
  /** What is chosen of its letters; the place of the caret where nothing is. */
  range: TextRange;
  /** The marks all that is chosen has. */
  marks: ReadonlySet<TextMark>;
  link?: TextLink;
  canUndo: boolean;
  canRedo: boolean;
}

export interface TextSessionOptions {
  /** What the page draws the document in. */
  article: HTMLElement;
  markdown: string;
  /** What a text is called while it is written, for who does not see it. */
  label: string;
  /** What a text with nothing in it shows, for something to be written there. */
  hint: string;
  onState: (state: TextState) => void;
  /** Told once, with the document as it was left. */
  onEnd: (markdown: string) => void;
  /** Whether the text waits for something it was asked, with the focus somewhere else. */
  isHeld: () => boolean;
}

/** Where the writing of a text starts: at some of its letters, after all of them, or with all of them chosen. */
export type TextStart = TextRange | "end" | "all";

/** A text as it was at some moment of the writing. */
interface Moment {
  markdown: string;
  place: number;
  html: string;
  range: TextRange;
  fresh: CellGroup | null;
}

/** What is done to a document at one of its texts; undefined when it cannot be done there. */
type Act = (markdown: string, place: number) => BlockChange | undefined;

/** How the text a change leaves to be written is opened. */
interface NextText {
  /** What it says at first, when that is not what the document says. */
  html?: string;
  start?: TextStart;
  /** The row or the table that was just added, which goes when it is left with nothing in it. */
  fresh?: CellGroup | null;
}

const NO_PLACE = -1;
const FIRST_LETTER: TextRange = { start: 0, end: 0 };
/** How long after the last letter of a piece of HTML the page draws it, in milliseconds. */
const DRAW_MS = 200;
const TEXT_KINDS: ReadonlySet<BlockKind> = new Set<BlockKind>(["heading", "paragraph", "item"]);
/** What is written as its source, letter by letter. */
const SOURCE_KINDS: ReadonlySet<BlockKind> = new Set<BlockKind>(["code", "html"]);

/** Opens everything that something of the page is folded in. */
function unfold(element: HTMLElement): void {
  for (let fold = element.closest("details"); fold; fold = fold.parentElement?.closest("details") ?? null) fold.open = true;
}

/**
 * The writing of a document where the page draws it, one text at a time: the
 * browser writes the letters, and everything else that is done to the
 * document is done to its Markdown and drawn again. The document is handed
 * over once, when the writing ends.
 */
export class TextSession {
  /** What the page draws the document in. */
  article: HTMLElement;
  /** The document as it was when the text that is open was. */
  private markdown: string;
  /** The document as the page draws it. */
  private drawn: string;
  private place = NO_PLACE;
  private surface: WritingSurface | null = null;
  /** What was chosen last: it is still there while the focus is in a dialog. */
  private range: TextRange = FIRST_LETTER;
  private fresh: CellGroup | null = null;
  private readonly history = new WritingHistory<Moment>();
  private isOver = false;
  private drawing = 0;
  private listeners = new AbortController();
  private readonly watching = new AbortController();
  private readonly commands: TextCommands = {
    type: (how, at) => this.history.keepBeforeLetter(() => this.moment(), { how, at }),
    breakText: () => this.breakText(),
    breakLine: () => this.breakLine(),
    deleteOver: step => this.deleteOver(step),
    deleteWhole: () => this.deleteWhole(),
    paste: text => this.paste(text),
    mark: mark => this.mark(mark),
    undo: () => this.undo(),
    redo: () => this.redo(),
    goToCell: step => this.goToCell(step),
    goBeside: key => this.goBeside(key),
    end: () => this.end(),
  };

  constructor(private readonly options: TextSessionOptions) {
    this.article = options.article;
    this.markdown = options.markdown;
    this.drawn = options.markdown;
    document.addEventListener("selectionchange", () => this.onSelection(), { signal: this.watching.signal });
  }

  /** What has the letters that are written now, and the focus. */
  get element(): HTMLElement {
    return this.surface?.element ?? this.article;
  }

  /** What the page draws the text that is being written in; null for a document that has none yet. */
  get text(): HTMLElement | null {
    return this.drawnAt(this.place);
  }

  /** Whether something of the page is inside of what is being written. */
  holds(node: Node): boolean {
    return this.surface?.frame.contains(node) ?? false;
  }

  /** Whether the document that is written is the one an element of the page draws. */
  isIn(article: Element): boolean {
    return !this.isOver && this.article === article;
  }

  /** Goes back to the text after something was asked about it somewhere else, with the same letters chosen. */
  resume(range: TextRange): void {
    if (this.isOver) return;
    this.element.focus({ preventScroll: true });
    this.choose(range);
  }

  /** Writes a text of the document, after what was being written is kept. A document with no text gets its first one. */
  openAt(place: number, start: TextStart = "end"): void {
    if (this.isOver) return;
    if (this.blocks().length === 0) {
      this.change((markdown, at) => withBlockAdded(markdown, at, { kind: "text", text: this.options.hint }), { html: "" });
      return;
    }
    const next = this.surface ? this.leaveFor(place) : place;
    this.open(next, this.blocks()[next]?.kind === "html" ? this.startInSource(next, start) : start);
  }

  mark(mark: TextMark): void {
    if (!this.hasMarks()) return;
    const range = wordOr(this.element, this.chosen());
    if (range.start === range.end) return;
    this.remember();
    toggleMark(this.element, range, mark);
    this.choose(range);
    this.tell();
  }

  /** Makes a link of what is chosen, or of the address itself where nothing is; null makes the link a text again. */
  link(address: string | null): void {
    if (!this.hasMarks()) return;
    const chosen = this.chosen();
    const link = linkAt(this.element, chosen.start);
    const range = chosen.start === chosen.end && link ? { start: link.start, end: link.end } : chosen;
    if (range.start === range.end && address === null) return;
    this.remember();
    const isNew = range.start === range.end && address !== null;
    if (isNew) replaceRange(this.element, range, document.createTextNode(address));
    const linked = isNew ? { start: range.start, end: range.start + address.length } : range;
    setLink(this.element, linked, address);
    this.choose(linked);
    this.tell();
  }

  picture(picture: TextPicture): void {
    if (!this.hasMarks()) return;
    const range = this.chosen();
    this.remember();
    setPicture(this.element, range, picture);
    this.choose({ start: range.start + 1, end: range.start + 1 });
    this.tell();
  }

  /** Aligns the text; undefined puts it at the side a text has while nothing says it. */
  align(align: BlockAlign | undefined): void {
    this.change((markdown, place) => ({ markdown: withBlockAlign(markdown, place, align), block: place }));
  }

  /** Makes the text a heading of a level, or a paragraph for the level 0. */
  level(level: number): void {
    this.change((markdown, place) => ({ markdown: withBlockLevel(markdown, place, level), block: place }));
  }

  copy(): void {
    if (!this.isErased()) this.change(this.leaving(withBlockCopied));
  }

  move(step: 1 | -1): void {
    this.change((markdown, place) => withBlockMoved(markdown, place, step));
  }

  remove(): void {
    this.change(withBlockRemoved, { start: "end", fresh: null });
  }

  /** Puts something new after the text, to be written at once. */
  add(kind: AddedKind): void {
    const { hint } = this.options;
    const cell = kind === "like" ? this.cell() : undefined;
    if (cell) this.addRow(cell.column ?? 0);
    else this.change(this.leaving((markdown, place) => withBlockAdded(markdown, place, { kind, text: hint })), { html: "", start: "end", fresh: kind === "table" ? "table" : null });
  }

  undo(): void {
    this.goTo(this.history.back(() => this.moment()));
  }

  redo(): void {
    this.goTo(this.history.forth(() => this.moment()));
  }

  /** Goes on in the same text after the page drew the documentation again, from a document that may be older than the one being written. */
  continueIn(article: HTMLElement, drawn: string): void {
    if (this.isOver) return;
    const { place, range } = this;
    const { innerHTML } = this.element;
    this.close("close");
    this.article = article;
    this.drawn = drawn;
    this.draw(this.markdown);
    this.open(place, range, innerHTML);
  }

  /** Ends the writing, and hands the document over. */
  end(): void {
    if (this.isOver) return;
    if (this.surface) this.keep();
    this.dropFresh();
    this.isOver = true;
    this.watching.abort();
    // A document in which nothing was written yet is as it was.
    const hasTexts = this.blocks().length > 0 || editableMarkdown(this.options.markdown).blocks.length > 0;
    this.options.onEnd(hasTexts ? this.markdown : this.options.markdown);
  }

  private blocks(): readonly Block[] {
    return editableMarkdown(withPlainLines(this.markdown)).blocks;
  }

  private block(): Block | undefined {
    return this.blocks()[this.place];
  }

  /** The cell that is written; undefined when what is written is none. */
  private cell(): Block | undefined {
    const block = this.block();
    return block?.kind === "cell" ? block : undefined;
  }

  /** Whether parts of the text can be marked: a source is letters alone. */
  private hasMarks(): boolean {
    const kind = this.block()?.kind;
    return kind !== undefined && (TEXT_KINDS.has(kind) || kind === "cell");
  }

  private drawnAt(place: number): HTMLElement | null {
    return this.article.querySelector<HTMLElement>(`[data-block="${place}"]`);
  }

  /** Has the page draw a document. */
  private draw(markdown: string): void {
    redrawText(this.article, this.drawn, markdown);
    this.drawn = markdown;
  }

  /** Has the page draw a piece of HTML as its source says by now, a moment after the last letter of it. */
  private drawSoon(): void {
    window.clearTimeout(this.drawing);
    this.drawing = window.setTimeout(() => {
      if (this.surface && !this.surface.isDrawn) this.draw(this.surface.written(this.markdown));
    }, DRAW_MS);
  }

  /** Where the writing of a piece of HTML starts in its source, told by the letters the page draws of it. */
  private startInSource(place: number, start: TextStart): TextStart {
    if (typeof start === "string") return start;
    const source = blockText(this.markdown, place);
    return { start: placeInHtml(source, start.start), end: placeInHtml(source, start.end) };
  }

  private open(place: number, start: TextStart, html?: string): void {
    const element = this.drawnAt(place);
    const block = this.blocks()[place];
    if (!element || !block) {
      this.place = NO_PLACE;
      this.end();
      return;
    }
    this.place = place;
    if (block.kind !== "cell") this.fresh = null;
    unfold(element);
    this.surface = openSurface({ kind: block.kind, element, markdown: this.markdown, place });
    if (html !== undefined && this.surface.hasLetters) this.element.innerHTML = html;
    this.prepare(this.surface);
    this.element.focus({ preventScroll: true });
    const length = lengthOf(this.element);
    if (start === "all") this.choose({ start: 0, end: length });
    else this.choose(start === "end" ? { start: length, end: length } : start);
    this.tell();
  }

  /** Lets the browser write in an element, and hears what it is asked to do there. */
  private prepare({ element, hasLetters }: WritingSurface): void {
    const { label, hint } = this.options;
    if (hasLetters) makeWritable(element, { label, hint, isMultiline: true });
    else markWritten(element, label);
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    hearKeys(element, this.commands, signal);
    element.addEventListener("input", () => this.onLetters(), { signal });
    element.addEventListener("focusout", () => this.onFocusOut(), { signal });
  }

  /** Takes from the page what was there for the writing: what was written stays with `close`, and goes with `restore`. */
  private close(way: "close" | "restore"): void {
    window.clearTimeout(this.drawing);
    this.listeners.abort();
    if (!this.surface) return;
    leaveWritten(this.surface.element);
    this.surface[way]();
    this.surface = null;
  }

  /** Closes the text with what is written in it, and answers the document that says it. */
  private closeWritten(): string {
    const { surface, markdown } = this;
    if (!surface) return markdown;
    const written = surface.written(markdown);
    this.close("close");
    if (surface.isDrawn) this.drawn = written;
    return written;
  }

  /** Whether all the text said was erased, or nothing was written yet in a new one. A cell with nothing is written so. */
  private isErased(): boolean {
    const { surface } = this;
    return surface !== null && surface.isEmpty() && !surface.isAsOpened() && !this.cell();
  }

  /** Whether nothing would be lost but the text itself if it were taken out of the document. */
  private isAlone(): boolean {
    const own = this.block();
    if (!own || own.kind === "cell") return false;
    return !this.blocks().some(other => other !== own && other.start > own.end && other.end <= own.unit.end);
  }

  /** Writes what is written now into the document. A text left with nothing is taken out of it, unless something stands under it. */
  private keep(): void {
    if (this.isErased()) {
      this.close("restore");
      if (this.isAlone()) this.markdown = withBlockRemoved(this.markdown, this.place).markdown;
    } else this.markdown = this.closeWritten();
    this.draw(this.markdown);
  }

  /** Keeps what is written, to go on to another text. Answers the place that one has by then: what was left with nothing is gone. */
  private leaveFor(place: number): number {
    const blocks = this.blocks();
    const [own, next] = [this.cell(), blocks[place]];
    const isAfter = place > this.place;
    const isInFresh = this.fresh !== null && own !== undefined && next?.kind === "cell" && groupOf(own, this.fresh) === groupOf(next, this.fresh);
    this.keep();
    if (!isInFresh) this.dropFresh();
    return isAfter ? place - (blocks.length - this.blocks().length) : place;
  }

  /** Takes the row or the table that was added out of the document, when nothing was written in it. */
  private dropFresh(): void {
    const { fresh, place } = this;
    this.fresh = null;
    if (!fresh || !this.block() || !isEmptyGroup(this.markdown, place, fresh)) return;
    this.markdown = withoutGroup(this.markdown, place, fresh).markdown;
    this.draw(this.markdown);
  }

  /** An act that goes on to something new after the text: the text goes when it has nothing, as the row or the table that was added for it does. */
  private leaving(act: Act): Act {
    const { fresh } = this;
    const isGone = this.isErased() && this.isAlone();
    return (markdown, place) => {
      const next = act(markdown, place);
      if (!next) return undefined;
      if (isGone) return { markdown: withBlockRemoved(next.markdown, place).markdown, block: next.block - 1 };
      if (!fresh || !isEmptyGroup(next.markdown, place, fresh)) return next;
      const left = withoutGroup(next.markdown, place, fresh);
      return { markdown: left.markdown, block: next.block - left.gone };
    };
  }

  /**
   * Does something to the document and goes on in the text it leaves to be
   * written: with what that text says, or with nothing in it. Whether it could
   * be done.
   */
  private change(act: Act, { html, start, fresh = this.fresh }: NextText = {}): boolean {
    const range = this.chosen();
    const isErased = this.isErased();
    // A text with nothing in it is still in the document, with what it shows for something to be written.
    const written = isErased ? this.markdown : this.surface?.written(this.markdown) ?? this.markdown;
    const next = act(written, this.place);
    if (!next) return false;
    if (this.surface) this.remember();
    if (isErased) this.close("restore");
    else this.closeWritten();
    this.markdown = next.markdown;
    this.draw(next.markdown);
    this.fresh = fresh;
    if (next.block < 0) this.place = NO_PLACE;
    const isSame = isErased && start === undefined && html === undefined;
    this.open(next.block, start ?? (html === undefined ? range : "end"), isSame ? "" : html);
    return true;
  }

  private moment(): Moment {
    return { markdown: this.markdown, place: this.place, html: this.element.innerHTML, range: this.chosen(), fresh: this.fresh };
  }

  /** Keeps how everything is now, to go back to it. */
  private remember(): void {
    this.history.keep(this.moment());
  }

  private goTo(moment: Moment | undefined): void {
    if (!moment) return;
    this.close("restore");
    this.markdown = moment.markdown;
    this.draw(moment.markdown);
    this.fresh = moment.fresh;
    this.open(moment.place, moment.range, moment.html);
  }

  private chosen(): TextRange {
    if (this.surface) this.range = chosenIn(this.element) ?? this.range;
    return this.range;
  }

  private choose(range: TextRange): void {
    chooseIn(this.element, range);
    this.range = range;
  }

  private tell(): void {
    const block = this.block();
    if (!block || !this.surface) return;
    this.element.toggleAttribute("data-empty", this.surface.isEmpty());
    const range = this.chosen();
    this.options.onState({
      kind: block.kind,
      level: block.level,
      align: block.align,
      hasMarks: this.hasMarks(),
      abilities: blockAbilities(this.markdown, this.place),
      range,
      marks: new Set(TEXT_MARKS.filter(mark => isMarked(this.element, range, mark))),
      link: linkAt(this.element, range.start),
      canUndo: this.history.canUndo,
      canRedo: this.history.canRedo,
    });
  }

  private onSelection(): void {
    const { anchorNode } = document.getSelection() ?? {};
    if (anchorNode && this.holds(anchorNode)) this.tell();
  }

  private onFocusOut(): void {
    // The focus may be going to the bar of the text, or come back from it: that is known once it arrived.
    window.setTimeout(() => {
      if (!this.isOver && !this.element.contains(document.activeElement) && !this.options.isHeld()) this.end();
    });
  }

  private onLetters(): void {
    this.tell();
    if (this.surface && !this.surface.isDrawn) this.drawSoon();
  }

  /** Deletes into the text beside this one: the two are joined, or the empty one is removed. */
  private deleteOver(step: 1 | -1): boolean {
    const { start, end } = this.chosen();
    if (start !== end || start !== (step < 0 ? 0 : lengthOf(this.element))) return false;
    return step < 0 ? this.joinBefore() : this.joinAfter();
  }

  private joinBefore(): boolean {
    const block = this.block();
    if (!block || !TEXT_KINDS.has(block.kind) && !this.surface?.isEmpty() || block.kind === "cell") return true;
    if (this.surface?.isEmpty()) {
      if (this.isAlone() && this.blocks().length > 1) this.remove();
      return true;
    }
    if (block.kind === "heading") {
      this.level(0);
      return true;
    }
    const length = lengthOf(this.drawnAt(this.place - 1) ?? document.createElement("p"));
    const isJoined = this.change(withBlockJoined, { start: { start: length, end: length } });
    if (!isJoined && this.place > 0) this.openAt(this.place - 1, "end");
    return true;
  }

  private joinAfter(): boolean {
    const kind = this.block()?.kind ?? "code";
    if (!TEXT_KINDS.has(kind)) return kind === "cell";
    const next = this.blocks()[this.place + 1];
    const { end } = this.chosen();
    if (!next) return true;
    if (next.kind === "divider") this.openAt(this.place + 1);
    else if (this.isErased()) this.change((markdown, place) => ({ ...withBlockRemoved(markdown, place), block: place }), { start: FIRST_LETTER });
    else this.change((markdown, place) => withBlockJoined(markdown, place + 1), { start: { start: end, end } });
    return true;
  }

  /** Removes what has no letters to be deleted. */
  private deleteWhole(): boolean {
    if (this.surface?.hasLetters !== false) return false;
    this.remove();
    return true;
  }

  /** Starts another text after the caret, with what is after it. */
  private breakText(): void {
    const block = this.block();
    if (!block) return;
    if (SOURCE_KINDS.has(block.kind)) this.insert("\n");
    else if (block.kind === "divider") this.add("text");
    else if (block.kind === "cell") this.goToRowBelow(block);
    else if (this.surface?.isEmpty()) this.leaveList(block);
    else this.split();
  }

  private split(): void {
    const { start, end } = this.chosen();
    const length = lengthOf(this.element);
    const parts = { before: this.part({ start, end: length }), after: this.part({ start: 0, end }), hint: this.options.hint };
    const isNewEmpty = parts.before === "" || parts.after === "";
    // What has no like after it, as a text beside its mark, is followed by a paragraph.
    if (!this.change((markdown, place) => withBlockSplit(markdown, place, parts), { html: isNewEmpty ? "" : undefined, start: FIRST_LETTER })) this.add("text");
  }

  /** How the document writes the text without some of it. */
  private part(range: TextRange): string {
    const half = this.element.cloneNode(true) as HTMLElement;
    replaceRange(half, range);
    if (!this.surface || isBlankText(half)) return "";
    return blockText(this.surface.written(this.markdown, half), this.place);
  }

  /** An item of a list with nothing in it ends the list: what comes next is written after it. */
  private leaveList({ kind }: Block): void {
    if (kind === "item" && this.isAlone()) this.change((markdown, place) => withListLeft(markdown, place, this.options.hint), { html: "", start: "end" });
  }

  /** Goes on to the cell under one, or to one more row under the last. A last row with nothing in it ends the table, as an item with nothing does a list. */
  private goToRowBelow(cell: Block): void {
    const below = this.blocks().findIndex((other, place) => place > this.place && other.kind === "cell" && other.column === cell.column && tableOf(other) === tableOf(cell));
    if (below >= 0) this.openAt(below, "all");
    else if (!this.change((markdown, place) => withTableLeft(markdown, place, this.options.hint), { html: "", start: "end", fresh: null })) this.addRow(cell.column ?? 0);
  }

  /** Puts one more row under the one of the cell, to be written from one of its columns. */
  private addRow(column: number): void {
    const { hint } = this.options;
    this.change(this.leaving((markdown, place) => withRowAdded(markdown, place, { column, text: hint })), { html: "", start: "end", fresh: this.fresh ?? "row" });
  }

  private breakLine(): void {
    const kind = this.block()?.kind ?? "divider";
    if (SOURCE_KINDS.has(kind)) this.insert("\n");
    if (!this.hasMarks()) return;
    const { start, end } = this.chosen();
    this.remember();
    replaceRange(this.element, { start, end }, document.createElement("br"));
    // A break at the very end shows nothing until something comes after it.
    if (start === lengthOf(this.element) - 1) this.element.append(document.createElement("br"));
    this.choose({ start: start + 1, end: start + 1 });
    this.tell();
  }

  /** Writes letters in the place of what is chosen. */
  private insert(text: string): void {
    const { start, end } = this.chosen();
    this.remember();
    replaceRange(this.element, { start, end }, document.createTextNode(text));
    this.choose({ start: start + text.length, end: start + text.length });
    this.onLetters();
  }

  /** Brings text in as letters alone: a text for each of its paragraphs, where there is room for more than one. */
  private paste(text: string): void {
    const kind = this.block()?.kind ?? "divider";
    if (SOURCE_KINDS.has(kind)) this.insert(text);
    if (!this.hasMarks()) return;
    const paragraphs = kind === "cell" ? [text] : text.split(/\n[^\S\n]*\n\s*/);
    paragraphs.forEach((paragraph, position) => {
      if (position > 0) this.split();
      if (paragraph.trim()) this.insert(paragraph.replaceAll(/\s+/g, " "));
    });
  }

  private goToCell(step: 1 | -1): boolean {
    const own = this.cell();
    if (!own) return false;
    const other = this.blocks()[this.place + step];
    const isInTable = other?.kind === "cell" && tableOf(other) === tableOf(own);
    if (isInTable) this.openAt(this.place + step, "all");
    else if (step > 0) this.addRow(0);
    return isInTable || step > 0;
  }

  /** The place of the first text the page shows, from a place on and in a direction. */
  private seenFrom(place: number, step: 1 | -1): number | undefined {
    for (let at = place; at in this.blocks(); at += step) {
      const element = this.drawnAt(at);
      if (!element) continue;
      unfold(element);
      if (element.checkVisibility?.() ?? true) return at;
    }
    return undefined;
  }

  /** Goes on to a text beside this one, under or above the caret where the browser tells where that is. */
  private goBeside(key: string): boolean {
    const step = stepOf(this.element, this.chosen(), key);
    const place = step === 0 ? undefined : this.seenFrom(this.place + step, step);
    if (step === 0 || place === undefined) return false;
    const caret = key === "ArrowUp" || key === "ArrowDown" ? caretBox() : undefined;
    this.openAt(place, step < 0 ? "end" : FIRST_LETTER);
    this.element.scrollIntoView?.({ block: "nearest" });
    if (!caret) return true;
    const text = this.element.getBoundingClientRect();
    const letter = letterAt(this.element, { x: caret.left, y: step < 0 ? text.bottom - caret.height / 2 : text.top + caret.height / 2 });
    if (letter !== undefined) this.choose({ start: letter, end: letter });
    return true;
  }
}
