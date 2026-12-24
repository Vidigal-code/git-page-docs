import {
  BACKGROUND_BOUNDS,
  CONTAINER_MOTION_BOUNDS,
  DEFAULT_THEME_COLORS,
  HOME_MOTION_EASINGS,
  HOME_MOTION_EFFECTS,
  LAYER_NUMBER_BOUNDS,
  LAYER_PAIR_BOUNDS,
  MOTION_FRAME_BOUNDS,
  THEME_BACKGROUND_KINDS,
  THEME_BASELINE,
} from "@/entities/docs";
import { rgbChannels } from "@/shared/lib/color-contrast";
import { PLAIN_HINTS, choicesOf, placeName, type Choice, type FormHints, type NumberRange } from "./form";
import { measureRange, rangeBetween } from "./measures";
import { isJsonObject, type JsonObject, type JsonValue } from "./project";
import { CONTAINER_FRAMES, ENTRANCE, LAYER_FRAMES, SIGNS, STILL_FRAME, newLayer } from "./theme-motion";
import { THEME_MODES } from "./themes";

/** What a theme says, in the parts it is written in. Together they are all of it. */
export const THEME_SECTIONS = [
  { id: "colors", keys: ["colors"] },
  { id: "texts", keys: ["typography"] },
  { id: "components", keys: ["components"] },
  { id: "motion", keys: ["animations", "backgroundEffects"] },
  { id: "about", keys: ["name", "mode", "author", "version", "id", "supportsLightAndDarkModes"] },
] as const;
export type ThemeSectionId = (typeof THEME_SECTIONS)[number]["id"];

const { typography, components, animations } = THEME_BASELINE;
const FIRST_VERSION = "1.0.0";

type Palette = Readonly<Record<string, string>>;

/** The colors a theme is drawn with, the ones the page gives it among them. */
function paletteOf(theme: JsonValue): Palette {
  const colors = isJsonObject(theme) ? theme.colors : undefined;
  const written = isJsonObject(colors) ? Object.entries(colors).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1] !== "") : [];
  return { ...DEFAULT_THEME_COLORS, ...Object.fromEntries(written) };
}

/** A color as opaque as it is told; one that is not written by its code is mixed by the page. */
function faded(color: string, alpha: number): string {
  const channels = rgbChannels(color);
  return channels ? `rgba(${channels}, ${alpha})` : `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`;
}

const line = (color: string): string => `1px solid ${color}`;

const header = (colors: Palette): JsonObject => ({ height: components.header.height, backgroundColor: colors.cardBackground, borderBottom: line(colors.cardBorder) });
const footer = (colors: Palette): JsonObject => ({ height: components.footer.height, backgroundColor: colors.cardBackground, borderTop: line(colors.cardBorder) });
const card = (): JsonObject => ({ borderRadius: "16px", padding: components.card.padding, boxShadow: "0 18px 60px rgba(0, 0, 0, 0.35)" });
const button = (colors: Palette): JsonObject => ({ borderRadius: "12px", padding: components.button.padding, border: line(colors.cardBorder), hoverGlow: `0 0 0 3px ${faded(colors.primary, 0.18)}` });
const select = (colors: Palette): JsonObject => ({
  borderRadius: "12px",
  padding: components.select.padding,
  border: line(colors.cardBorder),
  backgroundColor: colors.cardBackground,
  textAlign: components.select.textAlign,
  iconColor: colors.secondary,
  hoverBorderColor: faded(colors.primary, 0.7),
  focusBorderColor: faded(colors.primary, 0.85),
  focusGlow: `0 0 0 4px ${faded(colors.primary, 0.18)}`,
});
const checkbox = (colors: Palette): JsonObject => ({
  ...components.checkbox,
  accentColor: colors.primary,
  borderColor: colors.cardBorder,
  hoverBorderColor: colors.primary,
  checkMarkColor: colors.background,
});
const headerControl = (colors: Palette): JsonObject => ({ borderRadius: "12px", border: line(colors.cardBorder), backgroundColor: colors.cardBackground });

/** What the background of a theme that has none starts with, besides its layers. */
const BACKGROUND = {
  enabled: true,
  surface: "transparent",
  opacity: BACKGROUND_BOUNDS.opacity.fallback,
  animation: { enabled: true, speed: BACKGROUND_BOUNDS.speed.fallback },
  parallax: { enabled: true, pointer: BACKGROUND_BOUNDS.pointer.fallback, scroll: BACKGROUND_BOUNDS.scroll.fallback },
  performance: { mode: "auto" },
  accessibility: { reducedMotion: "static", showPauseButton: true },
} satisfies JsonObject;

