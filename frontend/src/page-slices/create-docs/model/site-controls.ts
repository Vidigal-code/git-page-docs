import { HEADER_CONTROLS, type HeaderControl } from "@/entities/docs";
import { valueAt } from "./form";
import { isJsonObject, type JsonObject, type JsonValue } from "./project";
import type { SiteSection } from "./site-sections";

/** Where a site keeps which controls its header draws, each by its name. */
export const HEADER_CONTROLS_KEY = "headerControls";
/** Where a site keeps the icons of everything it draws, and where each says which icon it is. */
const ICONS = "icons";
const ICON_TAG = "tag";

/** What a part of the site draws besides the controls of its header, by the name its text is kept under. */
const OWN_CONTROLS = [
  "brand", "audioPause", "focusMode", "backToTop", "containerBackToTop", "containerPagination", "routeGuide", "nestedMenus", "menuOpen", "menuClose",
  "mobileMenuOpen", "mobileMenuClose", "menuCollapse", "menuExpand", "previousDocument", "nextDocument",
] as const;

export type SiteControlId = HeaderControl | (typeof OWN_CONTROLS)[number];

/** Something a part of the site draws, which its user turns on or off and gives another icon. */
export interface SiteControl {
  id: SiteControlId;
  /** Where the switch that draws it is, in the settings of its part; left out for what is always drawn. */
  flag?: readonly string[];
  /** The icon it is drawn with, among the icons of the site; left out for what has no icon to choose. */
  icon?: string;
}

/** The icon each control of a header is drawn with; the switch between light and dark draws its own. */
const HEADER_ICONS: Readonly<Partial<Record<HeaderControl, string>>> = {
  projectLink: "projectLink",
  versionLinks: "versionLinks",
  info: "infoHeaderMenu",
  preview: "previewProjectLink",
  jsonContext: "jsonContext",
  audioPlayer: "audioPlay",
  quickNavigation: "quickNavigation",
  versionSelector: "versionSelector",
  languageSelector: "languageSelector",
  containerModeSelector: "containerModeSelector",
  themeSelector: "themeSelector",
};

const headerControl = (id: HeaderControl): SiteControl => ({ id, flag: [HEADER_CONTROLS_KEY, id], icon: HEADER_ICONS[id] });

/** What the header draws right after one of its controls, and keeps no switch for among them. */
const AFTER_HEADER_CONTROL: Readonly<Partial<Record<HeaderControl, readonly SiteControl[]>>> = {
  audioPlayer: [
    { id: "audioPause", icon: "audioPause" },
    // The button is the only way into the focus mode, which is turned off where its other options are.
    { id: "focusMode", flag: ["focusMode", "enabled"], icon: "focusMode" },
  ],
};

/** What each part of the site draws, in the order the site draws it. A part with nothing of the kind has no list. */
const CONTROLS: Readonly<Partial<Record<SiteSection, readonly SiteControl[]>>> = {
  header: [
    { id: "brand", icon: "imageMenuHeader" },
    ...HEADER_CONTROLS.flatMap((id): SiteControl[] => [headerControl(id), ...(AFTER_HEADER_CONTROL[id] ?? [])]),
  ],
  navigation: [
    { id: "menuOpen", icon: "navMenuOpen" },
    { id: "menuClose", icon: "navMenuClose" },
    { id: "mobileMenuOpen", icon: "navMenuMobileOpen" },
    { id: "mobileMenuClose", icon: "navMenuMobileClose" },
    { id: "menuCollapse", icon: "sidebarCollapse" },
    { id: "menuExpand", icon: "sidebarExpand" },
    { id: "nestedMenus", flag: ["nestedMenusEnabled"] },
    { id: "routeGuide", flag: ["routeGuide"] },
    { id: "previousDocument", icon: "documentPrevious" },
    { id: "nextDocument", icon: "documentNext" },
    { id: "containerPagination", flag: ["containerPagination", "enabled"] },
    { id: "backToTop", flag: ["backToTop", "enabled"] },
    { id: "containerBackToTop", flag: ["containerBackToTop", "enabled"] },
  ],
};

const NO_CONTROLS: readonly SiteControl[] = [];

/** What a part of the site draws that is turned on or off, or given another icon; nothing for a part with no such thing. */
export const controlsOf = (section: SiteSection | undefined): readonly SiteControl[] => (section ? CONTROLS[section] ?? NO_CONTROLS : NO_CONTROLS);

const iconPath = (icon: string): readonly string[] => [ICONS, icon, ICON_TAG];

/** What a setting says: as the part writes it, or as a site starts with it. */
function settingOf(settings: JsonValue, defaults: JsonObject, path: readonly string[]): JsonValue | undefined {
  return valueAt(settings, path) ?? valueAt(defaults, path);
}

/** Whether a control is drawn: always, unless its switch is off. */
export function isControlOn(control: SiteControl, settings: JsonValue, defaults: JsonObject): boolean {
  return control.flag === undefined || settingOf(settings, defaults, control.flag) !== false;
}

/** The icon a control is drawn with; empty for a control with no icon to choose. */
export function controlIcon(control: SiteControl, settings: JsonValue, defaults: JsonObject): string {
  const tag = control.icon === undefined ? undefined : settingOf(settings, defaults, iconPath(control.icon));
  return typeof tag === "string" ? tag : "";
}

/** The settings with a value at a path; a group the settings have not yet is made on the way. */
function withSetting(settings: JsonValue | undefined, path: readonly string[], value: JsonValue): JsonObject {
  const [key, ...rest] = path;
  const held = isJsonObject(settings) ? settings : {};
  return { ...held, [key]: rest.length === 0 ? value : withSetting(held[key], rest, value) };
}

/** The settings of a part with a control turned on or off. */
export function withControl(settings: JsonValue, control: SiteControl, isOn: boolean): JsonValue {
  return control.flag ? withSetting(settings, control.flag, isOn) : settings;
}

/** The settings of a part with another icon for a control. */
export function withControlIcon(settings: JsonValue, control: SiteControl, tag: string): JsonValue {
  return control.icon === undefined ? settings : withSetting(settings, iconPath(control.icon), tag);
}
