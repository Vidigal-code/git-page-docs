"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ContentType, LanguageCode } from "@/entities/docs";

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
 * above every container, above a page made of several and beside every item
 * of the menu, and the language the reader chose. The documentation of a site
 * has no host.
 */
export interface ShellHost {
  containerControls?: (container: HostedContainer) => ReactNode;
  /** Controls above a page made of several containers, by the id of the page. */
  pageControls?: (pageId: number) => ReactNode;
  /** Controls beside an item of the menu. */
  menuItemControls?: (item: HostedMenuItem) => ReactNode;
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
}

const ShellHostContext = createContext<ShellHost | null>(null);

export const ShellHostProvider = ShellHostContext.Provider;

/** The host of the documentation, when it has one. */
export function useShellHost(): ShellHost | null {
  return useContext(ShellHostContext);
}
