import type { CardButton, CardListDocument } from "./card-button";

/** Where a link opens: in a tab of its own, or in place of the documentation. */
export const LINK_TARGETS = ["newTab", "sameTab"] as const;
export type LinkTarget = (typeof LINK_TARGETS)[number];

/** One link, with what is said about it. */
export interface LinkItem {
  title?: string;
  description?: string;
  /** Address the link leads to: always an http or https one. */
  url: string;
  target: LinkTarget;
  button: CardButton;
}

/** The links of one route, ready for the container. */
export type LinksDocument = CardListDocument<LinkItem>;
