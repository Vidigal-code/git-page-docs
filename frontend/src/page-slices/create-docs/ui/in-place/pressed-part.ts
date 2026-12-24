import type { ContentTypeId } from "@gitpagedocs/tools/config-format";
import type { ContainerRef } from "../../model/containers";
import type { DrawnContainer, ShownContainer } from "../../model/in-place/container-options";
import { PAGE_PARTS, type PagePart, type PagePartRef } from "../../model/in-place/page-settings";
import { offsetIn, type TextRange } from "../../model/in-place/text-runs";
import { isOneOf } from "../../model/project";
import { OWN_CONTROLS, barAbove, containerTarget, pressedPlace, readTarget, type PressedPlace } from "../use-click-edit";
import { textAt, type Point } from "./caret";

/** What a press landed on, for it to be changed there. */
export type Pressed =
  /** Something the page draws around what it shows, or draws once. */
  | { kind: "part"; ref: PagePartRef; element: HTMLElement }
  /** A text of a document, by its place among them; -1 where the document has none yet. */
  | ({ kind: "text"; place: number; element: HTMLElement } & ShownContainer)
  /** A text of a file that keeps each of its texts in a field, such as the ones of a cover or of a card. */
  | ({ kind: "words"; element: HTMLElement; place: PressedPlace } & ShownContainer)
  /** Anything else of a container. */
  | ({ kind: "container"; place: PressedPlace } & ShownContainer);

/** The parts the page draws once, whatever it shows. */
const SHARED_PARTS: ReadonlySet<PagePart> = new Set<PagePart>(["brand", "documentNavigation", "backToTop", "footer"]);
/** The parts that are of the container that shows the pages, not of the one of them that is read. */
const OWNER_PARTS: ReadonlySet<PagePart> = new Set<PagePart>(["pagination", "containerBackToTop"]);
/** The types whose file keeps each text in a field of its own. */
const FIELD_TYPES: ReadonlySet<ContentTypeId> = new Set<ContentTypeId>(["home", "downloads", "links"]);
/** What is not changed where it is: the bars the studio puts on the page, and what a dialog shows over it. */
const APART = "[data-container], [data-card], dialog";
const TEXT = "[data-block]";
/** What the page draws from a program of a document, and where in it the drawing is moved with the pointer. */
const DIAGRAM = "[data-markdown-diagram]";
const MOVED = "[data-markdown-diagram-image]";
/** Where the program of a drawing is, under it. */
const FOLD = "details";
/** Where a document with no text yet is drawn. */
const BLANK = "[data-blank]";
const NO_PLACE = -1;

/** The container a bar of the studio stands above, with where its page shows it. */
function shownUnder(bar: HTMLElement | undefined): ShownContainer | undefined {
  const { container: target, owner: shownBy, page, place } = bar?.dataset ?? {};
  const container = readTarget(target);
  if (!container) return undefined;
  const owner = readTarget(shownBy);
  return { container, ...(owner && { owner }), ...(page !== undefined && { block: { pageId: Number(page), ...(place !== undefined && { name: place }) } }) };
}

const holderOf = (element: Element, within: Element): ShownContainer | undefined => shownUnder(barAbove(element, within));

/** What the page calls something it draws; undefined for something it gives no name, and for one of a container that cannot be told. */
function partRefOf(element: HTMLElement, within: Element): PagePartRef | undefined {
  const { part, name } = element.dataset;
  if (!isOneOf(PAGE_PARTS, part)) return undefined;
  if (SHARED_PARTS.has(part)) return { part };
  const holder = holderOf(element, within);
  if (!holder) return undefined;
  const { container, owner, block } = holder;
  const known = { part, ...(name !== undefined && { name }), ...(block && { block }) };
  return OWNER_PARTS.has(part) ? { ...known, container: owner ?? container } : { ...known, container, ...(owner && { owner }) };
}

const hasTextAlone = (element: Element): boolean => element.childNodes.length > 0 && [...element.childNodes].every(node => node instanceof Text) && element.textContent?.trim() !== "";

/** What the page draws the pressed words in, when nothing else is in it. */
function wordsAt(target: Element, point: Point): HTMLElement | undefined {
  const pressed = hasTextAlone(target) ? target : textAt(point)?.node.parentElement;
  return pressed instanceof HTMLElement && target.contains(pressed) && hasTextAlone(pressed) ? pressed : undefined;
}

/**
 * The text of a document a press landed on; null for a press on none. A press
 * on a drawing is on the program it is drawn from, and one on what unfolds a
 * part of a text is on that text.
 */
function textUnder(target: Element): HTMLElement | null {
  const control = target.closest(OWN_CONTROLS);
  if (control) return control.tagName === "SUMMARY" ? control.closest<HTMLElement>(TEXT) : null;
  const drawing = target.closest(FOLD) ? null : target.closest(DIAGRAM);
  return drawing?.querySelector<HTMLElement>(TEXT) ?? target.closest<HTMLElement>(`${TEXT}, ${BLANK}`);
}

/** What a press on the page landed on; undefined for a press on something that takes it for itself, and where nothing is changed. */
export function pressedOn(target: Element, point: Point, within: Element): Pressed | undefined {
  if (target.closest(APART)) return undefined;
  const part = target.closest<HTMLElement>("[data-part]");
  const ref = part && partRefOf(part, within);
  if (part && ref) return { kind: "part", ref, element: part };
  const holder = holderOf(target, within);
  if (!holder) return undefined;
  const text = textUnder(target);
  if (!text && target.closest(OWN_CONTROLS)) return undefined;
  if (text) return { kind: "text", place: Number(text.dataset.block ?? NO_PLACE), element: text, ...holder };
  const place = pressedPlace(target, point, within);
  const words = FIELD_TYPES.has(holder.container.type) ? wordsAt(target, point) : undefined;
  return words ? { kind: "words", element: words, place, ...holder } : { kind: "container", place, ...holder };
}

