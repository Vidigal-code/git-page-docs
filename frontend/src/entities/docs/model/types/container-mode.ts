import type { ModernStyleSettings } from "./modern-style";

/** The styles the containers of a documentation are drawn in, in the order they are offered. */
export const CONTAINER_MODES = ["classic", "modern"] as const;

export type ContainerMode = (typeof CONTAINER_MODES)[number];

/**
 * The style the containers are drawn in, under `site.containerMode`. A site
 * allows every style unless `allowedModes` names the ones it allows. One that
 * allows a single style is drawn in it and offers no choice; one that allows
 * several starts with `defaultMode`, and its readers choose when `enabled` is
 * true. `modern` holds every measure, color and switch of the Modern style.
 */
export interface ContainerModeOptions {
  enabled?: boolean;
  defaultMode?: ContainerMode;
  allowedModes?: readonly ContainerMode[];
  modern?: ModernStyleSettings;
}
