import type { CSSProperties } from "react";
import { modernLayout, toModernCssVars, type ContainerMode, type RouteGuideAlignment, type SiteConfig } from "@/entities/docs";

const PARAM = "containerMode";

/** What a container style adds to the page besides the theme. */
export interface ContainerModeLook {
  /** The variables its stylesheets read. */
  cssVars: CSSProperties;
  /** On a wide screen the menu stands beside the page instead of floating over it. */
  menuDocked: boolean;
  /** The menu is open until the reader closes it. */
  menuOpenByDefault: boolean;
  /** Where the entries of a guide stand when neither its route nor the site says; left to the page when the style names no side. */
  guideAlignment?: RouteGuideAlignment;
}

const CLASSIC_LOOK: ContainerModeLook = { cssVars: {}, menuDocked: false, menuOpenByDefault: false };

/**
 * The look of a style. The Classic one is the page as the theme draws it; the
 * Modern one is drawn with the settings of `containerMode.modern`. A menu that
 * floats over the page starts closed: open, it would cover what is read.
 */
export function containerModeLook(settings: SiteConfig["containerMode"], mode: ContainerMode): ContainerModeLook {
  if (mode !== "modern") return CLASSIC_LOOK;
  const layout = modernLayout(settings?.modern);
  return {
    cssVars: toModernCssVars(settings?.modern),
    menuDocked: layout.menuDocked,
    menuOpenByDefault: layout.menuDocked && layout.menuOpenOnLoad,
    guideAlignment: layout.guideAlignment,
  };
}

function isContainerMode(value: unknown): value is ContainerMode {
  return value === "classic" || value === "modern";
}

/** The style a visit starts with: the one the site names, or else the Classic one. */
export function startingContainerMode(settings: SiteConfig["containerMode"]): ContainerMode {
  return isContainerMode(settings?.defaultMode) ? settings.defaultMode : "classic";
}

export function resolveContainerMode(settings: SiteConfig["containerMode"], params: URLSearchParams): ContainerMode {
  const requested = params.get(PARAM);
  if (settings?.enabled === true && isContainerMode(requested)) return requested;
  return startingContainerMode(settings);
}

export function selectContainerMode(value: string): void {
  if (!isContainerMode(value)) return;
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, value);
  window.history.replaceState(null, "", url);
}
