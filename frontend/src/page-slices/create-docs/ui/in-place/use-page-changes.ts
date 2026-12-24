"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sameProject, type Project } from "../../model/project";
import { useSpacedDraft } from "../use-spaced-draft";

/** Something that makes the documentation another one. */
export type PageChange = (files: Project) => Project;

/** How what is done on the page changes the documentation. */
export interface PageChanges {
  /** The documentation with every change that was made, the last one too, which the page may still have to draw. */
  latest: () => Project;
  /** Makes a change, as one step that can be undone. What cannot be done is reported, and changes nothing. */
  keep: (change: PageChange) => void;
  /** Draws the page with a change that is still being made; null draws it as the documentation is. */
  draft: (change: PageChange | null) => void;
}

export interface PageChangesOptions {
  /** The documentation as it is kept. */
  files: Project;
  /** Keeps another documentation in its place. What it throws is why it cannot be kept. */
  apply: (next: Project) => void;
  /** Draws the page with a documentation that is not kept; null draws the one that is. */
  preview: (next: Project | null) => void;
  report: (reason: unknown) => void;
}

const nothing = (): void => undefined;

/** The changes made on the page: each is made to what the one before it left, however soon it comes. */
export function usePageChanges(options: PageChangesOptions): PageChanges {
  const { files } = options;
  const source = useRef(options);
  const latest = useRef(files);
  /** Calls off the drawing that was asked for and not made yet. */
  const cancel = useRef(nothing);
  const spaced = useSpacedDraft();
  useLayoutEffect(() => {
    source.current = options;
  });
  useLayoutEffect(() => {
    latest.current = files;
  }, [files]);
  useEffect(() => () => cancel.current(), []);

  const [changes] = useState((): PageChanges => {
    const attempt = (change: PageChange, take: (next: Project) => void): void => {
      try {
        take(change(latest.current));
      } catch (reason) {
        source.current.report(reason);
      }
    };
    const leaveDraft = (): void => {
      cancel.current();
      source.current.preview(null);
    };
    return {
      latest: () => latest.current,
      keep: (change) => {
        leaveDraft();
        attempt(change, (next) => {
          if (sameProject(next, latest.current)) return;
          source.current.apply(next);
          latest.current = next;
        });
      },
      draft: (change) => {
        if (!change) {
          leaveDraft();
          return;
        }
        cancel.current();
        cancel.current = spaced(() => attempt(change, next => source.current.preview(next)));
      },
    };
  });
  return changes;
}
