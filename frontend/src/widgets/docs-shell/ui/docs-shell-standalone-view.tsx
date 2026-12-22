"use client";

import { useId, type CSSProperties } from "react";
import { DEFAULT_HOME_SIDE_MARGIN, type HomeSideMargin, type LoadedDocsData, type LoadedPage } from "@/entities/docs";
import type { BrowseNavigationProps, BrowseState, ContentLabels } from "../model/content-browse-props";
import type { StandaloneType } from "../model/standalone-view";
import { PageContentArea } from "./page-content-area";
import styles from "../docs-shell.module.css";

interface DocsShellStandaloneViewProps {
  /** A content the page has. */
  type: StandaloneType;
  /** The page of the address; nothing while it is still being opened. */
  currentPage: LoadedPage | undefined;
  data: LoadedDocsData;
  language: string;
  isDarkMode: boolean;
  activeThemeId?: string;
  activeThemeMode?: "light" | "dark";
  labels: ContentLabels;
  browse: BrowseState;
  navigation: BrowseNavigationProps;
}

/** The side margin of the view: the one its cover configures, or the default one for any other content. */
function sideMarginOf(type: StandaloneType, page: LoadedPage | undefined, language: string): HomeSideMargin {
  const documents = type === "home" ? page?.home?.documentByLanguage : undefined;
  return (documents?.[language] ?? documents?.en)?.sideMargin ?? DEFAULT_HOME_SIDE_MARGIN;
}

/** The side margin as the values the style sheet builds its padding from. */
function sideMarginStyle({ min, max, fluid }: HomeSideMargin): CSSProperties {
  return { "--standalone-side-min": `${min}px`, "--standalone-side-fluid": `${fluid}vw`, "--standalone-side-max": `${max}px` } as CSSProperties;
}

/**
 * One content of a page, filling the viewport, without the header, the menu
 * or the footer of the documentation. Access rules still apply: the content
 * area renders nothing the reader is not allowed to open.
 */
export function DocsShellStandaloneView({ type, currentPage, data, ...content }: Readonly<DocsShellStandaloneViewProps>) {
  // The view is the page here: a content taller than the screen scrolls it, and may offer the way back to its top.
  const viewId = useId();
  return (
    <main id={viewId} tabIndex={-1} className={styles.standaloneView} style={sideMarginStyle(sideMarginOf(type, currentPage, content.language))} data-testid="standalone-view" data-content-type={type}>
      {currentPage && <PageContentArea {...content} currentPage={currentPage} data={data} contentTypeFilter={type} isUrlFullscreen pageTopId={viewId} />}
    </main>
  );
}
