import type { CSSProperties } from "react";
import { CONTAINER_MODES, modernLayout, toModernCssVars, type ContainerMode, type RouteGuideAlignment, type SiteConfig } from "@/entities/docs";
import { replaceAddress } from "@/shared/lib/replace-address";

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
  return (CONTAINER_MODES as readonly unknown[]).includes(value);
}

/**
 * The styles a site allows, in the order they are offered: the ones it names
 * in `allowedModes`, or every style when it names none there is.
 */
export function allowedContainerModes(settings: SiteConfig["containerMode"]): readonly ContainerMode[] {
  // The settings are what a site wrote: the list may be anything.
  const named: unknown = settings?.allowedModes;
  const allowed = Array.isArray(named) ? CONTAINER_MODES.filter(mode => named.includes(mode)) : [];
  return allowed.length > 0 ? allowed : CONTAINER_MODES;
}

/** The style a visit starts with: the one the site names when it allows it, or else the first it allows. */
export function startingContainerMode(settings: SiteConfig["containerMode"]): ContainerMode {
  const allowed = allowedContainerModes(settings);
  return allowed.find(mode => mode === settings?.defaultMode) ?? allowed[0];
}

/** Whether the readers of a site choose its style: the site lets them, and allows more than one. */
export function offersContainerModeChoice(settings: SiteConfig["containerMode"]): boolean {
  return settings?.enabled === true && allowedContainerModes(settings).length > 1;
}

/**
 * The style a page is drawn in: the one its address asks for when its readers
 * choose and the site allows it, or else the one a visit starts with.
 */
export function resolveContainerMode(settings: SiteConfig["containerMode"], params: URLSearchParams): ContainerMode {
  const requested = params.get(PARAM);
  const chosen = offersContainerModeChoice(settings) ? allowedContainerModes(settings).find(mode => mode === requested) : undefined;
  return chosen ?? startingContainerMode(settings);
}

export function selectContainerMode(value: string): void {
  if (!isContainerMode(value)) return;
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, value);
  replaceAddress(url);
}
