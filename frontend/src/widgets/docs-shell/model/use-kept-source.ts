"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import type { ContentType, SourceOrigin } from "@/entities/docs";
import { useShellHost } from "./shell-host";

/** Takes the text a container was edited to. */
export type SourceKeeper = (source: string) => void;

/**
 * What keeps the text of a container that is edited where it is drawn: the
 * page that hosts the documentation, for a text that has a file to be written
 * back to. Undefined on a site, where what a reader writes is theirs alone.
 */
export function useSourceKeeper(type: ContentType, routeId: number | undefined, origin: SourceOrigin | undefined): SourceKeeper | undefined {
  const keep = useShellHost()?.onSourceEdit;
  return useMemo(() => {
    if (!keep || !origin || routeId === undefined) return undefined;
    return (source: string) => keep({ type, routeId, origin, source });
  }, [keep, origin, routeId, type]);
}

interface EditedSource {
  /** The text as the documentation has it. */
  original: string;
  /** The text as it is now. */
  source: string;
  isEditing: boolean;
  keep?: SourceKeeper;
}

/**
 * Hands the text of a container to what keeps it: when its editor closes, and
 * when the container leaves the page with its editor still open, so that what
 * was written there is not lost. A text that is as it was last handed, or as
 * the documentation has it, is not handed again.
 */
export function useKeptSource(edited: EditedSource): void {
  const latest = useRef(edited);
  const handed = useRef(edited.original);
  const hand = useCallback(() => {
    const { source, keep } = latest.current;
    if (!keep || source === handed.current) return;
    handed.current = source;
    keep(source);
  }, []);

  useEffect(() => {
    const wasEditing = latest.current.isEditing;
    latest.current = edited;
    if (wasEditing && !edited.isEditing) hand();
  });

  useEffect(() => hand, [hand]);
}
