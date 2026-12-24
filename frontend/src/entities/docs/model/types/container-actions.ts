import type { ContainerAlignment } from "./container-pagination";

/** What the bar above the content of a container offers: a container shows the ones it can do. */
export const CONTAINER_ACTIONS = ["copy", "download", "openAlone", "fullscreen"] as const;
export type ContainerAction = (typeof CONTAINER_ACTIONS)[number];

/** What has an icon there: each action, and the copy once it was made. */
export type ContainerActionIcon = ContainerAction | "copied";

/**
 * The bar above the content of a container: `site.containerActions` sets it
 * for every container, and the `actions` of a route for the container of that
 * route.
 */
export interface ContainerActionsOptions {
  /** Where the actions stand above the content. */
  alignment?: ContainerAlignment;
  /** The actions a container offers, each by its name; `false` leaves one out. */
  controls?: Partial<Record<ContainerAction, boolean>>;
  /** The names of the react-icons icons they are drawn with, such as `FiCopy`. */
  icons?: Partial<Record<ContainerActionIcon, string>>;
  /** A CSS size, such as `20px`. */
  iconSize?: string;
}

/** The bar of a container, with every option settled. */
export interface ContainerActionsSettings {
  alignment: ContainerAlignment;
  controls: Record<ContainerAction, boolean>;
  icons: Record<ContainerActionIcon, string>;
  iconSize: string;
}
