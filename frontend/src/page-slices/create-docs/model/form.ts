import { isJsonObject, plainText, type JsonObject, type JsonValue } from "./project";

/** Where a value is inside another: the keys and the positions that lead to it. */
export type FieldPath = readonly (string | number)[];

/** Any position of a list, in the name of a place. */
const EACH = "*";

/** Where a field is, whatever the position of the items that hold it: `items.*.title` for the title of any item. */
export const placeName = (path: FieldPath): string => path.map(step => (typeof step === "number" ? EACH : step)).join(".");

/** A field as its user is told of it: the names that lead to it, one after the other. */
export const fieldLabel = (path: FieldPath): string => path.join(" › ");

export function valueAt(value: JsonValue | undefined, path: FieldPath): JsonValue | undefined {
  let current = value;
  for (const step of path) {
    if (Array.isArray(current) && typeof step === "number") current = current[step];
    else if (isJsonObject(current) && typeof step === "string") current = current[step];
    else return undefined;
  }
  return current;
}

/** A copy of `value` in which what is at `path` is the result of `change`; nothing else is touched. */
function changedAt(value: JsonValue, path: FieldPath, change: (current: JsonValue | undefined) => JsonValue): JsonValue {
  if (path.length === 0) return change(value);
  const [step, ...rest] = path;
  if (Array.isArray(value) && typeof step === "number") {
    return value.map((item, position) => (position === step ? changedAt(item, rest, change) : item));
  }
  if (isJsonObject(value) && typeof step === "string") {
    return { ...value, [step]: changedAt(value[step] ?? null, rest, change) };
  }
  return value;
}

export function withValueAt(value: JsonValue, path: FieldPath, next: JsonValue): JsonValue {
  return changedAt(value, path, () => next);
}

/** Settings with a value at a path; a group they have not yet is made on the way. */
export function withSettingAt(settings: JsonValue | undefined, path: FieldPath, value: JsonValue): JsonValue {
  const [step, ...rest] = path;
  if (step === undefined) return value;
  if (typeof step === "number") {
    return Array.isArray(settings) ? settings.map((item, position) => (position === step ? withSettingAt(item, rest, value) : item)) : settings ?? null;
  }
  const held = isJsonObject(settings) ? settings : {};
  return { ...held, [step]: withSettingAt(held[step], rest, value) };
}

/** Settings without the value at a path, nor the groups that held nothing else. */
export function withoutSettingAt(settings: JsonObject, [step, ...rest]: FieldPath): JsonObject {
  const held = typeof step === "string" ? settings[step] : undefined;
  if (held === undefined) return settings;
  const left = rest.length > 0 && isJsonObject(held) ? withoutSettingAt(held, rest) : {};
  const { [String(step)]: _, ...others } = settings;
  return Object.keys(left).length === 0 ? others : { ...settings, [String(step)]: left };
}

/** Without the key or the item at `path`. */
export function withoutValueAt(value: JsonValue, path: FieldPath): JsonValue {
  const last = path.at(-1);
  return changedAt(value, path.slice(0, -1), (parent) => {
    if (Array.isArray(parent)) return parent.filter((_, position) => position !== last);
    if (isJsonObject(parent)) return Object.fromEntries(Object.entries(parent).filter(([key]) => key !== last));
    return parent ?? null;
  });
}

/** The list at `path` with one item at another position. */
export function withMovedItem(value: JsonValue, path: FieldPath, move: { from: number; to: number }): JsonValue {
  return changedAt(value, path, (list) => {
    if (!Array.isArray(list) || move.to < 0 || move.to >= list.length) return list ?? null;
    const next = [...list];
    next.splice(move.to, 0, ...next.splice(move.from, 1));
    return next;
  });
}

/**
 * The list at `path` with the item at `position` under the one before it: the
 * last of what that one keeps under `key`. The first item of a list stays where
 * it is, since there is none before it.
 */
export function withNestedItem(value: JsonValue, path: FieldPath, position: number, key: string): JsonValue {
  return changedAt(value, path, (list) => {
    if (!Array.isArray(list)) return list ?? null;
    const item = list[position];
    const holder = list[position - 1];
    if (item === undefined || !isJsonObject(holder)) return list;
    const held = Array.isArray(holder[key]) ? holder[key] : [];
    const next = [...list];
    next.splice(position - 1, 2, { ...holder, [key]: [...held, item] });
    return next;
  });
}

/**
 * The item at `position` of the list at `path`, taken out to the list above,
 * right after the item that held it. An item of a list no item holds stays
 * where it is.
 */
