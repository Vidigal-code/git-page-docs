import { MENU_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { isJsonObject, type JsonObject, type JsonValue } from "./project";

/** Where a menu item keeps the items under it. */
export const SUBMENUS = "submenus";

/** What a menu item says in one language: its title and what it opens. */
export type MenuText = JsonObject & { pathClick: string };

const isMenuText = (value: JsonValue): value is MenuText => isJsonObject(value) && typeof value.pathClick === "string";

/** The items of a menu with what each says in a language as `change` leaves it; the items under other items too. */
function withTexts(nodes: readonly JsonValue[], change: (text: MenuText, language: string) => JsonObject): JsonValue[] {
  return nodes.map((node): JsonValue => {
    if (!isJsonObject(node)) return node;
    const next: JsonObject = {};
    for (const [key, value] of Object.entries(node)) {
      if (key === SUBMENUS && Array.isArray(value)) next[key] = withTexts(value, change);
      else next[key] = isMenuText(value) ? change(value, key) : value;
    }
    return next;
  });
}

/** Changes what every menu item of a version says in each language. */
export function changeMenuTexts(config: JsonObject, change: (text: MenuText, language: string) => JsonObject): void {
  for (const key of MENU_LIST_KEYS) {
    const menus = config[key];
    if (Array.isArray(menus)) config[key] = withTexts(menus, change);
  }
}

/** What the items of a menu open, the items under other items included. */
export function targetsIn(nodes: readonly JsonValue[]): string[] {
  return nodes.filter(isJsonObject).flatMap(node => Object.entries(node).flatMap(([key, value]): string[] => {
    if (key === SUBMENUS && Array.isArray(value)) return targetsIn(value);
    return isMenuText(value) ? [value.pathClick] : [];
  }));
}

/** What a row of the menu shows of the item it is: its title and what it opens, in the language being read. */
export interface MenuRowText {
  title: string;
  pathClick: string;
}

/** Whether an item says, in some language, what a row of the menu shows. */
function saysRow(node: JsonObject, { title, pathClick }: MenuRowText): boolean {
  return Object.values(node).some(text => isMenuText(text) && text.title === title && text.pathClick === pathClick);
}

/**
 * Takes the item a row of the menu shows out of a list of items, with the
 * items under it: the first one that says what the row shows, at any depth.
 * Nothing is taken from a list with no such item.
 */
export function takeMenuItem(nodes: readonly JsonValue[], row: MenuRowText): { kept: JsonValue[]; taken?: JsonObject } {
  let taken: JsonObject | undefined;
  const kept = nodes.flatMap((node): JsonValue[] => {
    if (taken || !isJsonObject(node)) return [node];
    if (saysRow(node, row)) {
      taken = node;
      return [];
    }
    const under = node[SUBMENUS];
    const inner = Array.isArray(under) ? takeMenuItem(under, row) : undefined;
    taken = inner?.taken;
    return [inner?.taken ? { ...node, [SUBMENUS]: inner.kept } : node];
  });
  return { kept, taken };
}

/** Everything the menus of a version open, in any language. */
export function menuTargets(config: JsonObject): Set<string> {
  return new Set(MENU_LIST_KEYS.flatMap((key) => {
    const menus = config[key];
    return Array.isArray(menus) ? targetsIn(menus) : [];
  }));
}
