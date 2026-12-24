import { CONTAINER_MOTION_BOUNDS, DEFAULT_HOME_MOTION, HOME_MOTION_EFFECTS, MAX_LAYERS, THEME_BACKGROUND_KINDS, type ThemeBackgroundKind } from "@/entities/docs";
import { isColorCode } from "./color-text";
import { valueAt } from "./form";
import { isJsonObject, isOneOf, type JsonObject, type JsonValue } from "./project";

const BACKGROUND = "backgroundEffects";
const LAYERS = "layers";
const ANIMATIONS = "animations";
const CONTAINERS = "containers";
/** A movement written frame by frame, in place of one that is already made. */
const FRAMES = "frames";

/** The signs a layer that writes them starts with. */
export const SIGNS = "0123456789";

/** A layer of each kind as it is drawn when it is added: behind the texts, and strong and quick enough for it to be seen that it moves. */
const LAYER_PRESETS: Readonly<Record<ThemeBackgroundKind, JsonObject>> = {
  stars: { count: 24, opacity: 0.8, size: { min: 2, max: 5 }, duration: { min: 14, max: 30 }, travel: { x: 8, y: -40 }, glow: 6, depth: 1 },
  streaks: { count: 12, opacity: 0.5, size: { min: 2, max: 4 }, duration: { min: 10, max: 22 }, travel: { x: 20, y: 70 }, rotation: -18, glow: 4, depth: 0.7, length: 90 },
  matrix: { count: 14, opacity: 0.4, size: { min: 13, max: 17 }, duration: { min: 14, max: 28 }, travel: { x: 0, y: 115 }, glow: 2, depth: 0.35, characters: SIGNS, rows: 16 },
  orbs: { count: 5, opacity: 0.3, size: { min: 120, max: 320 }, duration: { min: 20, max: 40 }, travel: { x: 14, y: -10 }, blur: 40, depth: 1.1 },
  grid: { count: 1, opacity: 0.16, size: { min: 48, max: 64 }, duration: { min: 40, max: 60 }, travel: { x: 6, y: 5 }, rotation: -3, depth: 0.6 },
  waves: { count: 5, opacity: 0.28, size: { min: 320, max: 640 }, duration: { min: 20, max: 40 }, travel: { x: 12, y: 6 }, rotation: -14, depth: 0.7 },
};

/** A frame that stands still in its place, whole: every number a frame has, to be changed. */
export const STILL_FRAME: JsonObject = { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 };

/** The movement a layer starts with when its frames are written by hand: it comes in, crosses its place and goes. */
export const LAYER_FRAMES: readonly JsonObject[] = [
  { ...STILL_FRAME, y: 20, scale: 0.6, opacity: 0 },
  { ...STILL_FRAME, rotate: 45 },
  { ...STILL_FRAME, y: -20, rotate: 90, scale: 0.6, opacity: 0 },
];

/** The entrance the containers start with when its frames are written by hand: from below, a little past its place, and still. */
export const CONTAINER_FRAMES: readonly JsonObject[] = [
  { ...STILL_FRAME, y: 60, scale: 0.94, opacity: 0 },
  { ...STILL_FRAME, y: -8, scale: 1.01 },
  STILL_FRAME,
];

function layersOf(theme: JsonValue): JsonValue[] {
  const layers = valueAt(theme, [BACKGROUND, LAYERS]);
  return Array.isArray(layers) ? layers : [];
}

/** A name for a new layer that no other one of the theme has. */
function layerName(kind: string, layers: readonly JsonValue[]): string {
  const taken = new Set(layers.map(layer => (isJsonObject(layer) ? layer.id : undefined)));
  let count = 1;
  while (taken.has(`${kind}-${count}`)) count++;
  return `${kind}-${count}`;
}

/** The two colors a movement is drawn with: the ones of the palette that stand out. */
function paletteColors(theme: JsonValue): string[] {
  const colors = [valueAt(theme, ["colors", "primary"]), valueAt(theme, ["colors", "secondary"])].filter(isColorCode);
  return colors.length > 0 ? colors : ["var(--primary)", "var(--secondary)"];
}

