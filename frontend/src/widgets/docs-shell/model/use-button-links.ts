import type { LanguageCode, ResolvedContainerButton } from "@/entities/docs";
import { goToHeading } from "@/features/route-guide";
import { isPlainClick, useHomeLinks, type HomeLinkProps, type OpenRoute } from "./use-home-links";

/** What a button of a container leads to, and how it opens it. */
type ButtonTarget = Pick<ResolvedContainerButton, "route" | "anchor" | "url" | "open">;

/**
 * The anchor of each button of a container: to a page of the documentation, to
 * a heading of it or of the page being read, or to an address. One that opens
 * in place goes there without loading anything, and keeps the address of what
 * it opens for whoever copies it or asks for another tab.
 */
export function useButtonLinks(language: LanguageCode, openRoute?: OpenRoute): (target: ButtonTarget) => HomeLinkProps | undefined {
  const linkOf = useHomeLinks(language, openRoute);
  return ({ route, anchor, url, open }) => {
    // What is shown inside the page has an address all the same, which opens on its own.
    const link = route === undefined && url === undefined
      ? { href: "", ...(open === "newTab" && { target: "_blank" as const, rel: "noopener noreferrer" }) }
      : linkOf({ route, url, open: open === "inPage" ? "newTab" : open });
    if (!link || anchor === undefined || url !== undefined) return link;
    const href = `${link.href}#${encodeURIComponent(anchor)}`;
    if (open !== "direct") return { ...link, href };
    return {
      href,
      onClick: (event) => {
        if (!isPlainClick(event)) return;
        // A page the documentation cannot show in place is loaded by its address, heading and all.
        if (route !== undefined && !openRoute?.(route, anchor)) return;
        event.preventDefault();
        if (route === undefined) goToHeading(anchor);
      },
    };
  };
}
