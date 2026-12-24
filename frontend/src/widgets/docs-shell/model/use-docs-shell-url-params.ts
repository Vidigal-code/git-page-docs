"use client";

import { useEffect, useMemo } from "react";
import type { LanguageCode, LoadedDocsData } from "@/entities/docs";
import { getCurrentHeadingHash, scrollToHeadingId } from "@/features/route-guide";
import {
  parseFullscreenParams,
  resolveMenuNavigationTarget,
  resolveMenuSelection,
  type FullscreenParams,
} from "./use-docs-shell-url-params.helpers";

export type { FullscreenContentType, FullscreenParams } from "./use-docs-shell-url-params.helpers";

export interface UrlParamsAction {
  type: "navigate";
  pageIndex: number;
  ancestorKeys: string[];
}

const HEADING_SCROLL_DELAY_MS = 100;

function scrollToCurrentHeadingHash(): void {
  const headingId = getCurrentHeadingHash();
  if (!headingId) {
    return;
  }

  window.setTimeout(() => {
    scrollToHeadingId(headingId);
  }, HEADING_SCROLL_DELAY_MS);
}

export interface UseDocsShellUrlParamsOptions {
  searchParams: URLSearchParams;
  data: LoadedDocsData;
  language: LanguageCode;
  pageIndex: number;
  setPageIndex: (idx: number) => void;
  expandAncestors: (keys: string[]) => void;
  canNavigateToPathClick?: (pathClick: string) => boolean;
  onParamsProcessed?: (action: UrlParamsAction | null) => void;
  /** Told what the address asks to show over the whole screen, and that it asks for nothing. */
  onFullscreenRequest?: (params: FullscreenParams | null) => void;
}

export function useDocsShellUrlParams({
  searchParams,
  data,
  language,
  pageIndex,
  setPageIndex,
  expandAncestors,
  canNavigateToPathClick,
  onParamsProcessed,
  onFullscreenRequest,
}: UseDocsShellUrlParamsOptions) {
  const searchParamsKey = useMemo(() => searchParams.toString(), [searchParams]);

  useEffect(() => {
    const hasWindow = typeof window !== "undefined";
    const currentParams = hasWindow ? new URLSearchParams(window.location.search) : searchParams;
    if (onFullscreenRequest) {
      const fullscreen = parseFullscreenParams(currentParams);
      onFullscreenRequest(fullscreen);
      if (fullscreen) return;
    }

    const selection = resolveMenuSelection(data, currentParams);
    if (selection && canNavigateToPathClick && !canNavigateToPathClick(selection.pathClick)) {
      onParamsProcessed?.(null);
      return;
    }

    const target = selection ? resolveMenuNavigationTarget(data, selection, pageIndex) : null;
    if (target) {
      setPageIndex(target.pageIndex);
      expandAncestors(target.ancestorKeys);
      onParamsProcessed?.({ type: "navigate", ...target });
    }

    if (hasWindow) {
      scrollToCurrentHeadingHash();
    }

    onParamsProcessed?.(null);
  }, [
    searchParams,
    searchParamsKey,
    data,
    language,
    pageIndex,
    setPageIndex,
    expandAncestors,
    canNavigateToPathClick,
    onParamsProcessed,
    onFullscreenRequest,
  ]);
}