/** A layer of a kind for a theme: drawn in its colors, and unlike the ones it already has. */
export function newLayer(theme: JsonValue, kind: ThemeBackgroundKind = THEME_BACKGROUND_KINDS[0]): JsonObject {
  const layers = layersOf(theme);
  return { id: layerName(kind, layers), kind, colors: paletteColors(theme), ...LAYER_PRESETS[kind], seed: layers.length + 1 };
}

/** What is added to the background of a theme in one press: a layer of a kind, or one whose movement is written frame by frame. */
export const MOTION_KINDS = [...THEME_BACKGROUND_KINDS, FRAMES] as const;
export type MotionKind = (typeof MOTION_KINDS)[number];

/** Whether a page would draw one more layer of the background of a theme. */
export const canAddMotion = (theme: JsonValue): boolean => layersOf(theme).length < MAX_LAYERS;

function withLayer(theme: JsonValue, layer: JsonObject): JsonValue {
  if (!isJsonObject(theme) || !canAddMotion(theme)) return theme;
  // Every element that is asked for is drawn, unless the theme says that a page draws as many as it sees fit.
  const background = { performance: { mode: "full" }, ...(isJsonObject(theme[BACKGROUND]) ? theme[BACKGROUND] : {}) };
  const animation = valueAt(background, ["animation"]);
  return {
    ...theme,
    [BACKGROUND]: { ...background, enabled: true, animation: { ...(isJsonObject(animation) ? animation : {}), enabled: true }, [LAYERS]: [...layersOf(theme), layer] },
  };
}

/** What a layer written frame by frame is drawn with: a few shapes, near and quick enough for each frame to be told. */
const FRAMED_LAYER: JsonObject = { count: 12, opacity: 0.4, size: { min: 12, max: 48 }, duration: { min: 8, max: 16 }, blur: 0, [FRAMES]: [...LAYER_FRAMES] };

/** The theme with one more movement in its background, which is turned on when it was not. */
export const withMotion = (theme: JsonValue, kind: MotionKind): JsonValue =>
  withLayer(theme, kind === FRAMES ? { ...newLayer(theme, "orbs"), ...FRAMED_LAYER } : newLayer(theme, kind));

/** How the containers enter when a theme first says that they do. */
export const ENTRANCE: JsonObject = {
  enabled: true,
  effect: DEFAULT_HOME_MOTION.effect,
  duration: CONTAINER_MOTION_BOUNDS.duration.fallback,
  delay: CONTAINER_MOTION_BOUNDS.delay.fallback,
  distance: CONTAINER_MOTION_BOUNDS.distance.fallback,
  ease: DEFAULT_HOME_MOTION.ease,
};

/** What the entrance of the containers is chosen from: none, one that is already made, or one written frame by frame. */
export const ENTRANCES = ["none", ...HOME_MOTION_EFFECTS, FRAMES] as const;
export type Entrance = (typeof ENTRANCES)[number];

const entranceSaid = (theme: JsonValue): JsonObject => {
  const said = valueAt(theme, [ANIMATIONS, CONTAINERS]);
  return isJsonObject(said) ? said : {};
};

/** How the containers of a theme enter. */
export function entranceOf(theme: JsonValue): Entrance {
  const { enabled, effect, frames } = entranceSaid(theme);
  if (enabled !== true) return "none";
  if (Array.isArray(frames) && frames.length > 1) return FRAMES;
  return typeof effect === "string" && isOneOf(HOME_MOTION_EFFECTS, effect) ? effect : DEFAULT_HOME_MOTION.effect;
}

/** The theme with another entrance for its containers, at the pace it had. One that is turned off keeps what it was, for it to be turned on again. */
export function withEntrance(theme: JsonValue, entrance: Entrance): JsonValue {
  if (!isJsonObject(theme) || entranceOf(theme) === entrance) return theme;
  const { [FRAMES]: _frames, ...said } = { ...ENTRANCE, ...entranceSaid(theme) };
  const animations = isJsonObject(theme[ANIMATIONS]) ? theme[ANIMATIONS] : {};
  const entering = (): JsonObject => {
    if (entrance === "none") return { ...entranceSaid(theme), enabled: false };
    return { ...said, enabled: true, ...(entrance === FRAMES ? { [FRAMES]: [...CONTAINER_FRAMES] } : { effect: entrance }) };
  };
  return { ...theme, [ANIMATIONS]: { ...animations, [CONTAINERS]: entering() } };
}
