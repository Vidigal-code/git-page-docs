import { useCallback, useEffect, useState } from "react";
import type {
  BrowseItem,
  ContainerPageSelection,
  LanguageCode,
  LoadedAudioContent,
  LoadedDocsData,
  LoadedHtmlContent,
  LoadedMdContent,
  LoadedPage,
  LoadedPdfContent,
  LoadedSourceViewerContent,
  LoadedVideoContent,
} from "@/entities/docs";
import { getPageIndexByPathClick } from "./menu-tree";
import type { BrowseState } from "./content-browse-props";

export type { BrowseItem };

function getMdItems(pages: LoadedPage[]): BrowseItem<LoadedMdContent>[] {
  return pages.flatMap((p, i) => (p.md ? [{ pageIndex: i, content: p.md }] : []));
}

function getHtmlItems(pages: LoadedPage[]): BrowseItem<LoadedHtmlContent>[] {
  return pages.flatMap((p, i) => (p.html ? [{ pageIndex: i, content: p.html }] : []));
}

function getSourceViewerItems(pages: LoadedPage[]): BrowseItem<LoadedSourceViewerContent>[] {
  return pages.flatMap((p, i) => (p.sourceViewer ? [{ pageIndex: i, content: p.sourceViewer }] : []));
}

function getVideoItems(pages: LoadedPage[]): BrowseItem<LoadedVideoContent>[] {
  return pages.flatMap((p, i) => (p.video ? [{ pageIndex: i, content: p.video }] : []));
}

function getAudioItems(pages: LoadedPage[]): BrowseItem<LoadedAudioContent>[] {
  return pages.flatMap((p, i) => (p.audio ? [{ pageIndex: i, content: p.audio }] : []));
}

function getPdfItems(pages: LoadedPage[]): BrowseItem<LoadedPdfContent>[] {
  return pages.flatMap((page, pageIndex) => (page.pdf ? [{ pageIndex, content: page.pdf }] : []));
}

function getBrowseIndexForPage<T>(items: BrowseItem<T>[], pageIndex: number): number {
  // findIndex yields -1 for a page outside the list, which browses from the first item.
  return Math.max(items.findIndex((x) => x.pageIndex === pageIndex), 0);
}

/** Where a page was asked for: `link` is a link of the page being read, in its text, on its cover or as a button. */
export type PageOrigin = "menu" | "linear" | "quick" | "focus" | "breadcrumb" | "link";

export interface OnMenuClickOptions {
  containerPage?: ContainerPageSelection;
  origin?: PageOrigin;
  /** The heading of the page to start at, instead of its top. */
  heading?: string;
}

/** Where a page is asked for by who is reading, whom the menu would be over. */
const ASKED_WITHIN_PAGE: ReadonlySet<PageOrigin | undefined> = new Set<PageOrigin>(["focus", "breadcrumb", "link"]);

interface UseDocsShellNavigationStateArgs {
  data: LoadedDocsData;
  language: LanguageCode;
  setSidebarOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  blockSidebarOpenOnNav?: boolean;
  canNavigateToPathClick?: (pathClick: string) => boolean;
}

export function useDocsShellNavigationState({
  data,
  language: _language,
  setSidebarOpen,
  setMenuOpen,
  blockSidebarOpenOnNav = false,
  canNavigateToPathClick,
}: UseDocsShellNavigationStateArgs) {
  const [pageIndex, setPageIndex] = useState(0);
  const [expandedMenuMap, setExpandedMenuMap] = useState<Record<string, boolean>>({});
  const [mdBrowseIndex, setMdBrowseIndex] = useState(0);
  const [htmlBrowseIndex, setHtmlBrowseIndex] = useState(0);
  const [sourceViewerBrowseIndex, setSourceViewerBrowseIndex] = useState(0);
  const [videoBrowseIndex, setVideoBrowseIndex] = useState(0);
  const [audioBrowseIndex, setAudioBrowseIndex] = useState(0);
  const [pdfBrowseIndex, setPdfBrowseIndex] = useState(0);

  const pages = data.pages ?? [];
  const mdItems = getMdItems(pages);
  const sourceViewerItems = getSourceViewerItems(pages);
  const htmlItems = getHtmlItems(pages);
  const videoItems = getVideoItems(pages);
  const audioItems = getAudioItems(pages);
  const pdfItems = getPdfItems(pages);

  useEffect(() => {
    setMdBrowseIndex(getBrowseIndexForPage(mdItems, pageIndex));
    setSourceViewerBrowseIndex(getBrowseIndexForPage(sourceViewerItems, pageIndex));
    setHtmlBrowseIndex(getBrowseIndexForPage(htmlItems, pageIndex));
    setVideoBrowseIndex(getBrowseIndexForPage(videoItems, pageIndex));
    setAudioBrowseIndex(getBrowseIndexForPage(audioItems, pageIndex));
    setPdfBrowseIndex(getBrowseIndexForPage(pdfItems, pageIndex));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync browse indices when page or items change
  }, [pageIndex, pages.length, mdItems.length, sourceViewerItems.length, htmlItems.length, videoItems.length, audioItems.length, pdfItems.length]);

  function onMenuClick(pathClick: string, ancestorKeys: string[] = [], options: OnMenuClickOptions = {}) {
    if (pathClick && canNavigateToPathClick && !canNavigateToPathClick(pathClick)) {
      setMenuOpen(false);
      return;
    }
    const idx = getPageIndexByPathClick(data, pathClick);
    if (idx >= 0) {
      setPageIndex(idx);
    }
    if (ancestorKeys.length) {
      setExpandedMenuMap((prev) => {
        const nextMap = { ...prev };
        ancestorKeys.forEach((key) => {
          nextMap[key] = true;
        });
        return nextMap;
      });
    }
    const skipSidebarOpen =
      ASKED_WITHIN_PAGE.has(options.origin) ||
      (blockSidebarOpenOnNav && (options.origin === "linear" || options.origin === "quick"));
    if (!skipSidebarOpen) {
      setSidebarOpen(true);
    }
    setMenuOpen(false);
  }

  function toggleNode(nodeKey: string) {
    setExpandedMenuMap((prev) => ({
      ...prev,
      [nodeKey]: !(prev[nodeKey] ?? true),
    }));
  }

  function isNodeExpanded(nodeKey: string): boolean {
    return expandedMenuMap[nodeKey] ?? true;
  }

  const expandAncestors = useCallback((ancestorKeys: string[]) => {
    if (ancestorKeys.length === 0) return;
    setExpandedMenuMap((prev) => {
      const next = { ...prev };
      ancestorKeys.forEach((k) => { next[k] = true; });
      return next;
    });
  }, []);

  const browse: BrowseState = {
    mdBrowseIndex,
    htmlBrowseIndex,
    videoBrowseIndex,
    audioBrowseIndex,
    pdfBrowseIndex,
    setMdBrowseIndex,
    setHtmlBrowseIndex,
    setVideoBrowseIndex,
    setAudioBrowseIndex,
    setPdfBrowseIndex,
    mdItems,
    htmlItems,
    videoItems,
    audioItems,
    pdfItems,
  };

  return {
    pageIndex,
    setPageIndex,
    routeIndex: pageIndex,
    expandedMenuMap,
    onMenuClick,
    toggleNode,
    isNodeExpanded,
    browse,
    sourceViewerBrowseIndex,
    setSourceViewerBrowseIndex,
    sourceViewerItems,
    expandAncestors,
  };
}
