"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { writePlainText, type PlainWriting, type PlainWritingOptions } from "./plain-writing";
import { TextSession, type TextSessionOptions, type TextStart, type TextState } from "./text-session";

/** The document that is being written on the page, and what the bar of its text shows. */
export interface WrittenDocument {
  session: TextSession;
  state: TextState;
}

/** What the page draws a document in, and the text it draws. */
export interface DrawnDocument {
  article: HTMLElement;
  markdown: string;
}

export interface DocumentWriting extends DrawnDocument, Pick<TextSessionOptions, "label" | "hint"> {
  /** The text that is written first, by its place, and where in it the writing starts. */
  place: number;
  start: TextStart;
  /** Where the page draws the same document once it was drawn again; undefined when it no longer does. */
  findAgain: () => DrawnDocument | undefined;
  /** Told once, with the document as it was left, which the page shows already. */
  onEnd: (left: DrawnDocument) => void;
}

export interface PageWriting {
  /** The document that is being written; null while none is. */
  written: WrittenDocument | null;
  /** What is being written, as the page draws it. */
  elementOf: () => Element | null;
  /** What the page draws the text that is being written in; null while none is. */
  textOf: () => Element | null;
  /** Whether something of the page is inside of what is being written. */
  holds: (node: Node) => boolean;
  /** Whether the document that is being written is the one an element of the page draws. */
  isIn: (article: Element) => boolean;
  writeDocument: (writing: DocumentWriting) => void;
  /** Goes on to another text of the document that is being written. */
  goTo: (place: number, start: TextStart) => void;
  /** Writes a text of the page that is one field, such as a title. */
  writeField: (writing: Omit<PlainWritingOptions, "isHeld">) => void;
  /** Ends what is being written, and keeps it. */
  end: () => void;
  /** Ends it if the focus went away: to nothing that asks something about it. */
  settle: () => void;
}

/** Whether something is being asked about what is written, in its bar or in a dialog: the writing waits meanwhile. */
const isAsked = (): boolean => (document.activeElement?.closest("[data-in-place-bar]") ?? document.querySelector("dialog[open]")) !== null;

/**
 * What is written on the page where it draws it: a text of a document, or a
 * text that is one field. One thing at a time is written; it is kept when the
 * writing ends, which the focus going elsewhere does.
 */
export function usePageWriting(region: RefObject<HTMLElement | null>): PageWriting {
  const [written, setWritten] = useState<WrittenDocument | null>(null);
  const session = useRef<TextSession | null>(null);
  const field = useRef<PlainWriting | null>(null);
  const findAgain = useRef<DocumentWriting["findAgain"]>(() => undefined);
  /** Whether the pointer is down on the page: what is written ends once it is known what was pressed. */
  const isPressing = useRef(false);

  const end = useCallback(() => {
    session.current?.end();
    field.current?.end();
  }, []);
  const [actions] = useState(() => {
    const isHeld = (): boolean => isPressing.current || isAsked();
    const elementOf = (): HTMLElement | null => session.current?.element ?? field.current?.element ?? null;
    return {
      elementOf,
      textOf: () => (session.current ? session.current.text : field.current?.element ?? null),
      holds: (node: Node): boolean => session.current?.holds(node) ?? field.current?.element.contains(node) ?? false,
      isIn: (article: Element): boolean => session.current?.isIn(article) ?? false,
      goTo: (place: number, start: TextStart): void => session.current?.openAt(place, start),
      settle: (): void => {
        if (!isHeld() && !elementOf()?.contains(document.activeElement)) end();
      },
      writeDocument: ({ place, start, onEnd, ...writing }: DocumentWriting): void => {
        end();
        const next: TextSession = new TextSession({
          ...writing,
          isHeld,
          onState: state => setWritten({ session: next, state }),
          onEnd: (markdown) => {
            session.current = null;
            setWritten(null);
            onEnd({ article: next.article, markdown });
          },
        });
        session.current = next;
        findAgain.current = writing.findAgain;
        next.openAt(place, start);
      },
      writeField: ({ onEnd, ...writing }: Parameters<PageWriting["writeField"]>[0]): void => {
        end();
        field.current = writePlainText({
          ...writing,
          isHeld,
          onEnd: (text) => {
            field.current = null;
            onEnd(text);
          },
        });
      },
    };
  });

  useEffect(() => {
    const page = region.current;
    if (!page) return undefined;
    // The page may be drawn again while a text of it is written, as when a phone is turned: the writing goes on where the text is drawn now.
    const changes = new MutationObserver(() => {
      if (field.current && !field.current.element.isConnected) field.current.end();
      const { current } = session;
      if (!current || current.element.isConnected) return;
      const drawn = findAgain.current();
      if (drawn) current.continueIn(drawn.article, drawn.markdown);
      else current.end();
    });
    changes.observe(page, { childList: true, subtree: true });
    return () => changes.disconnect();
  }, [region]);

  useEffect(() => {
    const page = region.current;
    if (!page) return undefined;
    const listeners = new AbortController();
    const { signal } = listeners;
    const press = (): void => {
      isPressing.current = true;
    };
    // The page is told of the press itself after the pointer is up.
    const release = (): void => {
      window.setTimeout(() => {
        isPressing.current = false;
        actions.settle();
      });
    };
    page.addEventListener("pointerdown", press, { capture: true, signal });
    document.addEventListener("pointerup", release, { capture: true, signal });
    document.addEventListener("pointercancel", release, { capture: true, signal });
    return () => {
      listeners.abort();
      end();
    };
  }, [actions, end, region]);

  return { written, end, ...actions };
}
