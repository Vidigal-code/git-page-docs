import type { LanguageCode } from "./site";

export type ContainerPageAction = "first" | "previous" | "next" | "last";

/** Where the controls of a container stand in their row. */
export type ContainerAlignment = "left" | "center" | "right";

/** How a control of a container is drawn: its icon alone, or its text. */
export type ContainerControlDisplay = "icon" | "text";

export interface ContainerPaginationOptions {
  enabled?: boolean;
  alignment?: ContainerAlignment;
  placement?: "top" | "bottom" | "both";
  display?: ContainerControlDisplay;
  showCount?: boolean;
  replaceDocumentNavigation?: boolean;
  controls?: Partial<Record<ContainerPageAction, boolean>>;
  labels?: Partial<Record<ContainerPageAction | "pages", string | Record<LanguageCode, string>>>;
  icons?: Partial<Record<ContainerPageAction, string>>;
  iconSize?: string;
}

export interface ContainerPaginationItem {
  routeId: number;
  title?: Record<LanguageCode, string>;
  description?: Record<LanguageCode, string>;
}

export interface ContainerPaginationConfig extends ContainerPaginationOptions {
  items: ContainerPaginationItem[];
}

export interface ContainerPageSelection {
  key: string;
  index: number;
}
