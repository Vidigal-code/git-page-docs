"use client";

import { resolvePageHierarchy, type LoadedDocsData, type LoadedPage } from "@/entities/docs";
import type { BrowseNavigationProps, BrowseState, ContentLabels } from "../model/content-browse-props";
import type { StandaloneType } from "../model/standalone-view";
import { PageContentArea } from "./page-content-area";
import styles from "../docs-shell.module.css";

interface DocsShellStandaloneViewProps {
  type: StandaloneType;
  currentPage: LoadedPage | undefined;
  data: LoadedDocsData;
  language: string;
  isDarkMode: boolean;
  activeThemeId?: string;
  activeThemeMode?: "light" | "dark";
  labels: ContentLabels;
  browse: BrowseState;
  navigation: BrowseNavigationProps;
  /** Shown when the page has no content of the requested type, or the reader may not open it. */
  unavailableLabel: string;
}

/** True when the page has something of `type` to show, as one of its blocks or as its own content. */
function hasContent(page: LoadedPage | undefined, data: LoadedDocsData, type: StandaloneType): boolean {
  if (!page) return false;
  if (page.blocks) return page.blocks.some((block) => block.type === type);
  return resolvePageHierarchy(page, data.config, type).length > 0;
}

/**
 * One content of a page, filling the viewport, without the header, the menu
 * or the footer of the documentation. Access rules still apply: the content
 * area renders nothing the reader is not allowed to open.
 */
export function DocsShellStandaloneView({ type, currentPage, data, unavailableLabel, ...content }: Readonly<DocsShellStandaloneViewProps>) {
  return (
    <main className={styles.standaloneView} data-testid="standalone-view" data-content-type={type}>
      {hasContent(currentPage, data, type)
        ? <PageContentArea {...content} currentPage={currentPage} data={data} contentTypeFilter={type} isUrlFullscreen />
        : <output className={styles.standaloneNotice} data-testid="standalone-unavailable">{unavailableLabel}</output>}
    </main>
  );
}