/** The texts of a page that are written where they are, whatever their container. */
const WRITTEN = `[data-part="title"], [data-part="description"], ${TEXT}, ${BLANK}`;

const inReadingOrder = (one: Node, other: Node): number => (one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

/** Everything a page draws that may be written where it is, in the order it is read. */
export function textsOf(page: Element): HTMLElement[] {
  const words = [...page.querySelectorAll<HTMLElement>("[data-container]")]
    .filter(bar => FIELD_TYPES.has(readTarget(bar.dataset.container)?.type ?? "md"))
    .flatMap(bar => [...(bar.nextElementSibling?.querySelectorAll<HTMLElement>("*") ?? [])].filter(hasTextAlone));
  return [...new Set([...page.querySelectorAll<HTMLElement>(WRITTEN), ...words])].filter(isDrawn).sort(inReadingOrder);
}

/** What was chosen on the page with the press that just ended; undefined for a press that chose nothing. */
function chosenRange(): Range | undefined {
  const selection = document.getSelection();
  return selection && selection.rangeCount > 0 && !selection.isCollapsed ? selection.getRangeAt(0) : undefined;
}

/**
 * Whether a press only ended the choosing of letters, which its reader copies
 * and which presses nothing. The ones of a single text are chosen to be
 * written; where the pointer went up beside them, it is on what holds them.
 */
export function endsChoosing(pressed: Pressed): boolean {
  const range = chosenRange();
  if (!range || pressed.kind === "part") return false;
  return pressed.kind === "container" || !pressed.element.contains(range.commonAncestorContainer);
}

/** Whether a press landed where a drawing of the page is moved: one whose pointer went somewhere moved it, and pressed nothing. */
export const isOnMoved = (target: Element): boolean => target.closest(MOVED) !== null;

/** How tall the page draws what a container shows in a frame of its own; undefined for one that has none. */
export const frameHeight = (container: Element | null): number | undefined => container?.querySelector("iframe")?.offsetHeight || undefined;

/** Where the writing of a pressed text starts: at the letters that were chosen in it, or at the one that was pressed, or else after all of them. */
export function textStart(element: HTMLElement, point: Point): TextRange | "end" {
  // A block of code is the program in it, without what the page puts around it.
  const text = (element.tagName === "PRE" && element.querySelector(":scope > code")) || element;
  const range = chosenRange();
  if (range && text.contains(range.commonAncestorContainer)) {
    return { start: offsetIn(text, range.startContainer, range.startOffset), end: offsetIn(text, range.endContainer, range.endOffset) };
  }
  const at = textAt(point);
  if (!at || !text.contains(at.node)) return "end";
  const offset = offsetIn(text, at.node, at.offset);
  return { start: offset, end: offset };
}

const isSame = (one: ContainerRef | undefined, other: ContainerRef | undefined): boolean => one?.type === other?.type && one?.id === other?.id;
const isDrawn = (element: Element): boolean => element.getClientRects().length > 0;

/** Of what is drawn of a container, the one of the place it was pressed in; the first one, once nothing of it is there. */
function inPlace<Item>(drawn: readonly Item[], placeOf: (item: Item) => DrawnContainer["block"], { block }: DrawnContainer): Item | undefined {
  const isThere = (item: Item): boolean => {
    const at = placeOf(item);
    return at?.pageId === block?.pageId && at?.name === block?.name;
  };
  return drawn.find(isThere) ?? drawn[0];
}

/** What the page draws a container in: what stands right after its bar. */
function drawnContainer(within: Element, shown: ShownContainer): HTMLElement | null {
  const target = containerTarget(shown.container);
  const barsWith = (mark: string): HTMLElement[] => [...within.querySelectorAll<HTMLElement>(`[${mark}="${target}"]`)];
  const own = barsWith("data-container");
  const bar = inPlace(own.length > 0 ? own : barsWith("data-owner"), each => shownUnder(each)?.block, shown);
  return bar?.nextElementSibling instanceof HTMLElement ? bar.nextElementSibling : null;
}

/** Where the page draws one of its parts now: the one that is seen, of the ones it draws in more than one place. */
export function findPart(within: Element, { part, name, container, ...where }: PagePartRef): HTMLElement | null {
  if (part === "container") return container ? drawnContainer(within, { container, ...where }) : null;
  const named = name === undefined ? "" : `[data-name="${CSS.escape(name)}"]`;
  const drawn = [...within.querySelectorAll<HTMLElement>(`[data-part="${part}"]${named}`)].filter(element => isSame(partRefOf(element, within)?.container, container));
  const seen = drawn.filter(isDrawn);
  return inPlace(seen.length > 0 ? seen : drawn, element => partRefOf(element, within)?.block, where) ?? null;
}

/** What can be used of something the page draws: its links and its buttons. */
const CONTROLS = "a[href], button";

/** The links and the buttons of something the page draws, itself among them when it is one. */
export const controlsIn = (element: HTMLElement): HTMLElement[] => [...(element.matches(CONTROLS) ? [element] : []), ...element.querySelectorAll<HTMLElement>(CONTROLS)];

/** What the page draws the document of a container in. */
export function articleOf(within: Element, shown: ShownContainer): HTMLElement | null {
  const articles = [...within.querySelectorAll<HTMLElement>("[data-markdown]")].filter(article => isSame(holderOf(article, within)?.container, shown.container));
  return inPlace(articles, article => holderOf(article, within)?.block, shown) ?? null;
}