export function withUnnestedItem(value: JsonValue, path: FieldPath, position: number): JsonValue {
  const key = path.at(-1);
  const holderPosition = path.at(-2);
  if (typeof key !== "string" || typeof holderPosition !== "number") return value;
  return changedAt(value, path.slice(0, -2), (list) => {
    if (!Array.isArray(list)) return list ?? null;
    const holder = list[holderPosition];
    const held = isJsonObject(holder) ? holder[key] : undefined;
    if (!isJsonObject(holder) || !Array.isArray(held) || held[position] === undefined) return list;
    const next = [...list];
    next.splice(holderPosition, 1, { ...holder, [key]: held.filter((_, index) => index !== position) }, held[position]);
    return next;
  });
}

/** Whether a value, or anything inside it, is named or says what a filter asks for, which is written without capitals. */
export function isFoundBy(filter: string, name: string, value: JsonValue): boolean {
  if (!filter || name.toLowerCase().includes(filter)) return true;
  if (Array.isArray(value)) return value.some(item => isFoundBy(filter, "", item));
  if (isJsonObject(value)) return Object.entries(value).some(([key, item]) => isFoundBy(filter, key, item));
  return String(value ?? "").toLowerCase().includes(filter);
}

/** One of the values a field is chosen from. */
export interface Choice {
  id: string;
  label: string;
}

/** The limits a number is moved between, and how far each step of it goes. */
export interface NumberRange {
  min: number;
  max: number;
  step: number;
}

/** What the form of a value knows besides the value. */
export interface FormHints {
  /** What a field is chosen from; null for a field that is written. */
  choices: (path: FieldPath, value: JsonValue) => readonly Choice[] | null;
  /** What the first item of the list at a path starts as. */
  template: (path: FieldPath, value: JsonValue) => JsonValue;
  /** The keys the object at a path may have or go without, each with what it starts as when it is given. */
  options: (path: FieldPath, value: JsonValue) => JsonObject;
  /** Whether the field at a path is shown and cannot be changed. */
  locked: (path: FieldPath) => boolean;
  /** The key the items of the list at a path keep other items under, for a list whose items go inside one another; null for any other list. */
  nesting: (path: FieldPath) => string | null;
  /** Whether the field at a path names an icon, which is chosen among the icons there are. */
  icon: (path: FieldPath) => boolean;
  /** Whether the field at a path is written as well as chosen: its choices are what is known, and anything else can be typed. */
  written: (path: FieldPath) => boolean;
  /** What the number or the measure at a path is moved between, for one that has limits; null for one that is only written. */
  range: (path: FieldPath, value: JsonValue) => NumberRange | null;
}

/** The hints of a form that knows nothing but its value. */
export const PLAIN_HINTS: FormHints = {
  choices: () => null,
  template: () => "",
  options: () => ({}),
  locked: () => false,
  nesting: () => null,
  icon: () => false,
  written: () => false,
  range: () => null,
};

/** Values as the choices of a field, each named as it is written. */
export const choicesOf = (values: readonly string[]): Choice[] => values.map(value => ({ id: value, label: value }));

/** The same shape with nothing written in it: what a new item of a list starts as. */
export function blankLike(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return [];
  if (isJsonObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, blankLike(item)]));
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  return "";
}

/** The largest id anywhere inside a value. */
function largestId(value: JsonValue): number {
  if (Array.isArray(value)) return Math.max(0, ...value.map(largestId));
  if (!isJsonObject(value)) return 0;
  return Math.max(typeof value.id === "number" ? value.id : 0, ...Object.values(value).map(largestId));
}

/**
 * A new item for the list at `path`: `template` when the list is known to have
 * one, or else an item shaped like the last. An item with a numeric id is given
 * one no other item of the whole value has.
 */
export function withNewItem(value: JsonValue, path: FieldPath, template: JsonValue = ""): JsonValue {
  return changedAt(value, path, (list) => {
    const items = Array.isArray(list) ? list : [];
    const last = items.at(-1);
    const blank = template === "" && last !== undefined ? blankLike(last) : template;
    const item = isJsonObject(blank) && typeof blank.id === "number" ? { ...blank, id: largestId(value) + 1 } : blank;
    return [...items, item];
  });
}

/** What an item of a list is called in its row: its title, in the language asked for when it has one. */
export function labelOf(item: JsonValue, language: string): string {
  if (!isJsonObject(item)) return plainText(item);
  const named = (candidate: JsonValue | undefined): string => {
    if (typeof candidate === "string" || typeof candidate === "number") return String(candidate);
    if (!isJsonObject(candidate)) return "";
    return named(candidate[language]) || named(candidate.en) || named(candidate.title) || named(Object.values(candidate)[0]);
  };
  return named(item.title) || named(item.label) || named(item[language]) || named(item.name) || named(item.id) || named(item.type);
}

/** Whether a value is a text in several languages: an object of texts only, such as a title. */
export function isLocalizedText(value: JsonValue | undefined, languages: readonly string[]): value is JsonObject {
  if (!isJsonObject(value)) return false;
  const entries = Object.entries(value);
  return entries.length > 0 && entries.every(([key, text]) => typeof text === "string" && languages.includes(key));
}
