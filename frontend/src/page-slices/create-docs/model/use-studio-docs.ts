"use client";

import { startTransition, useEffect, useState } from "react";
import { loadMemoryDocsData, type LoadedDocsData, type LoadedLayouts } from "@/entities/docs";
import { createFileAddresses } from "./file-addresses";
import { editableMarkdown } from "./in-place/editable-markdown";
import { createPageDrawing } from "./page-drawing";
import type { Project } from "./project";

export interface StudioDocs {
  /** The documentation as it is drawn: null when it cannot be read, undefined until it is read for the first time. */
  data: LoadedDocsData | null | undefined;
  /** The project that is drawn: the one before a change until the change is drawn, and none until one is read. */
  drawn?: Project;
  /** Why it could not be read. */
  problem?: unknown;
}

/** What is drawn, and what is done once the page has it. */
interface DrawnDocs extends StudioDocs {
  onDrawn?: () => void;
}

/** Where a document with no text yet is drawn, for the first one to be written there. */
const BLANK_TEXT = "<p data-blank></p>";

/** A document as the site draws it, where each text also says its place in the file: it is written where it is drawn. */
function renderMarkdown(markdown: string): string {
  const { html, blocks } = editableMarkdown(markdown);
  return blocks.length > 0 ? html : `${html}${BLANK_TEXT}`;
}

/**
 * The documentation a project draws, read again whenever the project changes.
 * What was drawn stays until the new one is ready, so the page never empties
 * between two changes, and is replaced a part at a time: who goes on writing
 * or dragging does not wait for it. Every file the documentation shows by its
 * address, a picture or a file to download, is shown as the project has it.
 */
export function useStudioDocs(files: Project | null, layouts: LoadedLayouts): StudioDocs {
  const [docs, setDocs] = useState<DrawnDocs>({ data: undefined });
  const [addresses] = useState(createFileAddresses);
  const [drawing] = useState(() => createPageDrawing(startTransition));

  useEffect(() => () => addresses.dispose(), [addresses]);

  useEffect(() => {
    if (!files) return undefined;
    let isCurrent = true;
    const show = (next: StudioDocs): void => {
      if (!isCurrent) return;
      // Overtaken before the page has it, it leaves the addresses to the reading that comes after it.
      const onDrawn = (): void => {
        if (isCurrent) addresses.settle(files);
      };
      drawing.draw(() => setDocs({ ...next, onDrawn }));
    };
    loadMemoryDocsData({
      readFile: (path) => {
        const body = files[path];
        return typeof body === "string" ? body : null;
      },
      layouts,
      // A reading that was overtaken asks for no address: the addresses are those of what is read now.
      fileAddress: path => (isCurrent && Object.hasOwn(files, path) ? addresses.of(path, files[path]) : undefined),
      renderMarkdown,
    }).then(data => show({ data, drawn: files }), (reason: unknown) => show({ data: null, problem: reason }));
    return () => {
      isCurrent = false;
    };
  }, [files, layouts, addresses, drawing]);

  useEffect(() => {
    drawing.onDrawn();
    docs.onDrawn?.();
  }, [docs, drawing]);

  return docs;
}
