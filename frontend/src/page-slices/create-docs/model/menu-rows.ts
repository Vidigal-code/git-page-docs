import { CONTENT_TYPE_IDS, MENU_LIST_KEY, MENU_LIST_KEYS, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import { isLeftAlone, removeWithPages } from "./arrangement";
import { listComposedPages, openersOf, pageTarget, removeComposedPage, routesOfType, type ContainerRef } from "./containers";
import { menuTargets, takeMenuItem, targetsIn, type MenuRowText } from "./menus";
import { StudioError, format, readConfig, versionPath, type JsonObject, type JsonValue, type Project } from "./project";

/** A row of the menu, as the page draws it: an item, or the heading of the menu of one type. */
export interface MenuRow extends MenuRowText {
  /** The type whose menu the row is the heading of; absent for an item. */
  section?: ContentTypeId;
}

/** Takes a row out of the menus of a version, with the rows under it. What was taken is returned: nothing, when no menu has that row. */
function takeRow(config: JsonObject, row: MenuRow): JsonValue[] {
  if (row.section) {
    const key = MENU_LIST_KEY[row.section];
    const menu = config[key];
    if (!Array.isArray(menu)) return [];
    config[key] = [];
    return menu;
  }
  for (const key of MENU_LIST_KEYS) {
    const menu = config[key];
    const { kept, taken } = takeMenuItem(Array.isArray(menu) ? menu : [], row);
    if (!taken) continue;
    config[key] = kept;
    return [taken];
  }
  return [];
}

/** The containers of a version that answer to something `targets` names. */
function openedBy(config: JsonObject, targets: ReadonlySet<string>): ContainerRef[] {
  return CONTENT_TYPE_IDS.flatMap(type => routesOfType(config, type).flatMap((route): ContainerRef[] => {
    const { id } = route;
    return typeof id === "number" && openersOf(id, route).some(opener => targets.has(opener)) ? [{ type, id }] : [];
  }));
}

/**
 * Removes a row of the menu where the menu draws it, with the rows under it;
 * the heading of a menu takes every row of that menu. What only those rows
 * led to goes with them: a container, with its files and the pages only it
 * showed, and a page made of several, with the containers only it showed.
 * What something else still leads to stays: another row, a page that shows
 * it, a container that pages through it.
 */
export function removeMenuRow(files: Project, row: MenuRow): Project {
  const path = versionPath(files);
  const config = readConfig(files, path);
  const taken = takeRow(config, row);
  if (taken.length === 0) throw new StudioError("unknownPart", row.title);
  const targets = new Set(targetsIn(taken));
  const stillOpened = menuTargets(config);
  const led = openedBy(config, targets);
  let next: Project = { ...files, [path]: format(config) };
  for (const page of listComposedPages(next)) {
    const target = pageTarget(page.id);
    if (!targets.has(target) || stillOpened.has(target)) continue;
    next = removeComposedPage(next, page.id);
    led.push(...page.blocks);
  }
  for (const ref of led) {
    // What went with something removed before it is no longer there, and so is not left alone.
    if (isLeftAlone(readConfig(next, path), ref)) next = removeWithPages(next, ref);
  }
  return next;
}
