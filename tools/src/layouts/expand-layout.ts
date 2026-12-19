/**
 * A layouts index can say how its templates are drawn: what all of them share,
 * what each mode adds, rules that take colors from the palette of a layout and
 * what a layout changes. A template is drawn from those, so one file is read
 * instead of one per layout.
 *
 * A layout does not repeat what another one changes: it names that layout in
 * `extends` and writes only what differs. What it changes can name the colors
 * of its palette, so the light and the dark layout of a family share one
 * description that each draws with its own colors.
 */

/** A group of values of an index or of a template. */
export type LayoutValues = Record<string, unknown>;

/** What an index says its templates are made of. */
export interface LayoutsBase {
  /** What every template has. */
  shared: LayoutValues;
  /** What each mode adds, by the name of the mode. */
  modes: LayoutValues;
  /** Rules that take their colors from the palette of a layout. */
  derived?: LayoutValues;
}

/** A layout as its index describes it. */
export interface LayoutDefinition extends LayoutValues {
  id: string;
  mode: string;
  colors: Record<string, string>;
  /** The id of the layout whose changes this one starts from. */
  extends?: string;
  /**
   * What this layout changes in what the others share. A text names a color of
   * the palette as a rule does: `{primary}`, or `{primary|0.5}` for a transparency.
   */
  overrides?: LayoutValues;
}

/** What a layout another one starts from needs to say. */
type ExtendedLayout = Pick<LayoutDefinition, "id" | "overrides"> & { extends?: unknown };

/** An item of a list that says which one it is. */
type IdentifiedItem = LayoutValues & { id: string };

/** What says which layout a template is of, in the order a template writes it. */
const IDENTITY_KEYS = ["id", "name", "author", "version", "mode", "supportsLightAndDarkModes"] as const;
const IDENTITY_KEY_NAMES: ReadonlySet<string> = new Set(IDENTITY_KEYS);

/** An index is data: the name that reaches what every object inherits is never read from it nor written. */
const INHERITED_KEY = "__proto__";
/** The key a layout names another layout in. */
const EXTENDS_KEY = "extends";

/** Stable template key order keeps generated files easy to compare. */
const TEMPLATE_KEY_ORDER: Record<string, readonly string[]> = {
  "": [...IDENTITY_KEYS, "colors", "typography", "components", "animations"],
  colors: ["background", "primary", "secondary", "text", "textSecondary", "cardBackground", "cardBorder", "error", "success"],
  typography: ["fontFamily", "fontSize"],
  "typography.fontSize": ["small", "base", "medium", "large", "xlarge"],
  components: ["header", "footer", "card", "button", "select", "checkbox"],
  "components.header": ["height", "backgroundColor", "borderBottom"],
  "components.footer": ["height", "backgroundColor", "borderTop"],
  "components.card": ["borderRadius", "padding", "boxShadow"],
  "components.button": ["borderRadius", "padding", "border", "hoverGlow"],
  "components.select": ["borderRadius", "padding", "border", "backgroundColor", "textAlign", "iconColor", "hoverBorderColor", "focusBorderColor", "focusGlow"],
  "components.checkbox": ["width", "height", "accentColor", "borderColor", "hoverBorderColor", "checkMarkColor", "borderRadius"],
  animations: ["enableTypingEffect", "enableGlow", "transitionDuration"],
};

