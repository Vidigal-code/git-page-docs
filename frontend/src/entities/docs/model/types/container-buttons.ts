import type { ContainerAlignment } from "./container-pagination";
import type { HomeActionStyle } from "./home";
import type { LanguageCode } from "./site";

/**
 * How a button of a container opens what it leads to. `direct` shows a page of
 * the documentation in place, or goes to a heading; `sameTab` loads the address
 * in the tab; `newTab` opens another tab; `inPage` shows the page of an address
 * right under the button.
 */
export const CONTAINER_BUTTON_OPENS = ["direct", "sameTab", "newTab", "inPage"] as const;
export type ContainerButtonOpen = (typeof CONTAINER_BUTTON_OPENS)[number];

/** The side of its text the icon of a button stands at. */
export const CONTAINER_BUTTON_ICON_POSITIONS = ["start", "end"] as const;
export type ContainerButtonIconPosition = (typeof CONTAINER_BUTTON_ICON_POSITIONS)[number];

/** Where the buttons of a container stand: above what it shows, under it, or in both places. */
export const CONTAINER_BUTTON_PLACEMENTS = ["top", "bottom", "both"] as const;
export type ContainerButtonPlacement = (typeof CONTAINER_BUTTON_PLACEMENTS)[number];

/** A text written once for every language, or once for each. */
export type ContainerButtonText = string | Record<LanguageCode, string>;

/** A button the author of a page puts on a container: it leads to a page of the documentation, to a heading or to an address. */
export interface ContainerButton {
  /** `false` keeps the button written and leaves it out of the page. */
  enabled?: boolean;
  label?: ContainerButtonText;
  /** The name of a react-icons icon, such as `FiZap`. A button with an icon and no text is named by where it leads. */
  icon?: string;
  iconPosition?: ContainerButtonIconPosition;
  style?: HomeActionStyle;
  open?: ContainerButtonOpen;
  /** The id of the page of the documentation it opens. */
  route?: number;
  /** The id of a heading, of the page it opens or else of the page it is on. */
  anchor?: ContainerButtonText;
  /** The address it opens, when it is not a page of the documentation. */
  url?: ContainerButtonText;
}

/** Where the buttons of every container stand, and whether a site shows them: `site.containerButtons`. */
export interface ContainerButtonsDefaults {
  enabled?: boolean;
  alignment?: ContainerAlignment;
  placement?: ContainerButtonPlacement;
}

/** The buttons of the container of a route: the `buttons` of that route. */
export interface ContainerButtonsOptions extends ContainerButtonsDefaults {
  items?: ContainerButton[];
}

/** A button as a language draws it. */
export interface ResolvedContainerButton {
  /** Its place in the list its author wrote, from 0: one the page leaves out still has its place. */
  position: number;
  label?: string;
  icon?: string;
  iconPosition: ContainerButtonIconPosition;
  style: HomeActionStyle;
  open: ContainerButtonOpen;
  route?: number;
  anchor?: string;
  url?: string;
}

/** The buttons of a container that shows some, with every option settled. */
export interface ContainerButtonsSettings {
  alignment: ContainerAlignment;
  placement: ContainerButtonPlacement;
  items: ResolvedContainerButton[];
  /** What is wrong with the ones that were left out, for the author of the page. */
  issues: string[];
}
