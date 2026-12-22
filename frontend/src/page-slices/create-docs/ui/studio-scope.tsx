"use client";

import { createContext, useContext } from "react";
import type { StudioTexts } from "../content";
import type { BlockPlace, PageBlocks } from "../model/arrangement";
import type { ContainerRef } from "../model/containers";
import type { SheetKind } from "../model/editor";
import type { PartRef } from "../model/parts";
import type { Project } from "../model/project";
import type { ControlAction } from "./container-controls";
import type { PartNames } from "./part-title";

/** What is removed where the documentation draws it: a container, or a page made of containers. */
export type DrawnRef = Extract<PartRef, { kind: "container" | "page" }>;
export type ContainerPartRef = Extract<PartRef, { kind: "container" }>;

/** How the editor of a part opens. */
export interface EditOptions {
  /** The documentation the part is read from, when it is not the one drawn yet. */
  from?: Project;
  /** The field the form shows alone. */
  field?: string;
  /** What the editor opens on: the options of the part, unless what it shows is asked for. */
  opensOn?: SheetKind;
}

/**
 * What the controls the studio puts inside the documentation work with: the
 * documentation itself, the words of the studio and what the studio does when
 * one of them is pressed.
 */
export interface StudioScope {
  texts: StudioTexts;
  names: PartNames;
  /** What a page shows, in the order the site draws it. */
  blocksOf: (pageId: number) => PageBlocks;
  /** The pages a container shows one at a time; itself alone when it shows no other. */
  pagesOf: (ref: ContainerRef) => readonly ContainerRef[];
  /** The container being dragged to another place of its page; null when none is. */
  dragged: BlockPlace | null;
  setDragged: (place: BlockPlace | null) => void;
  edit: (ref: PartRef, options?: EditOptions) => void;
  /** Asks before something is removed; a container is taken out of the place its page shows it in. */
  askRemoval: (ref: DrawnRef, place?: BlockPlace) => void;
  /** Lists actions in a dialog at the center of the page, for a bar with no room for them. */
  listActions: (title: string, actions: readonly ControlAction[]) => void;
  duplicateBlock: (place: BlockPlace) => void;
  /** Copies a page of the ones a container shows one at a time, right after it. */
  duplicatePage: (owner: ContainerRef, page: ContainerRef) => void;
  moveBlock: (place: BlockPlace, to: number) => void;
  /** Asks the title of a new page of the ones a container shows one at a time. */
  askSequencePage: (ref: ContainerPartRef) => void;
}

const StudioScopeContext = createContext<StudioScope | null>(null);

export const StudioScopeProvider = StudioScopeContext.Provider;

export function useStudioScope(): StudioScope {
  const scope = useContext(StudioScopeContext);
  if (!scope) throw new Error("A control of the studio has to be inside the studio.");
  return scope;
}