function isValues(value: unknown): value is LayoutValues {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function ownEntries(values: LayoutValues): Array<[string, unknown]> {
  return Object.entries(values).filter(([key]) => key !== INHERITED_KEY);
}

/** `#RGB` / `#RRGGBB` -> `rgba(r, g, b, alpha)`. */
export function hexToRgba(hex: string, alpha: number | string): string {
  const digits = String(hex).replace("#", "");
  const full = digits.length === 3 ? digits.replace(/./g, (digit) => digit + digit) : digits.slice(0, 6);
  const value = Number.parseInt(full, 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

/**
 * Resolves a derived rule against the palette. Placeholders: `{token}` inserts
 * `colors.token`; `{token|alpha}` inserts it as rgba with that alpha.
 */
export function resolveRule(rule: string, colors: Record<string, string>): string {
  return rule.replace(/\{(\w+)(?:\|([\d.]+))?\}/g, (_placeholder, token: string, alpha?: string) => {
    const color = Object.hasOwn(colors, token) ? colors[token] : undefined;
    if (typeof color !== "string") throw new Error(`Unknown palette token "${token}" in rule "${rule}"`);
    return alpha === undefined ? color : hexToRgba(color, alpha);
  });
}

/** Resolves every rule of the nested `derived` tree against the palette. */
export function resolveDerived(derived: LayoutValues, colors: Record<string, string>): LayoutValues {
  return Object.fromEntries(ownEntries(derived).map(([key, rule]) => {
    if (isValues(rule)) return [key, resolveDerived(rule, colors)];
    if (typeof rule !== "string") throw new TypeError(`Rule "${key}" is neither text nor a group of rules`);
    return [key, resolveRule(rule, colors)];
  }));
}

function mergeInto(target: LayoutValues, source: LayoutValues | undefined): LayoutValues {
  for (const [key, value] of ownEntries(source ?? {})) {
    if (isValues(value)) {
      const own = Object.hasOwn(target, key) ? target[key] : undefined;
      const group = isValues(own) ? own : {};
      target[key] = group;
      mergeInto(group, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

/** Known keys first, in schema order; any extra key keeps its insertion order after them. */
function orderKeys(value: unknown, at = ""): unknown {
  if (!isValues(value)) return value;
  const known = TEMPLATE_KEY_ORDER[at] ?? [];
  const keys = [...known.filter((key) => Object.hasOwn(value, key)), ...Object.keys(value).filter((key) => !known.includes(key))];
  return Object.fromEntries(keys.map((key) => [key, orderKeys(value[key], at ? `${at}.${key}` : key)]));
}

function withoutIdentity(shared: LayoutValues): LayoutValues {
  return Object.fromEntries(ownEntries(shared).filter(([key]) => !IDENTITY_KEY_NAMES.has(key)));
}

/** A list whose items all say which they are, so that a layout can change one of them. */
function isIdentifiedList(value: unknown): value is IdentifiedItem[] {
  return Array.isArray(value) && value.length > 0 && value.every((item) => isValues(item) && typeof item.id === "string");
}

/**
 * What a layout changes, over what the layout it extends changes: groups are
 * joined key by key, an item of a list is joined with the one of the same `id`
 * and an item whose `id` is new is added, and anything else is replaced.
 */
function joinChanges(extended: unknown, own: unknown): unknown {
  if (isValues(extended) && isValues(own)) {
    const joined: LayoutValues = Object.fromEntries(ownEntries(extended));
    for (const [key, value] of ownEntries(own)) {
      joined[key] = Object.hasOwn(joined, key) ? joinChanges(joined[key], value) : value;
    }
    return joined;
  }
  if (isIdentifiedList(extended) && isIdentifiedList(own)) {
    const changed = new Map(own.map((item) => [item.id, item]));
    const known = new Set(extended.map((item) => item.id));
    return [
      ...extended.map((item) => (changed.has(item.id) ? joinChanges(item, changed.get(item.id)) : item)),
      ...own.filter((item) => !known.has(item.id)),
    ];
  }
  return own;
}

function isExtendedLayout(value: unknown): value is ExtendedLayout {
  return isValues(value) && typeof value.id === "string" && (value.overrides === undefined || isValues(value.overrides));
}

/**
 * What a layout changes, with what the layouts it extends change under it.
 * `chain` is the way from the first layout down to this one.
 */
function changesOf(layout: ExtendedLayout, layouts: readonly unknown[], chain: readonly string[]): LayoutValues {
  const own = layout.overrides ?? {};
  const named = layout.extends;
  if (named === undefined) return own;
  if (typeof named !== "string") throw new TypeError(`Layout "${layout.id}" must name in "${EXTENDS_KEY}" the id of one layout`);
  if (chain.includes(named)) throw new Error(`Layout "${chain[0]}" extends itself (${[...chain, named].join(" → ")})`);
  const extended = layouts.find((candidate): candidate is ExtendedLayout => isExtendedLayout(candidate) && candidate.id === named);
  if (!extended) throw new Error(`Layout "${layout.id}" extends "${named}", which the catalogue does not have`);
  return joinChanges(changesOf(extended, layouts, [...chain, named]), own) as LayoutValues;
}

/** What a layout changes, with the colors its texts name taken from the palette. */
function withPaletteColors(value: unknown, colors: Record<string, string>): unknown {
  if (typeof value === "string") return resolveRule(value, colors);
  if (Array.isArray(value)) return value.map((item) => withPaletteColors(item, colors));
  if (isValues(value)) return Object.fromEntries(ownEntries(value).map(([key, item]) => [key, withPaletteColors(item, colors)]));
  return value;
}

function expandUnordered(base: LayoutsBase, layout: LayoutDefinition, layouts: readonly unknown[]): LayoutValues {
  const modeDefaults = Object.hasOwn(base.modes, layout.mode) ? base.modes[layout.mode] : undefined;
  if (!isValues(modeDefaults)) throw new Error(`Layout "${layout.id}" has unknown mode "${layout.mode}"`);
  const template: LayoutValues = {};
  for (const key of IDENTITY_KEYS) {
    template[key] = Object.hasOwn(layout, key) ? layout[key] : base.shared[key];
  }
  template.colors = Object.fromEntries(ownEntries(layout.colors));
  const body = mergeInto(mergeInto({}, withoutIdentity(base.shared)), modeDefaults);
  mergeInto(body, resolveDerived(base.derived ?? {}, layout.colors));
  mergeInto(body, withPaletteColors(changesOf(layout, layouts, [layout.id]), layout.colors) as LayoutValues);
  return { ...template, ...body };
}

/**
 * Template precedence: shared < mode < derived < overrides, the overrides of
 * the layout it extends before its own. `layouts` are the layouts of the
 * index, where the one it extends is looked for.
 */
export function expandLayout(base: LayoutsBase, layout: LayoutDefinition, layouts: readonly unknown[] = []): LayoutValues {
  return orderKeys(expandUnordered(base, layout, layouts)) as LayoutValues;
}

function isLayoutsBase(value: unknown): value is LayoutsBase {
  return isValues(value) && isValues(value.shared) && isValues(value.modes)
    && (value.derived === undefined || isValues(value.derived));
}

function isLayoutDefinition(value: unknown): value is LayoutDefinition {
  return isValues(value) && typeof value.id === "string" && typeof value.mode === "string"
    && isValues(value.colors) && Object.values(value.colors).every((color) => typeof color === "string")
    && (value.extends === undefined || typeof value.extends === "string")
    && (value.overrides === undefined || isValues(value.overrides));
}

/**
 * The template of a layout whose index carries what it is made of. `layouts`
 * are the layouts of that index, for one that extends another. Nothing when
 * the index does not carry it, or when the layout cannot be drawn from it: the
 * file of the layout is then the one to read.
 */
export function templateFromIndex(base: unknown, layout: unknown, layouts?: unknown): LayoutValues | undefined {
  if (!isLayoutsBase(base) || !isLayoutDefinition(layout)) return undefined;
  try {
    return expandLayout(base, layout, Array.isArray(layouts) ? layouts : []);
  } catch {
    return undefined;
  }
}