const fallbacks = (bounds: Readonly<Record<string, { fallback: number }>>): JsonObject => Object.fromEntries(Object.entries(bounds).map(([key, { fallback }]) => [key, fallback]));

const background = (theme: JsonValue): JsonObject => ({ ...BACKGROUND, layers: [newLayer(theme)] });
/** What a layer may say besides its name and its kind, which it cannot do without. */
function layer(_: Palette, theme: JsonValue): JsonObject {
  const { id: _id, kind: _kind, ...look } = newLayer(theme);
  return { ...fallbacks(LAYER_NUMBER_BOUNDS), ...look, characters: SIGNS, position: { x: 0, y: 0 }, frames: [...LAYER_FRAMES] };
}
/** A frame, with the moment it can be given besides what it moves. */
const frame = (): JsonObject => ({ at: 1, ...STILL_FRAME });

/** What each group of a theme may say, by where the group is, with what each option starts as in the colors of the theme. */
const OPTIONS: Readonly<Record<string, (colors: Palette, theme: JsonValue) => JsonObject>> = {
  "": (_, theme) => ({ version: FIRST_VERSION, typography: { fontFamily: typography.fontFamily, fontSize: { ...typography.fontSize } }, animations: { ...animations, enableGlow: true }, backgroundEffects: background(theme) }),
  colors: colors => ({
    ...Object.fromEntries(Object.keys(DEFAULT_THEME_COLORS).map(key => [key, colors[key]])),
    error: "#ef4444",
    success: "#22c55e",
    scrollbarTrack: colors.background,
    scrollbarThumb: colors.cardBorder,
    scrollbarThumbHover: colors.primary,
  }),
  typography: () => ({ fontFamily: typography.fontFamily, fontSize: { ...typography.fontSize } }),
  "typography.fontSize": () => ({ ...typography.fontSize }),
  components: colors => ({ header: header(colors), footer: footer(colors), card: card(), button: button(colors), select: select(colors), checkbox: checkbox(colors), headerControls: { common: headerControl(colors) } }),
  "components.header": header,
  "components.footer": footer,
  "components.card": card,
  "components.button": button,
  "components.select": select,
  "components.checkbox": checkbox,
  "components.headerControls": colors => ({ common: headerControl(colors) }),
  "components.headerControls.common": headerControl,
  animations: () => ({ enableTypingEffect: true, enableGlow: true, transitionDuration: animations.transitionDuration, containers: ENTRANCE }),
  "animations.containers": () => ({ ...ENTRANCE, frames: [...CONTAINER_FRAMES] }),
  "animations.containers.frames.*": frame,
  backgroundEffects: (_, theme) => background(theme),
  "backgroundEffects.animation": () => ({ ...BACKGROUND.animation }),
  "backgroundEffects.parallax": () => ({ ...BACKGROUND.parallax }),
  "backgroundEffects.performance": () => ({ ...BACKGROUND.performance }),
  "backgroundEffects.accessibility": () => ({ ...BACKGROUND.accessibility }),
  "backgroundEffects.layers.*": layer,
  "backgroundEffects.layers.*.frames.*": frame,
};

/** What a new item of each list starts as, by where the list is. */
const ITEMS: Readonly<Record<string, (colors: Palette, theme: JsonValue) => JsonValue>> = {
  "animations.containers.frames": () => STILL_FRAME,
  "backgroundEffects.layers": (_, theme) => newLayer(theme),
  "backgroundEffects.layers.*.frames": () => STILL_FRAME,
  "backgroundEffects.layers.*.colors": colors => colors.primary,
};

/** The options with a fixed set of values, by where each is. */
const CHOICES: Readonly<Record<string, readonly string[]>> = {
  mode: THEME_MODES,
  "components.select.textAlign": ["left", "center", "right"],
  "animations.containers.effect": HOME_MOTION_EFFECTS,
  "animations.containers.ease": HOME_MOTION_EASINGS,
  "backgroundEffects.performance.mode": ["auto", "full"],
  "backgroundEffects.accessibility.reducedMotion": ["static", "hide"],
  "backgroundEffects.layers.*.kind": THEME_BACKGROUND_KINDS,
};

