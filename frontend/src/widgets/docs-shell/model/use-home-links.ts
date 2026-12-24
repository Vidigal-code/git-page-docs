import type { MouseEvent as ReactMouseEvent } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { HomeAction, LanguageCode } from "@/entities/docs";
import { toFullPath } from "@/shared/lib/base-path";
import { buildPageHref } from "./standalone-view";

/** Where an entry of a cover goes, and how it opens: a page of the documentation or a web address. */
export type HomeTarget = Pick<HomeAction, "route" | "url" | "open">;

/** Shows a page of the documentation in place, at the heading of it that is named; false when the page is not one the reader can be shown. */
export type OpenRoute = (routeId: number, headingId?: string) => boolean;

/** What an anchor needs to open a target the way its configuration asks. */
export interface HomeLinkProps {
  href: string;
  target?: "_blank";
  rel?: string;
  onClick?: (event: ReactMouseEvent<HTMLAnchorElement>) => void;
}

/** The anchor of a target; nothing for an entry that goes nowhere. */
export type HomeLinkResolver = (target: HomeTarget) => HomeLinkProps | undefined;

const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/** What tells what a click on a link asks for. */
type LinkClick = Pick<MouseEvent, "button" | "defaultPrevented" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;

/** A click that asks for the link itself, not for a new tab, a new window or a download. */
export function isPlainClick(event: LinkClick): boolean {
  return event.button === 0 && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * Resolves the links of a cover. A page opens in the language of the reader, keeping what
 * the address already says. A `direct` link stays an anchor, so it can still be copied or
 * opened in another tab, and shows its page in place when `openRoute` can; where it cannot,
 * the anchor loads the address.
 */
export function useHomeLinks(language: LanguageCode, openRoute?: OpenRoute): HomeLinkResolver {
  const path = toFullPath(usePathname() ?? "/");
  const searchParams = useSearchParams();
  return ({ route, url, open }) => {
    const href = route === undefined ? url : buildPageHref(path, new URLSearchParams(searchParams?.toString()), { pageId: route, language });
    if (!href) return undefined;
    if (open === "newTab") return { href, ...NEW_TAB };
    if (open !== "direct" || route === undefined || !openRoute) return { href };
    return {
      href,
      onClick: (event) => {
        if (isPlainClick(event) && openRoute(route)) event.preventDefault();
      },
    };
  };
}
