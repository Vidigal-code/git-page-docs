import { useCallback, type RefCallback } from "react";
import type { LanguageCode } from "@/entities/docs";
import { headingOfHash } from "@/features/route-guide";
import { LANGUAGE_URL_PARAM, PAGE_URL_PARAM } from "@/shared/config/constants";
import { completeAddress } from "./standalone-view";
import { isPlainClick, type OpenRoute } from "./use-home-links";

/** A link of a text to a page of the documentation, as the text is loaded with it: only what tells the page. */
const PAGE_LINK = `[data-markdown] a[href^="?"]:not([target])`;
/** A text its author is writing: its links are the ones they write. */
const WRITTEN = "[contenteditable]";

const pageLinkOf = ({ target }: Event): HTMLAnchorElement | null => (target instanceof Element ? target.closest<HTMLAnchorElement>(PAGE_LINK) : null);

/** Completes the address of a link its reader is about to use, whichever way they open it. */
function complete(event: Event): void {
  const link = pageLinkOf(event);
  if (link && !link.closest(WRITTEN)) link.setAttribute("href", completeAddress(link, new URLSearchParams(window.location.search)));
}

/**
 * Shows in place the pages the links of the texts of an element lead to, at
 * the heading they name. A link stays an address: one that asks for another
 * tab, for another language or for a page the reader cannot be shown is
 * followed by it. The element is the one it is given to as its `ref`.
 */
export function usePageLinks(language: LanguageCode, openRoute: OpenRoute): RefCallback<HTMLElement> {
  return useCallback((root: HTMLElement | null) => {
    const listening = new AbortController();
    const { signal } = listening;
    const follow = (event: MouseEvent): void => {
      const link = isPlainClick(event) ? pageLinkOf(event) : null;
      if (!link) return;
      const query = new URLSearchParams(link.search);
      const page = query.get(PAGE_URL_PARAM);
      if (page === null || query.get(LANGUAGE_URL_PARAM) !== language) return;
      if (openRoute(Number(page), headingOfHash(link.hash) || undefined)) event.preventDefault();
    };
    root?.addEventListener("pointerdown", complete, { signal });
    root?.addEventListener("focusin", complete, { signal });
    root?.addEventListener("click", follow, { signal });
    return () => listening.abort();
  }, [language, openRoute]);
}
