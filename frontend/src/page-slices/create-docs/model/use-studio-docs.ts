"use client";

import { useEffect, useState } from "react";
import { loadMemoryDocsData, type LoadedDocsData, type LoadedLayouts } from "@/entities/docs";
import { createFileAddresses } from "./file-addresses";
import type { Project } from "./project";

export interface StudioDocs {
  /** The documentation as it is drawn: null when it cannot be read, undefined until it is read for the first time. */
  data: LoadedDocsData | null | undefined;
  /** The project that is drawn: the one before a change until the change is drawn, and none until one is read. */
  drawn?: Project;
  /** Why it could not be read. */
  problem?: unknown;
}

/**
 * The documentation a project draws, read again whenever the project changes.
 * What was drawn stays until the new one is ready, so the page never empties
 * between two changes. Every file the documentation shows by its address, a
 * picture or a file to download, is shown as the project has it.
 */
export function useStudioDocs(files: Project | null, layouts: LoadedLayouts): StudioDocs {
  const [docs, setDocs] = useState<StudioDocs>({ data: undefined });
  const [addresses] = useState(createFileAddresses);

  useEffect(() => () => addresses.dispose(), [addresses]);

  useEffect(() => {
    if (!files) return undefined;
    let isCurrent = true;
    const show = (next: StudioDocs): void => {
      if (!isCurrent) return;
      setDocs(next);
      addresses.settle(files);
    };
    loadMemoryDocsData({
      readFile: (path) => {
        const body = files[path];
        return typeof body === "string" ? body : null;
      },
      layouts,
      // A reading that was overtaken asks for no address: the addresses are those of what is read now.
      fileAddress: path => (isCurrent && Object.hasOwn(files, path) ? addresses.of(path, files[path]) : undefined),
    }).then(data => show({ data, drawn: files }), (reason: unknown) => show({ data: null, problem: reason }));
    return () => {
      isCurrent = false;
    };
  }, [files, layouts, addresses]);

  return docs;
}
