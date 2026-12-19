import type { ContainerAlignment, ContainerControlDisplay } from "./container-pagination";

/**
 * The button at the end of a container that takes the reader back to the top of
 * the page: `site.containerBackToTop` sets it for every container, and the
 * `backToTop` of a route for the container of that route.
 */
export interface ContainerBackToTopOptions {
  enabled?: boolean;
  /** How many screens tall the page must be for the button to be shown. More than one. */
  minPageHeightViewports?: number;
  /** Where the button stands when no pagination closes the container; with one, it stands beside it. */
  alignment?: ContainerAlignment;
  display?: ContainerControlDisplay;
  /** The name of a react-icons icon, such as `FiArrowUp`. */
  icon?: string;
  /** A CSS size, such as `20px`. */
  iconSize?: string;
}

/**
 * The button of a container that shows it, with every option settled. Its
 * `alignment` is where the end of the container stands: with the pagination
 * that closes it, or else where the button is set.
 */
export type ContainerBackToTopSettings = Required<Omit<ContainerBackToTopOptions, "enabled">>;
