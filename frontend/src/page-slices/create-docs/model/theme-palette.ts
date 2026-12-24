import { rgbChannels } from "@/shared/lib/color-contrast";
import { colorPieces, isColorCode, type ColorPiece } from "./color-text";
import { isJsonObject, type JsonObject, type JsonValue } from "./project";

/** The palette of a theme, and what the theme draws with it. */
const PALETTE = "colors";
const PAINTED = ["components", "backgroundEffects"] as const;

/** A color of a text, and the keys of the palette it is: more than one while two keys have the same color. */
interface FollowedColor {
  piece: ColorPiece;
  channels: string;
  keys: readonly string[];
}

/** A text as the theme had it when it was last seen, with the colors it follows. */
interface FollowedText {
  text: string;
  pieces: ReadonlyArray<string | FollowedColor>;
}

type Palette = Readonly<Record<string, string>>;

/** The colors of a palette that can be read. One that is being typed is not a color yet. */
function readColors(theme: JsonValue): Palette {
  const colors = isJsonObject(theme) ? theme[PALETTE] : undefined;
  return isJsonObject(colors) ? Object.fromEntries(Object.entries(colors).filter((entry): entry is [string, string] => isColorCode(entry[1]))) : {};
}

const keysWith = (palette: Palette, channels: string, keys: readonly string[]): string[] => keys.filter(key => rgbChannels(palette[key]) === channels);

/** What a text follows: each of its colors that the palette has. */
function followedText(text: string, palette: Palette): FollowedText {
  return {
    text,
    pieces: colorPieces(text).map(piece => (typeof piece === "string" ? piece : { piece, channels: piece.channels, keys: keysWith(palette, piece.channels, Object.keys(palette)) })),
  };
}

/**
 * A color after the palette changed. While one of its keys still has it, the
 * color stays and is of that key alone; once none has, it goes with the key.
 */
function followedColor(color: FollowedColor, palette: Palette): FollowedColor {
  const [key] = color.keys;
  if (key === undefined) return color;
  const still = keysWith(palette, color.channels, color.keys);
  if (still.length > 0) return { ...color, keys: still };
  const piece = colorPieces(color.piece.as(palette[key])).find(part => typeof part !== "string") ?? color.piece;
  return { piece, channels: piece.channels, keys: [key] };
}

const textOf = (pieces: FollowedText["pieces"]): string => pieces.map(piece => (typeof piece === "string" ? piece : piece.piece.text)).join("");

/**
 * Keeps what a theme draws with its palette in the colors of the palette: a
 * border, a glow or a movement that has the color of a key goes with it when
 * the key is given another one. What has a color of its own stays, and so
 * does what the user writes over: each text is followed by where it is, not
 * by the color it happens to have, so a palette that passes by the color of
 * something else on its way takes nothing with it.
 *
 * Starts from a theme as it is, and is given each version of it in turn.
 */
export function paletteFollower(opened: JsonValue): (next: JsonValue) => JsonValue {
  let palette = readColors(opened);
  let followed: ReadonlyMap<string, FollowedText> = new Map();

  const settle = (theme: JsonObject): JsonObject => {
    const seen = new Map<string, FollowedText>();
    const settled = (value: JsonValue, place: string): JsonValue => {
      if (Array.isArray(value)) return value.map((item, position) => settled(item, `${place}.${position}`));
      if (isJsonObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, settled(item, `${place}.${key}`)]));
      if (typeof value !== "string") return value;
      const known = followed.get(place);
      const { pieces } = known?.text === value ? known : followedText(value, palette);
      const next = pieces.map(piece => (typeof piece === "string" ? piece : followedColor(piece, palette)));
      const text = textOf(next);
      seen.set(place, { text, pieces: next });
      return text;
    };
    const painted = Object.fromEntries(PAINTED.filter(key => theme[key] !== undefined).map(key => [key, settled(theme[key], key)]));
    followed = seen;
    return { ...theme, ...painted };
  };

  if (isJsonObject(opened)) settle(opened);
  return (next) => {
    if (!isJsonObject(next)) return next;
    // A color that cannot be read yet leaves what follows it with the last one that could.
    palette = { ...palette, ...readColors(next) };
    return settle(next);
  };
}
