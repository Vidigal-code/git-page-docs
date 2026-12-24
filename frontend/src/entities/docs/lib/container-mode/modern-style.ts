import { splitOutside } from "@/shared/lib/css-text";
import { MODERN_STYLE_FIELDS, type ModernStyleGroup, type ModernStyleKind, type ModernStyleSettings } from "../../model/types/modern-style";
import type { RouteGuideAlignment } from "../../model/types/route-guide";
import { SITE_CONFIG_DEFAULTS } from "../with-config-defaults";
import { styleValue } from "./style-value";

type Settings = Readonly<Record<string, unknown>>;

interface StyleField {
  group: ModernStyleGroup;
  key: string;
  kind: ModernStyleKind;
  /** The variable the stylesheets read the setting from. */
  variable: string;
}

const kebab = (name: string): string => name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const FIELDS: readonly StyleField[] = Object.entries(MODERN_STYLE_FIELDS).flatMap(([group, fields]) =>
  Object.entries(fields).map(([key, kind]) => ({ group: group as ModernStyleGroup, key, kind, variable: `--modern-${kebab(group)}-${kebab(key)}` })),
);

/** What says how the page is laid out is read by the page, not by its stylesheets. */
const LAYOUT_KINDS: ReadonlySet<ModernStyleKind> = new Set<ModernStyleKind>(["flag", "placement"]);

const STYLE_FIELDS = FIELDS.filter((field) => !LAYOUT_KINDS.has(field.kind));

/** Every variable the Modern style gives to the stylesheets. */
export const MODERN_STYLE_VARIABLES: readonly string[] = STYLE_FIELDS.map((field) => field.variable);

/**
 * What the page already draws with, taken from the measures of the style: the
 * cards and the controls of every part of the site read these, so they follow
 * the style with no rule of their own.
 */
const SHARED_VARIABLES: Readonly<Record<string, string>> = {
  "--card-radius": "--modern-surface-radius",
  "--card-shadow": "--modern-surface-shadow",
  "--control-radius": "--modern-control-radius",
  "--select-radius": "--modern-control-radius",
  "--button-radius": "--modern-control-radius",
};

const NO_BLUR = /^0[a-z%]*$/i;

function isRecord(value: unknown): value is Settings {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The settings of the style when the site starts with them, as the baseline of a site holds them. */
function baseline(): ModernStyleSettings {
  return SITE_CONFIG_DEFAULTS.containerMode?.modern ?? {};
}

function read(settings: unknown, field: StyleField): unknown {
  const group = isRecord(settings) ? settings[field.group] : undefined;
  return isRecord(group) ? group[field.key] : undefined;
}

/** The most of the window the room at one side of a box takes: what is chosen on a wide screen leaves a phone the width its texts are read in. */
const SIDE_SHARE = "8vw";

/** The room around a box, from its top around it. */
function boxRoom(value: string): string {
  const [top, right = top, bottom = top, left = right] = splitOutside(value, " ") ?? [];
  // A stylesheet compares no measure with a zero that has no unit.
  const beside = (side: string): string => (side === "0" ? side : `min(${side}, ${SIDE_SHARE})`);
  return [top, beside(right), bottom, beside(left)].join(" ");
}

/** A setting as the stylesheets draw with it. */
function drawn(kind: ModernStyleKind, value: string): string {
  if (kind === "lengths") return boxRoom(value);
  if (kind !== "blur") return value;
  // A blur of nothing is no filter at all: the browser has nothing to work out behind the header.
  return NO_BLUR.test(value) ? "none" : `blur(${value})`;
}

/**
 * The variables the Modern style is drawn with: one for each setting, as the
 * site writes it or, for a value that cannot be drawn as written, as a site
 * starts with it.
 */
export function toModernCssVars(settings: ModernStyleSettings | undefined, defaults: ModernStyleSettings = baseline()): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const field of STYLE_FIELDS) {
    const value = styleValue(field.kind, read(settings, field)) ?? styleValue(field.kind, read(defaults, field));
    if (value !== null) vars[field.variable] = drawn(field.kind, value);
  }
  for (const [shared, own] of Object.entries(SHARED_VARIABLES)) {
    if (vars[own]) vars[shared] = vars[own];
  }
  return vars;
}

export interface ModernLayout {
  /** The menu stands beside the page on a wide screen instead of floating over it. */
  menuDocked: boolean;
  /** The menu is open when the page loads. */
  menuOpenOnLoad: boolean;
  /** Where the entries of a guide stand when neither its route nor the site says. */
  guideAlignment: RouteGuideAlignment;
}

const isAlignment = (value: string | null): value is RouteGuideAlignment => value === "left" || value === "center" || value === "right";

/** What a switch of the menu is when neither the site nor what a site starts with says: the menu floats over the page. */
const MENU_FLAGS = { docked: false, openOnLoad: true } as const;

/** A switch of the menu: as the site sets it, or as a site starts with it. */
function menuFlag(sources: readonly unknown[], key: keyof typeof MENU_FLAGS): boolean {
  const field: StyleField = { group: "menu", key, kind: "flag", variable: "" };
  return sources.map((source) => read(source, field)).find((value): value is boolean => typeof value === "boolean") ?? MENU_FLAGS[key];
}

function guideAlignment(sources: readonly unknown[]): RouteGuideAlignment {
  const field: StyleField = { group: "guide", key: "alignment", kind: "placement", variable: "" };
  return sources.map((source) => styleValue(field.kind, read(source, field))).find(isAlignment) ?? "left";
}

/** How the page of the Modern style is laid out. */
export function modernLayout(settings: ModernStyleSettings | undefined, defaults: ModernStyleSettings = baseline()): ModernLayout {
  const sources = [settings, defaults];
  return { menuDocked: menuFlag(sources, "docked"), menuOpenOnLoad: menuFlag(sources, "openOnLoad"), guideAlignment: guideAlignment(sources) };
}
