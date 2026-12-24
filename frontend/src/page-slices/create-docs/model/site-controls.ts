import { CONTAINER_ACTIONS, HEADER_CONTROLS, type ContainerAction, type ContainerPageAction, type HeaderControl } from "@/entities/docs";
import { valueAt, withSettingAt, type FieldPath } from "./form";
import type { JsonObject, JsonValue } from "./project";
import type { SiteSection } from "./site-sections";

/** Where a site keeps which controls its header draws, each by its name. */
export const HEADER_CONTROLS_KEY = "headerControls";
/** Where a site keeps the icons of everything it draws, and where each says which icon it is. */
const ICONS = "icons";
const ICON_TAG = "tag";

/** What a part of the site draws besides the controls of its header, by the name its text is kept under. */
const OWN_CONTROLS = [
  "brand", "audioPause", "focusMode", "backToTop", "containerBackToTop", "containerPagination", "routeGuide", "nestedMenus", "menuOpen", "menuClose",
  "mobileMenuOpen", "mobileMenuClose", "menuCollapse", "menuExpand", "documentNavigation", "previousDocument", "nextDocument", "containerButtons",
  "copyAction", "downloadAction", "openAloneAction", "fullscreenAction", "firstPage", "previousPage", "nextPage", "lastPage",
] as const;

export type SiteControlId = HeaderControl | (typeof OWN_CONTROLS)[number];

/** Something a part of the site draws, which its user turns on or off and gives another icon. */
export interface SiteControl {
  id: SiteControlId;
  /** Where the switch that draws it is, in the settings of its part; left out for what is always drawn. */
  flag?: FieldPath;
  /** Where the name of the icon it is drawn with is, there too; left out for what has no icon to choose. */
  icon?: FieldPath;
}

/** Where the drawing of one of the icons of the site is named. */
const siteIcon = (name: string): FieldPath => [ICONS, name, ICON_TAG];

/** The icon each control of a header is drawn with; the switch between light and dark draws its own. */
const HEADER_ICONS: Readonly<Partial<Record<HeaderControl, FieldPath>>> = {
  projectLink: siteIcon("projectLink"),
  versionLinks: siteIcon("versionLinks"),
  info: siteIcon("infoHeaderMenu"),
  preview: siteIcon("previewProjectLink"),
  jsonContext: siteIcon("jsonContext"),
  audioPlayer: siteIcon("audioPlay"),
  quickNavigation: siteIcon("quickNavigation"),
  versionSelector: siteIcon("versionSelector"),
  languageSelector: siteIcon("languageSelector"),
  containerModeSelector: siteIcon("containerModeSelector"),
  themeSelector: siteIcon("themeSelector"),
};

const headerControl = (id: HeaderControl): SiteControl => ({ id, flag: [HEADER_CONTROLS_KEY, id], icon: HEADER_ICONS[id] });

/** What each button above the content of a container is called here. */
const ACTION_CONTROLS = { copy: "copyAction", download: "downloadAction", openAlone: "openAloneAction", fullscreen: "fullscreenAction" } as const satisfies Record<ContainerAction, SiteControlId>;
/** The buttons that go through the pages of a container, and what each is called here. */
const PAGE_CONTROLS = { first: "firstPage", previous: "previousPage", next: "nextPage", last: "lastPage" } as const satisfies Record<ContainerPageAction, SiteControlId>;

/** A button of a group of them, which the group turns on or off and draws with an icon, each by its name. */
const groupedControl = (group: string, [name, id]: readonly [string, SiteControlId]): SiteControl => ({ id, flag: [group, "controls", name], icon: [group, "icons", name] });

/** What the header draws right after one of its controls, and keeps no switch for among them. */
const AFTER_HEADER_CONTROL: Readonly<Partial<Record<HeaderControl, readonly SiteControl[]>>> = {
  audioPlayer: [
    { id: "audioPause", icon: siteIcon("audioPause") },
    // The button is the only way into the focus mode, which is turned off where its other options are.
    { id: "focusMode", flag: ["focusMode", "enabled"], icon: siteIcon("focusMode") },
  ],
};

/** What each part of the site draws, in the order the site draws it. A part with nothing of the kind has no list. */
const CONTROLS: Readonly<Partial<Record<SiteSection, readonly SiteControl[]>>> = {
  header: [
    { id: "brand", icon: siteIcon("imageMenuHeader") },
    ...HEADER_CONTROLS.flatMap((id): SiteControl[] => [headerControl(id), ...(AFTER_HEADER_CONTROL[id] ?? [])]),
  ],
  navigation: [
    { id: "menuOpen", icon: siteIcon("navMenuOpen") },
    { id: "menuClose", icon: siteIcon("navMenuClose") },
    { id: "mobileMenuOpen", icon: siteIcon("navMenuMobileOpen") },
    { id: "mobileMenuClose", icon: siteIcon("navMenuMobileClose") },
    { id: "menuCollapse", icon: siteIcon("sidebarCollapse") },
    { id: "menuExpand", icon: siteIcon("sidebarExpand") },
    { id: "nestedMenus", flag: ["nestedMenusEnabled"] },
    { id: "routeGuide", flag: ["routeGuide"] },
    ...CONTAINER_ACTIONS.map(name => groupedControl("containerActions", [name, ACTION_CONTROLS[name]])),
    { id: "containerButtons", flag: ["containerButtons", "enabled"] },
    { id: "containerPagination", flag: ["containerPagination", "enabled"] },
    ...Object.entries(PAGE_CONTROLS).map(entry => groupedControl("containerPagination", entry)),
    { id: "containerBackToTop", flag: ["containerBackToTop", "enabled"], icon: ["containerBackToTop", "icon"] },
    { id: "documentNavigation", flag: ["documentNavigation", "enabled"] },
    { id: "previousDocument", icon: siteIcon("documentPrevious") },
    { id: "nextDocument", icon: siteIcon("documentNext") },
    { id: "backToTop", flag: ["backToTop", "enabled"] },
  ],
};

const NO_CONTROLS: readonly SiteControl[] = [];

/** What a part of the site draws that is turned on or off, or given another icon; nothing for a part with no such thing. */
export const controlsOf = (section: SiteSection | undefined): readonly SiteControl[] => (section ? CONTROLS[section] ?? NO_CONTROLS : NO_CONTROLS);

/** What a setting says: as the part writes it, or as a site starts with it. */
function settingOf(settings: JsonValue, defaults: JsonObject, path: FieldPath): JsonValue | undefined {
  return valueAt(settings, path) ?? valueAt(defaults, path);
}

/** Whether a control is drawn: always, unless its switch is off. */
export function isControlOn(control: SiteControl, settings: JsonValue, defaults: JsonObject): boolean {
  return control.flag === undefined || settingOf(settings, defaults, control.flag) !== false;
}

/** The icon a control is drawn with; empty for a control with no icon to choose. */
export function controlIcon(control: SiteControl, settings: JsonValue, defaults: JsonObject): string {
  const tag = control.icon === undefined ? undefined : settingOf(settings, defaults, control.icon);
  return typeof tag === "string" ? tag : "";
}

/** The settings of a part with a control turned on or off. */
export function withControl(settings: JsonValue, control: SiteControl, isOn: boolean): JsonValue {
  return control.flag ? withSettingAt(settings, control.flag, isOn) : settings;
}

/** The settings of a part with another icon for a control. */
export function withControlIcon(settings: JsonValue, control: SiteControl, tag: string): JsonValue {
  return control.icon === undefined ? settings : withSettingAt(settings, control.icon, tag);
}
