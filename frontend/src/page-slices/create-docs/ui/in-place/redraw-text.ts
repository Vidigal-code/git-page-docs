import { editableMarkdown } from "../../model/in-place/editable-markdown";

const PLACES = "[data-block]";
/** What the studio put on the page for a text to be written in, which is none of what the document draws. */
const SOURCE = "[data-source]";

function drawn(markdown: string): HTMLElement {
  const holder = document.createElement("div");
  holder.innerHTML = editableMarkdown(markdown).html;
  return holder;
}

/** What an element is made of: the elements in it and the letters between them, but the lines that only part them. */
const partsOf = (element: Element): ChildNode[] => [...element.childNodes].filter(node => (node instanceof Element ? !node.matches(SOURCE) : node instanceof Text && node.data.trim() !== ""));

/** What a part says and how, wherever it stands: its places among the blocks of the document are left out. */
const sayingOf = (part: ChildNode): string => (part instanceof Element ? part.outerHTML.replaceAll(/ data-block="\d+"/g, "") : part.textContent ?? "");
/** The tag of an element, with what it says of it. */
const openingOf = (element: Element): string => sayingOf(element.cloneNode(false) as Element);

/** How many parts two lists have alike from their start. */
function alikeFrom(one: readonly string[], other: readonly string[]): number {
  const end = one.findIndex((saying, position) => saying !== other[position]);
  return end < 0 ? one.length : end;
}

/**
 * For each part of an element as it is now, the place of the one that says the
 * same among the ones it had: the ones at its two ends stay where they are,
 * and any other may have moved.
 */
function keptPlaces(before: readonly ChildNode[], after: readonly ChildNode[]): (number | undefined)[] {
  const [said, saying] = [before.map(sayingOf), after.map(sayingOf)];
  const start = alikeFrom(said, saying);
  const end = alikeFrom(said.slice(start).reverse(), saying.slice(start).reverse());
  const between = new Map<string, number[]>();
  said.slice(start, said.length - end).forEach((each, position) => {
    const places = between.get(each);
    if (places) places.push(start + position);
    else between.set(each, [start + position]);
  });
  return saying.map((each, position) => {
    if (position < start) return position;
    if (position >= saying.length - end) return position - saying.length + said.length;
    return between.get(each)?.shift();
  });
}

/** Tells an element that stays on the page the places in the document of what it has. */
function tellPlaces(element: Node, before: Node, after: Node): void {
  const firstPlace = (node: Node): number | undefined => {
    const holder = node instanceof Element && (node.matches(PLACES) ? node : node.querySelector(PLACES));
    return holder instanceof HTMLElement ? Number(holder.dataset.block) : undefined;
  };
  const [was, is] = [firstPlace(before), firstPlace(after)];
  if (was === undefined || is === undefined || was === is || !(element instanceof Element)) return;
  for (const place of [element, ...element.querySelectorAll(PLACES)]) {
    if (place instanceof HTMLElement && place.dataset.block !== undefined) place.dataset.block = String(Number(place.dataset.block) + is - was);
  }
}

/** The parts an element of the page has from now on, in their order. The others leave it, and none that stays is taken from its place but to be moved. */
function arrange(holder: Element, parts: readonly ChildNode[]): void {
  const staying = new Set(parts);
  for (const part of partsOf(holder)) if (!staying.has(part)) part.remove();
  const left = partsOf(holder);
  for (const part of parts) {
    if (part === left[0]) left.shift();
    else {
      holder.insertBefore(part, left[0] ?? null);
      const moved = left.indexOf(part);
      if (moved > 0) left.splice(moved, 1);
    }
  }
}

/** Draws what an element of the page has as `after` has it, out of the `before` it was drawn from. */
function redrawParts(holder: Element, before: Element, after: Element): void {
  const [onPage, had, has] = [partsOf(holder), partsOf(before), partsOf(after)];
  // What the page did to the element is not known: all of it is drawn.
  if (onPage.length !== had.length) {
    arrange(holder, has);
    return;
  }
  const kept = keptPlaces(had, has);
  const taken = new Set(kept);
  const changed = had.flatMap((_, place) => (taken.has(place) ? [] : [place]));
  arrange(holder, has.map((part, position) => {
    const place = kept[position];
    if (place !== undefined) {
      tellPlaces(onPage[place], had[place], part);
      return onPage[place];
    }
    const other = changed.shift();
    return other === undefined ? part : redrawPart(onPage[other], had[other], part);
  }));
}

/** Draws a part that says something else: only what changed in it, when it is still the same element. */
function redrawPart(part: ChildNode, before: ChildNode, after: ChildNode): ChildNode {
  if (!(part instanceof HTMLElement && before instanceof Element && after instanceof HTMLElement)) return after;
  const isSame = part.tagName === after.tagName && before.tagName === after.tagName && openingOf(before) === openingOf(after);
  if (!isSame || partsOf(after).length === 0) return after;
  if (after.dataset.block !== undefined) part.dataset.block = after.dataset.block;
  redrawParts(part, before, after);
  return part;
}

/**
 * Draws a document that changed where the page has it. Only what says
 * something else is drawn: the rest stays as the page has it, with its
 * diagrams, its colored programs and what its reader opened, and is told its
 * new place. The page itself draws the whole of it again once the
 * documentation has the change.
 */
export function redrawText(article: HTMLElement, from: string, to: string): void {
  if (from !== to) redrawParts(article, drawn(from), drawn(to));
}