const FONT = "typography.fontFamily";
/** Typefaces every system has or has one like, so a page waits for none. Any other is written. */
const FONTS: readonly Choice[] = [
  { id: typography.fontFamily, label: "System UI" },
  { id: "Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", label: "Inter" },
  { id: "Verdana, Geneva, 'DejaVu Sans', sans-serif", label: "Verdana" },
  { id: "'Trebuchet MS', 'Lucida Grande', 'Segoe UI', sans-serif", label: "Trebuchet" },
  { id: "ui-rounded, 'Arial Rounded MT Bold', Quicksand, 'Segoe UI', sans-serif", label: "Rounded" },
  { id: "Georgia, Cambria, 'Times New Roman', serif", label: "Georgia" },
  { id: "'Palatino Linotype', Palatino, 'Book Antiqua', serif", label: "Palatino" },
  { id: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", label: "Monospace" },
];

/** How far a container is moved by hand; its frames can be written to go further. */
const CONTAINER_REACH = { min: -400, max: 400 };
/** A seed only has to be another number, so a movement is dealt again by moving it a little. */
const SEEDS = { min: 0, max: 9999 };

/** The bounds of each number of a group, under the place of the group. */
const under = (place: string, bounds: Readonly<Record<string, { min: number; max: number }>>): Array<[string, NumberRange]> =>
  Object.entries(bounds).map(([key, limits]) => [`${place}.${key}`, rangeBetween(limits)]);
/** The two numbers of each pair of a group, which share their bounds. */
const pairs = (names: readonly [string, string], ...keys: ReadonlyArray<keyof typeof LAYER_PAIR_BOUNDS>): Array<[string, NumberRange]> =>
  keys.flatMap(key => names.map((name): [string, NumberRange] => [`backgroundEffects.layers.*.${key}.${name}`, rangeBetween(LAYER_PAIR_BOUNDS[key])]));

/** What each number of a theme is moved between, by where it is. */
const RANGES: ReadonlyMap<string, NumberRange> = new Map([
  ...under("backgroundEffects", { opacity: BACKGROUND_BOUNDS.opacity }),
  ...under("backgroundEffects.animation", { speed: BACKGROUND_BOUNDS.speed }),
  ...under("backgroundEffects.parallax", { pointer: BACKGROUND_BOUNDS.pointer, scroll: BACKGROUND_BOUNDS.scroll }),
  ...under("backgroundEffects.layers.*", { ...LAYER_NUMBER_BOUNDS, seed: SEEDS }),
  ...pairs(["min", "max"], "size", "duration"),
  ...pairs(["x", "y"], "travel", "position"),
  ...under("backgroundEffects.layers.*.frames.*", { ...MOTION_FRAME_BOUNDS, x: LAYER_PAIR_BOUNDS.travel, y: LAYER_PAIR_BOUNDS.travel }),
  ...under("animations.containers", CONTAINER_MOTION_BOUNDS),
  ...under("animations.containers.frames.*", { ...MOTION_FRAME_BOUNDS, x: CONTAINER_REACH, y: CONTAINER_REACH }),
]);

/** The groups whose texts are measures, and the most pixels the tall ones of them take. */
const MEASURED: ReadonlySet<unknown> = new Set(["typography", "components", "animations"]);
const TALL = 200;
const HEIGHT = "height";

export interface ThemeHintOptions {
  /** Whether the site goes between the theme and another one with its mode, which each of the two then keeps. */
  isPair?: boolean;
}

/** What the form of a theme is helped with: every option a page draws, each where a theme says it, with what it can be. */
export function themeHints({ isPair = false }: ThemeHintOptions = {}): FormHints {
  // What a theme is found by, and what goes with its pair, is not changed where it is edited.
  const kept = new Set(["id", "supportsLightAndDarkModes", ...(isPair ? ["mode"] : [])]);
  return {
    ...PLAIN_HINTS,
    choices: (path) => {
      const place = placeName(path);
      if (place === FONT) return FONTS;
      return CHOICES[place] ? choicesOf(CHOICES[place]) : null;
    },
    written: path => placeName(path) === FONT,
    template: (path, theme) => ITEMS[placeName(path)]?.(paletteOf(theme), theme) ?? "",
    options: (path, theme) => OPTIONS[placeName(path)]?.(paletteOf(theme), theme) ?? {},
    locked: path => kept.has(placeName(path)),
    range: (path, value) => {
      if (typeof value === "number") return RANGES.get(placeName(path)) ?? null;
      if (!MEASURED.has(path[0])) return null;
      return measureRange(value, path.at(-1) === HEIGHT ? TALL : undefined);
    },
  };
}
