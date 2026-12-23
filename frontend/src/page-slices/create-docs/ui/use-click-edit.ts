"use client";

import { useEffect, type RefObject } from "react";
import { CONTENT_TYPE_IDS } from "@gitpagedocs/tools/config-format";
import type { ContainerRef } from "../model/containers";
import type { PressedText } from "../model/editor";
import { isOneOf } from "../model/project";
import { isRepeatedPress } from "./browser";

/**
 * What takes a press for itself inside a container: its own buttons and
 * fields, and what moves under the pointer. A press on anything else, its
 * texts, its pictures, its links and what it plays, is a press on the
 * container.
 */
const OWN_CONTROLS = "button, input, select, textarea, label, summary, [contenteditable]:not([contenteditable='false']), [role='application'], [role='button'], [role='slider'], [role='tab']";

/** What a bar of the studio says of the container it stands above, for a press on that container to be told which one it is. */
export const containerTarget = ({ type, id }: ContainerRef): string => `${type}:${id}`;

function readTarget(target: string | undefined): ContainerRef | undefined {
  const [type, id = ""] = (target ?? "").split(":");
  return isOneOf(CONTENT_TYPE_IDS, type) && /^\d+$/.test(id) ? { type, id: Number(id) } : undefined;
}

/**
 * The container a press landed on. The documentation draws the bar of a
 * container right before it, so the container is the one of the nearest bar
 * before what was pressed, among what stands beside it or beside something
 * that holds it. A press on a bar itself, or on nothing a bar stands above, is
 * a press on no container.
 */
export function pressedContainer(pressed: Element, within: Element): ContainerRef | undefined {
  if (pressed.closest("[data-container]")) return undefined;
  for (let node: Element | null = pressed; node && node !== within; node = node.parentElement) {
    for (let before = node.previousElementSibling; before; before = before.previousElementSibling) {
      const found = before instanceof HTMLElement ? readTarget(before.dataset.container) : undefined;
      if (found) return found;
    }
  }
  return undefined;
}

/** What holds a line of text of its own, as the page draws it: a press is read inside the nearest one. */
const TEXT_BLOCKS = "p, li, h1, h2, h3, h4, h5, h6, td, th, pre, blockquote, dt, dd, figcaption";

/** What a press says of where it landed, for an editor to open there. */
export interface PressedPlace {
  /** The card of a list the press landed on, as the studio calls it. */
  card?: string;
  /** What the page says where the press landed, from the most exact to the least. */
  texts: readonly PressedText[];
}

interface Point {
  x: number;
  y: number;
}

/** The line of a text that holds a place of it, as it is read, and how far in that line the place is. */
function lineAt(text: string, offset: number): PressedText {
  const start = offset > 0 ? text.lastIndexOf("\n", offset - 1) + 1 : 0;
  const end = text.indexOf("\n", offset);
  const line = text.slice(start, end < 0 ? undefined : end);
  return { text: line.trim(), offset: offset - start - (line.length - line.trimStart().length) };
}

/** The run of text a point of the page is in, and how far in it. Undefined in a browser that does not tell, and where the point is in no text. */
function textAt({ x, y }: Point): { node: Node; offset: number } | undefined {
  if (!("caretPositionFromPoint" in document)) return undefined;
  const position = document.caretPositionFromPoint(x, y);
  return position?.offsetNode.nodeType === Node.TEXT_NODE ? { node: position.offsetNode, offset: position.offset } : undefined;
}

/** How far in what an element says a place of one of its runs of text is. */
function offsetIn(element: Element, node: Node, offset: number): number {
  const before = document.createRange();
  before.setStart(element, 0);
  before.setEnd(node, offset);
  return before.toString().length;
}

/**
 * What the page says where a press landed: the line of the nearest block of
 * text, then the one run of text under the press, which is what a text that
 * marks its words still writes as it is read. Where the browser does not tell
 * the run, it is what the pressed element says, pressed at its end.
 */
function pressedTexts(pressed: Element, point: Point): PressedText[] {
  const found = textAt(point);
  if (!found || !pressed.contains(found.node)) {
    const said = (pressed.textContent ?? "").trim();
    return said ? [{ text: said, offset: said.length }] : [];
  }
  const run = lineAt(found.node.textContent ?? "", found.offset);
  const block = found.node.parentElement?.closest(TEXT_BLOCKS);
  const line = block ? lineAt(block.textContent ?? "", offsetIn(block, found.node, found.offset)) : run;
  return [line, run].filter((said, position, all) => said.text !== "" && all.findIndex(other => other.text === said.text) === position);
}

/** The card of a list a press landed on: the studio writes what it calls a card on the controls it puts right inside it. */
function pressedCard(pressed: Element, within: Element): string | undefined {
  for (let node: Element | null = pressed; node && node !== within; node = node.parentElement) {
    const controls = node.querySelector<HTMLElement>(":scope > [data-card]");
    if (controls) return controls.dataset.card;
  }
  return undefined;
}

/** What a press on a container says of where it landed. */
export function pressedPlace(pressed: Element, point: Point, within: Element): PressedPlace {
  const card = pressedCard(pressed, within);
  const texts = pressedTexts(pressed, point);
  return card === undefined ? { texts } : { card, texts };
}

/**
 * Whether a press is a plain one: the main button, with no key that asks the
 * browser for something else, and not the second of a double press, which may
 * land on the page from a dialog the first one closed.
 */
const isPlainPress = (event: MouseEvent): boolean =>
  event.button === 0 && !isRepeatedPress(event) && !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);

/**
 * Opens a container to be edited when it is pressed where the documentation
 * draws it, as an editor of pages does, and says where in it the press
 * landed. The press is taken before the page hears it, so a link is not
 * followed and nothing else answers; the buttons and the fields of a
 * container keep their own presses, and so does a text that was being
 * selected.
 */
export function useClickEdit(region: RefObject<HTMLElement | null>, isOn: boolean, onEdit: (ref: ContainerRef, place: PressedPlace) => void): void {
  useEffect(() => {
    const within = region.current;
    if (!isOn || !within) return undefined;
    const onClick = (event: MouseEvent): void => {
      const { target } = event;
      if (!isPlainPress(event) || !(target instanceof Element) || target.closest(OWN_CONTROLS)) return;
      const selection = document.getSelection();
      if (selection && !selection.isCollapsed) return;
      const pressed = pressedContainer(target, within);
      if (!pressed) return;
      event.preventDefault();
      event.stopPropagation();
      onEdit(pressed, pressedPlace(target, { x: event.clientX, y: event.clientY }, within));
    };
    within.addEventListener("click", onClick, true);
    return () => within.removeEventListener("click", onClick, true);
  }, [isOn, onEdit, region]);
}
