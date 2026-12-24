"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ContentType, LanguageCode, SourceOrigin } from "@/entities/docs";

/** A container of the page being read, as the page that hosts the documentation is told about it. */
export interface HostedContainer {
  type: ContentType;
  /** The route the container shows now: one of its pages, when it shows several one at a time. */
  routeId: number;
  /** The page it is read in. */
  pageId: number;
  /** What a page made of several containers calls it; absent for a route that is its own page. */
  blockName?: string;
}

/** The list of cards a container shows, the links or the files to download, as the page that hosts the documentation is told about it. */
export interface HostedCardList {
  type: ContentType;
  /** The route whose list it is. */
  routeId: number;
}

/** A card of such a list. */
export interface HostedCard extends HostedCardList {
  /** Its place in the list as the file of the route writes it, from 0: an entry the list leaves out still has its place. */
  position: number;
  /** What the card is called: its title, or else what it opens or gives. */
  name: string;
}

/** What a container that is edited where it is drawn was left with: the text of its program or of its diagram, and where that text is kept. */
export interface HostedSourceEdit {
  type: ContentType;
  routeId: number;
  origin: SourceOrigin;
  source: string;
}

/** An item of the menu, as the page that hosts the documentation is told about it. */
export interface HostedMenuItem {
  title: string;
  /** What the item opens; empty for one that only holds others. */
  pathClick: string;
  /** The type whose menu the row is the heading of; absent for an item of a menu. */
  section?: ContentType;
}

/**
 * What a page that hosts the documentation adds to it: controls of its own
 * above every container, above a page made of several, inside every card of a
 * list and beside every item of the menu, and the language the reader chose.
 * The documentation of a site has no host.
 */
export interface ShellHost {
  /** Controls above a container: the element right before the one of the container, in the same parent. */
  containerControls?: (container: HostedContainer) => ReactNode;
  /** Controls inside a card of the list a container shows. */
  cardControls?: (card: HostedCard) => ReactNode;
  /** Controls under the list of cards of a container, an empty list too. */
  cardListControls?: (list: HostedCardList) => ReactNode;
  /** Controls above a page made of several containers, by the id of the page. */
  pageControls?: (pageId: number) => ReactNode;
  /** Controls beside an item of the menu. */
  menuItemControls?: (item: HostedMenuItem) => ReactNode;
  /**
   * Keeps what a program or a diagram was edited to where it is drawn. With
   * it, every such container whose text has a file to be written back to
   * offers its editor, whatever its route says, and hands the text over when
   * that editor closes.
   */
  onSourceEdit?: (edit: HostedSourceEdit) => void;
  /** Told which page is read, whenever another one is. */
  onPage?: (pageId: number) => void;
  /** Called with the language of the documentation, at first and whenever the reader chooses another. */
  onLanguage?: (language: LanguageCode) => void;
  /**
   * Whether the page shows the theme and the container style the site starts
   * with whenever its settings name another: a host that edits the site sees
   * what it writes.
   */
  followsStartingLook?: boolean;
  /**
   * Whether the menu, which opens over the page, is closed for now: a host
   * that edits what is read needs all of it to be seen. The reader can open it
   * meanwhile, and has it as it was afterwards.
   */
  isMenuAside?: boolean;
  /**
   * The theme to draw for now, in place of the one the reader chose: a host
   * that edits a theme shows it as it is being written. Nothing of the choice
   * of the reader changes, and it is drawn again once no theme is asked for.
   */
  shownThemeId?: string;
}

const ShellHostContext = createContext<ShellHost | null>(null);

export const ShellHostProvider = ShellHostContext.Provider;

/** The host of the documentation, when it has one. */
export function useShellHost(): ShellHost | null {
  return useContext(ShellHostContext);
}
