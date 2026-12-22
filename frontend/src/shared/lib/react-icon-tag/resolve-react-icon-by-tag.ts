import { GenIcon, type IconTree, type IconType } from "react-icons/lib";
import { SiGoogletranslate } from "@react-icons/all-files/si/SiGoogletranslate";

type IconModule = Record<string, unknown>;
type IconDrawings = Readonly<Record<string, IconTree>>;

const ICON_IMPORTERS: Record<string, () => Promise<IconModule>> = {
  Fa6: () => import("react-icons/fa6"),
  Fa: () => import("react-icons/fa"),
  Bs: () => import("react-icons/bs"),
  Fi: () => import("react-icons/fi"),
  Ai: () => import("react-icons/ai"),
  Bi: () => import("react-icons/bi"),
  Ci: () => import("react-icons/ci"),
  Di: () => import("react-icons/di"),
  Fc: () => import("react-icons/fc"),
  Gi: () => import("react-icons/gi"),
  Go: () => import("react-icons/go"),
  Gr: () => import("react-icons/gr"),
  Hi2: () => import("react-icons/hi2"),
  Hi: () => import("react-icons/hi"),
  Im: () => import("react-icons/im"),
  Io5: () => import("react-icons/io5"),
  Io: () => import("react-icons/io"),
  Lia: () => import("react-icons/lia"),
  Lu: () => import("react-icons/lu"),
  Md: () => import("react-icons/md"),
  Pi: () => import("react-icons/pi"),
  Ri: () => import("react-icons/ri"),
  Rx: () => import("react-icons/rx"),
  Si: () => import("react-icons/si"),
  Sl: () => import("react-icons/sl"),
  Tb: () => import("react-icons/tb"),
  Tfi: () => import("react-icons/tfi"),
  Ti: () => import("react-icons/ti"),
  Vsc: () => import("react-icons/vsc"),
  Wi: () => import("react-icons/wi"),
  Cg: () => import("react-icons/cg"),
};

/** The sets of icons, by the name each is asked for with. */
export const ICON_SETS: readonly string[] = Object.keys(ICON_IMPORTERS);

/**
 * The sets that name their icons with the letters of an older one. An icon the
 * older set lacks is looked for in the newer; one that both have stays the
 * drawing of the older, as the sites that name it already show it.
 */
const NEWER_SET: Readonly<Record<string, string>> = { Fa: "Fa6", Hi: "Hi2", Io: "Io5" };

const moduleCache = new Map<string, Promise<IconModule>>();
const iconCache = new Map<string, IconType | null>();
let baselineDrawings: Promise<IconDrawings> | undefined;

/**
 * The drawing of an icon the default configuration names. These are kept with
 * the baselines, so the icons every site starts with come without the families
 * they belong to, which are thousands of drawings each.
 */
async function baselineDrawing(tag: string): Promise<IconTree | undefined> {
  try {
    baselineDrawings ??= import("@/shared/config/icons-baseline.json").then((file) => file.default as unknown as IconDrawings);
    const drawings = await baselineDrawings;
    return Object.hasOwn(drawings, tag) ? drawings[tag] : undefined;
  } catch {
    // Without the drawings the icon is asked from its family, as any other; the next icon asks for them again.
    baselineDrawings = undefined;
    return undefined;
  }
}

/**
 * The icon `tag` names in the family that begins with `prefix`: null when the
 * family has none by that name, undefined when the family could not be fetched.
 */
async function familyIcon(prefix: string, tag: string): Promise<IconType | null | undefined> {
  let family: IconModule;
  try {
    family = await loadIconModule(prefix);
  } catch {
    // A family that cannot be fetched now, as when the connection drops, is asked for again by the next icon of it.
    moduleCache.delete(prefix);
    return undefined;
  }
  const iconCandidate = Object.hasOwn(family, tag) ? family[tag] : undefined;
  return typeof iconCandidate === "function" ? (iconCandidate as IconType) : null;
}

/**
 * The icon `tag` names in the set its letters lead to, or else in the newer
 * set of those letters. Undefined when a set that may have it could not be
 * fetched, so that nothing is said of the icon yet.
 */
async function setIcon(prefix: string, tag: string): Promise<IconType | null | undefined> {
  const newer = NEWER_SET[prefix];
  const older = await familyIcon(prefix, tag);
  if (older || !newer) return older;
  return await familyIcon(newer, tag) ?? older;
}

const PREFIXES = Object.keys(ICON_IMPORTERS).sort((a, b) => b.length - a.length);

/** The set a tag is looked for in: the one whose letters start it; undefined for a tag that starts as no set does. */
export function iconSetOf(tag: string): string | undefined {
  return PREFIXES.find((prefix) => tag.startsWith(prefix));
}

async function loadIconModule(prefix: string): Promise<IconModule> {
  const existing = moduleCache.get(prefix);
  if (existing !== undefined) {
    return existing;
  }
  const loader = ICON_IMPORTERS[prefix];
  const promise = loader();
  moduleCache.set(prefix, promise);
  return promise;
}

export async function resolveReactIconByTag(tag: string | undefined): Promise<IconType | null> {
  const normalizedTag = (tag ?? "").trim();
  if (!normalizedTag) {
    return null;
  }

  if (normalizedTag === "SiGoogletranslate") {
    return SiGoogletranslate;
  }

  if (iconCache.has(normalizedTag)) {
    return iconCache.get(normalizedTag) ?? null;
  }

  const prefix = iconSetOf(normalizedTag);
  if (!prefix) {
    iconCache.set(normalizedTag, null);
    return null;
  }

  const drawing = await baselineDrawing(normalizedTag);
  const icon = drawing ? GenIcon(drawing) : await setIcon(prefix, normalizedTag);
  // Only what is known is kept: an icon whose set could not be fetched is asked for again.
  if (icon !== undefined) iconCache.set(normalizedTag, icon);
  return icon ?? null;
}

/** The names of the icons a set has, when it can be fetched. */
async function namesIn(set: string): Promise<string[]> {
  if (!Object.hasOwn(ICON_IMPORTERS, set)) return [];
  try {
    return Object.entries(await loadIconModule(set)).filter(([, icon]) => typeof icon === "function").map(([name]) => name);
  } catch {
    // A set that cannot be fetched has nothing to choose from; the next request asks for it again.
    moduleCache.delete(set);
    return [];
  }
}

/**
 * The icons of a set that a tag names, in the order of their names. A newer
 * set lists only what the older set of its letters does not draw, since a tag
 * both have is the drawing of the older one.
 */
export async function listIconSet(set: string): Promise<string[]> {
  const older = Object.keys(NEWER_SET).find(key => NEWER_SET[key] === set);
  const [names, shadowed] = await Promise.all([namesIn(set), older ? namesIn(older) : []]);
  const drawnByOlder = new Set(shadowed);
  return names.filter(name => !drawnByOlder.has(name)).sort((one, other) => one.localeCompare(other));
}
