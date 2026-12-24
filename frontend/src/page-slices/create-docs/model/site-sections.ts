import { compactSiteIcons } from "@gitpagedocs/tools/config-format";
import { SITE_CONFIG_DEFAULTS } from "@/entities/docs";
import type { FieldPath } from "./form";
import { StudioError, isJsonObject, type JsonObject } from "./project";

/** The parts the settings of a site are edited in, besides all of them at once. */
export const SITE_SECTIONS = ["header", "footer", "navigation", "appearance"] as const;
export type SiteSection = (typeof SITE_SECTIONS)[number];

/** Where a site keeps the icons of everything it draws, by the name of each. */
const ICONS = "icons";

/** What a part of the settings is made of: settings of the site, and icons among the ones it keeps. */
interface SectionParts {
  keys: readonly string[];
  icons: readonly string[];
}

const SECTION_PARTS: Readonly<Record<SiteSection, SectionParts>> = {
  header: {
    keys: ["name", "headerName", "iconPath", "projectLink", "hideThemeSelector", "defaultLanguage", "headerControls", "focusMode"],
    icons: [
      "imageMenuHeader", "projectLink", "previewProjectLink", "versionLinks", "infoHeaderMenu", "jsonContext", "audioPlay", "audioPause", "focusMode", "quickNavigation",
      "languageSelector", "themeSelector", "containerModeSelector", "versionSelector", "backgroundAnimationPause", "backgroundAnimationResume",
    ],
  },
  footer: {
    keys: ["footerEnabled", "footerLinkName", "footerLinkUrl", "footerDateMode", "footerDateCustom"],
    icons: [],
  },
  navigation: {
    keys: [
      "activeNavigation", "nestedMenusEnabled", "documentNavigation", "backToTop", "containerActions", "containerButtons", "containerPagination", "containerBackToTop",
      "routeGuide", "routeGuideBrandPositionDefault", "routeGuideBrandAlignmentDefault", "routeGuideBrandContainerTopDefault", "tocScrollMaxHeightDesktop", "tocScrollMaxHeightMobile",
    ],
    icons: [
      "navMenuOpen", "navMenuClose", "navMenuMobileOpen", "navMenuMobileClose", "navMenuBlockActive", "navMenuBlockInactive",
      "sidebarCollapse", "sidebarExpand", "documentPrevious", "documentNext",
    ],
  },
  appearance: {
    keys: ["defaultTheme", "defaultThemeMode", "containerMode", "backgroundEffects", "markdownMarkers"],
    icons: [],
  },
};

/**
 * The settings every site starts with, as a configuration file writes them:
 * the icons in one group, each by its name.
 */
export function writtenSiteDefaults(): JsonObject {
  const written: unknown = compactSiteIcons(SITE_CONFIG_DEFAULTS);
  return isJsonObject(written) ? written : {};
}

/** Where each setting and each icon of a part is, in the settings of a site. */
export function sectionPaths(section: SiteSection): FieldPath[] {
  const { keys, icons } = SECTION_PARTS[section];
  return [...keys.map((key): FieldPath => [key]), ...icons.map((icon): FieldPath => [ICONS, icon])];
}

/** The entries of an object under the names given, in the order of the names. */
function picked(value: JsonObject, names: readonly string[]): JsonObject {
  return Object.fromEntries(names.filter(name => Object.hasOwn(value, name)).map(name => [name, value[name]]));
}

/** The settings of a part alone, as the site keeps them: its icons among the icons, as they are in the site. */
export function sectionOf(site: JsonObject, section: SiteSection): JsonObject {
  const { keys, icons } = SECTION_PARTS[section];
  const ownIcons = isJsonObject(site[ICONS]) ? picked(site[ICONS], icons) : {};
  return { ...picked(site, keys), ...(Object.keys(ownIcons).length > 0 ? { [ICONS]: ownIcons } : {}) };
}

/**
 * An object with what a part owns as it was edited: an entry the part no
 * longer has is taken out, and anything else the edit names is written too.
 * Everything keeps the place it had.
 */
function withOwned(current: JsonObject, owned: readonly string[], edited: JsonObject): JsonObject {
  const kept = Object.entries(current).filter(([key]) => !owned.includes(key) || Object.hasOwn(edited, key));
  return { ...Object.fromEntries(kept), ...edited };
}

/** The settings of a site with one part as it was edited; every other setting, and every other icon, is as it was. */
export function withSection(site: JsonObject, section: SiteSection, value: JsonObject): JsonObject {
  const { keys, icons } = SECTION_PARTS[section];
  const { [ICONS]: editedIcons = {}, ...settings } = value;
  if (!isJsonObject(editedIcons)) throw new StudioError("invalidValue", ICONS);
  const next = withOwned(site, keys, settings);
  const nextIcons = withOwned(isJsonObject(site[ICONS]) ? site[ICONS] : {}, icons, editedIcons);
  const hasIcons = Object.hasOwn(site, ICONS) || Object.keys(nextIcons).length > 0;
  return hasIcons ? { ...next, [ICONS]: nextIcons } : next;
}
