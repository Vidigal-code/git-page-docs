import { CONTENT_TYPE_IDS, HIERARCHY_KEY, ROUTE_LIST_KEY, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import { PAGE_BLOCK_TYPES, getPageCompositions } from "@/entities/docs";
import { DEFAULT_HIERARCHY } from "@/shared/config/constants";
import { addShownContainer, copyContainer, openersOf, pageTarget, projectLanguages, removeContainer, routesOfType, type Added, type ContainerRef } from "./containers";
import type { FieldPath } from "./form";
import { changeMenuTexts, menuTargets } from "./menus";
import { StudioError, format, isJsonObject, isOneOf, listOf, nextId, readConfig, root, siteOf, versionPath, type JsonObject, type JsonValue, type Project } from "./project";

/** A container as its page shows it. */
export interface PageBlock extends ContainerRef {
  /** What the page calls it, for a page made of several containers. */
  name?: string;
}

/** What a page shows, from top to bottom. */
export interface PageBlocks {
  /** Whether the page is made of containers it names; any other page shows every container that has its id. */
  isComposed: boolean;
  blocks: PageBlock[];
}

/** Where a container is in the page that shows it. */
export interface BlockPlace {
  pageId: number;
  /** Its position among what the page shows. */
  position: number;
}

/** A container as its page knows it, wherever it stands there: a page made of several calls each by a name of its own, and any other shows one of each type. */
export interface ShownBlock {
  pageId: number;
  name?: string;
}

/** The place a type takes when nothing gives it one: after every type that has one. */
const UNPLACED = 999;

/** A page made of several containers, as its version keeps it. */
interface Composition {
  page: JsonObject;
  /** Everything the page lists, whether the site can show it or not. */
  entries: JsonValue[];
  /** Where each block the site shows is in that list. */
  slots: number[];
}

function compositionOf(config: JsonObject, pageId: number): Composition | undefined {
  const pages = Array.isArray(config.pages) ? config.pages.filter(isJsonObject) : [];
  const page = pages.find(candidate => candidate.id === pageId);
  if (!page || !Array.isArray(page.blocks)) return undefined;
  const [shown] = getPageCompositions([page]);
  if (!shown) return undefined;
  // The site shows the very entries it accepts, so each is found where the page lists it.
  const accepted = new Set<unknown>(shown.blocks);
  const entries = page.blocks;
  return { page, entries, slots: entries.flatMap((entry, slot) => (accepted.has(entry) ? [slot] : [])) };
}

function blockOf(entry: JsonValue): PageBlock[] {
  if (!isJsonObject(entry) || !isOneOf(CONTENT_TYPE_IDS, entry.type) || typeof entry.routeId !== "number" || typeof entry.id !== "string") return [];
  return [{ type: entry.type, id: entry.routeId, name: entry.id }];
}

/** The place each type has in a page of one id: what the first of its routes says, or its version, or its site, or else what every site starts with. */
function typePlaces(files: Project, config: JsonObject, routes: readonly JsonObject[]): JsonObject {
  const ofRoute = routes.map(route => route.hierarchyPage).find(isJsonObject);
  if (ofRoute) return ofRoute;
  if (isJsonObject(config.hierarchyPage)) return config.hierarchyPage;
  const ofSite = files[root] ? readConfig(files, root).hierarchyPage : undefined;
  return isJsonObject(ofSite) ? ofSite : { ...DEFAULT_HIERARCHY };
}

/** The types in the order a page draws them. */
function orderedTypes(types: readonly ContentTypeId[], places: JsonObject): ContentTypeId[] {
  const placeOf = (type: ContentTypeId): number => {
    const place = places[HIERARCHY_KEY[type]];
    return typeof place === "number" ? place : UNPLACED;
  };
  return [...types].sort((one, other) => placeOf(one) - placeOf(other));
}

/** The routes that have an id, by their type. */
function routesWithId(config: JsonObject, id: number): Map<ContentTypeId, JsonObject> {
  const found = new Map<ContentTypeId, JsonObject>();
  for (const type of CONTENT_TYPE_IDS) {
    const route = routesOfType(config, type).find(candidate => candidate.id === id);
    if (route) found.set(type, route);
  }
  return found;
}

/** Whether the site of a documentation draws its PDF documents; it does unless it says otherwise. */
function drawsPdf(files: Project): boolean {
  const { pdf } = siteOf(files);
  return !(isJsonObject(pdf) && pdf.enabled === false);
}

function blocksIn(files: Project, config: JsonObject, pageId: number): PageBlocks {
  const routes = routesWithId(config, pageId);
  // A route and a page made of several with one id are one page: the one of the route.
  if (routes.size > 0) {
    const drawn = [...routes.keys()].filter(type => type !== "pdf" || drawsPdf(files));
    const order = orderedTypes(drawn, typePlaces(files, config, [...routes.values()]));
    return { isComposed: false, blocks: order.map(type => ({ type, id: pageId })) };
  }
  const composition = compositionOf(config, pageId);
  if (!composition) return { isComposed: false, blocks: [] };
  return { isComposed: true, blocks: composition.slots.flatMap(slot => blockOf(composition.entries[slot])) };
}

/** What a page shows, in the order the site draws it. */
export function pageBlocks(files: Project, pageId: number): PageBlocks {
  return blocksIn(files, readConfig(files, versionPath(files)), pageId);
}

/** Where a container the site drew is among what its page shows: by its name in a page made of several, or else by its type. -1 when the page does not show it. */
export function positionIn({ blocks }: PageBlocks, shown: { type: ContentTypeId; name?: string }): number {
  return blocks.findIndex(block => (shown.name === undefined ? block.type === shown.type : block.name === shown.name));
}

/** Where a version keeps what a page made of several containers says of one of them; undefined for any other page. */
export function blockEntryPath(config: JsonObject, { pageId, name }: ShownBlock): FieldPath | undefined {
  // A route and a page made of several with one id are one page: the one of the route.
  const composition = name === undefined || routesWithId(config, pageId).size > 0 ? undefined : compositionOf(config, pageId);
  if (!composition || !Array.isArray(config.pages)) return undefined;
  const { page, entries, slots } = composition;
  const slot = slots.find(each => blockOf(entries[each]).some(block => block.name === name));
  return slot === undefined ? undefined : ["pages", config.pages.indexOf(page), "blocks", slot];
}

function moved<Item>(items: readonly Item[], { from, to }: { from: number; to: number }): Item[] {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/**
 * Gives a container another position in its page. A page made of several has
 * its blocks in another order; a page of one id says the order of its types,
 * on every route that has the id, since the site reads it from the first.
 */
export function moveBlock(files: Project, pageId: number, move: { from: number; to: number }): Project {
  const path = versionPath(files);
  const config = readConfig(files, path);
  const { isComposed, blocks } = blocksIn(files, config, pageId);
  const isInside = (position: number): boolean => Number.isInteger(position) && position >= 0 && position < blocks.length;
  if (move.from === move.to || !isInside(move.from) || !isInside(move.to)) return files;
  const composition = isComposed ? compositionOf(config, pageId) : undefined;
  if (composition) {
    const { page, entries, slots } = composition;
    const next = [...entries];
    // An entry the site cannot show stays where it is: only what is shown changes places.
    moved(slots.map(slot => entries[slot]), move).forEach((entry, position) => {
      next[slots[position]] = entry;
    });
    page.blocks = next;
  } else {
    const routes = routesWithId(config, pageId);
    const first = moved(blocks.map(block => block.type), move);
    const others = orderedTypes(CONTENT_TYPE_IDS, typePlaces(files, config, [...routes.values()])).filter(type => !first.includes(type));
    const places = Object.fromEntries([...first, ...others].map((type, place) => [HIERARCHY_KEY[type], place]));
    for (const route of routes.values()) route.hierarchyPage = { ...places };
  }
  return { ...files, [path]: format(config) };
}

/** A name no entry of a page has yet. */
export function blockName(entries: readonly JsonValue[]): string {
  const used = new Set(entries.map(entry => (isJsonObject(entry) ? entry.id : undefined)));
  let count = entries.length + 1;
  while (used.has(`block-${count}`)) count++;
  return `block-${count}`;
}

/** What opens a page of one id: everything a menu item may name to open one of its routes. */
function pageOpeners(pageId: number, routes: Iterable<JsonObject>): Set<string> {
  return new Set([...routes].flatMap(route => openersOf(pageId, route)));
}

/**
 * Adds a copy of a container right below it, with files of its own. A page
 * made of several containers takes the copy as its next block. A page of one
 * id becomes a page made of what it showed and of the copy, and the menu items
 * that opened it open that page, whose id is the one given back.
 */
export function duplicateBlock(files: Project, { pageId, position }: BlockPlace): Added {
  const shown = pageBlocks(files, pageId);
  const source = shown.blocks[position];
  if (!source) throw new StudioError("unknownPart");
  const unfit = shown.blocks.find(block => !isOneOf(PAGE_BLOCK_TYPES, block.type));
  if (unfit) throw new StudioError("notComposable", unfit.type);
  const copy = copyContainer(files, source);
  const path = versionPath(copy.files);
  const config = readConfig(copy.files, path);
  const composition = shown.isComposed ? compositionOf(config, pageId) : undefined;
  if (composition) {
    const { entries, slots } = composition;
    entries.splice(slots[position] + 1, 0, { id: blockName(entries), type: source.type, routeId: copy.id });
    return { files: { ...copy.files, [path]: format(config) }, id: pageId };
  }
  const id = nextId(config);
  const blocks = [...shown.blocks.slice(0, position + 1), { type: source.type, id: copy.id }, ...shown.blocks.slice(position + 1)];
  listOf(config, "pages").push({ id, blocks: blocks.map((block, index) => ({ id: `block-${index + 1}`, type: block.type, routeId: block.id })) });
  const openers = pageOpeners(pageId, routesWithId(config, pageId).values());
  changeMenuTexts(config, text => (openers.has(text.pathClick) ? { ...text, pathClick: pageTarget(id) } : text));
  return { files: { ...copy.files, [path]: format(config) }, id };
}

/** Whether a page made of several containers shows a container. */
function isBlockOf(page: JsonValue, { type, id }: ContainerRef): boolean {
  return isJsonObject(page) && Array.isArray(page.blocks) && page.blocks.some(block => isJsonObject(block) && block.type === type && block.routeId === id);
}

/** What a container lists of the pages it shows one at a time, as its route keeps it. */
function listedPages(route: JsonObject | undefined): JsonValue[] {
  const pagination = route?.pagination;
  return isJsonObject(pagination) && Array.isArray(pagination.items) ? pagination.items : [];
}

/** Where a version keeps what a container says of a page it goes through; undefined for a page it does not list. */
export function sequenceEntryPath(config: JsonObject, owner: ContainerRef, page: ContainerRef): FieldPath | undefined {
  const key = ROUTE_LIST_KEY[owner.type];
  const routes = config[key];
  if (!Array.isArray(routes) || owner.type !== page.type) return undefined;
  const at = routes.findIndex(route => isJsonObject(route) && route.id === owner.id);
  const route = routes[at];
  const item = isJsonObject(route) ? listedPages(route).findIndex(listed => isJsonObject(listed) && listed.routeId === page.id) : -1;
  return item < 0 ? undefined : [key, at, "pagination", "items", item];
}

/** The pages of a container as its route lists them; one that lists none shows itself alone, and starts its pages with itself. */
function sequenceItems(route: JsonObject): JsonValue[] {
  const listed = listedPages(route);
  return listed.length > 0 ? listed : [{ routeId: route.id }];
}

/** A container showing other pages, one at a time, besides whatever else it says of them. */
function withSequence(route: JsonObject, items: JsonValue[]): void {
  route.pagination = { ...(isJsonObject(route.pagination) ? route.pagination : {}), items };
}

/** Whether a container shows another as one of its pages. */
function paginates(route: JsonObject, id: number): boolean {
  return route.id !== id && listedPages(route).some(item => isJsonObject(item) && item.routeId === id);
}

/** The pages a container shows one at a time: the ones it lists that are there, or else itself alone. */
export function sequenceOf(files: Project, { type, id }: ContainerRef): ContainerRef[] {
  const routes = routesOfType(readConfig(files, versionPath(files)), type);
  const known = new Set(routes.map(route => route.id));
  const pages = listedPages(routes.find(route => route.id === id))
    .flatMap(item => (isJsonObject(item) && typeof item.routeId === "number" && known.has(item.routeId) ? [{ type, id: item.routeId }] : []));
  return pages.length > 0 ? pages : [{ type, id }];
}

/** Whether a container is there with nothing that leads to it: no page that shows it, no container that pages through it, no menu item. */
export function isLeftAlone(config: JsonObject, ref: ContainerRef): boolean {
  const routes = routesOfType(config, ref.type);
  const route = routes.find(candidate => candidate.id === ref.id);
  if (!route) return false;
  if (listOf(config, "pages").some(page => isBlockOf(page, ref)) || routes.some(other => paginates(other, ref.id))) return false;
  const opened = menuTargets(config);
  return !openersOf(ref.id, route).some(opener => opened.has(opener));
}

/**
 * Removes a container and, with it, the pages only it showed one at a time. A
 * page of its sequence stays when anything else leads to it: a page that shows
 * it, another container that pages through it, or a menu item.
 */
export function removeWithPages(files: Project, ref: ContainerRef): Project {
  const pages = new Set(sequenceOf(files, ref).map(page => page.id));
  pages.delete(ref.id);
  let next = removeContainer(files, ref);
  for (const id of pages) {
    const page: ContainerRef = { type: ref.type, id };
    // A page that already went with another page of the sequence is no longer there.
    if (isLeftAlone(readConfig(next, versionPath(next)), page)) next = removeWithPages(next, page);
  }
  return next;
}

/**
 * Takes a container out of its page. A page made of several loses the block,
 * and the container goes with it when nothing else leads to it: no other page,
 * no other container, no menu item. A page of one id loses the container, its
 * files and what opened it. A container that goes takes the pages only it
 * showed.
 */
export function removeBlock(files: Project, { pageId, position }: BlockPlace): Project {
  const path = versionPath(files);
  const config = readConfig(files, path);
  const { blocks } = blocksIn(files, config, pageId);
  const block = blocks[position];
  if (!block) throw new StudioError("unknownPart");
  const composition = compositionOf(config, pageId);
  if (block.name === undefined || !composition) return removeWithPages(files, block);
  const { page, entries, slots } = composition;
  page.blocks = entries.filter((_, slot) => slot !== slots[position]);
  const next: Project = { ...files, [path]: format(config) };
  return isLeftAlone(config, block) ? removeWithPages(next, block) : next;
}

/**
 * Adds a page to the ones a container shows one at a time: a container of the
 * same type, written in every language of the documentation, that no menu
 * opens. A container that showed itself alone starts its pages with itself.
 */
export function addSequencePage(files: Project, { type, id }: ContainerRef, title: string): Added {
  // The site pages through the types a page can be made of, and through no other.
  if (!isOneOf(PAGE_BLOCK_TYPES, type)) throw new StudioError("notComposable", type);
  const added = addShownContainer(files, { type, title, languages: projectLanguages(files) });
  const path = versionPath(added.files);
  const config = readConfig(added.files, path);
  const route = routesOfType(config, type).find(candidate => candidate.id === id);
  if (!route) throw new StudioError("unknownPart");
  withSequence(route, [...sequenceItems(route), { routeId: added.id }]);
  return { files: { ...added.files, [path]: format(config) }, id: added.id };
}

/**
 * Adds a copy of a page of a sequence right after it, with files of its own:
 * the container shows the copy as its next page. What the sequence says of
 * the page that is copied, as another title for it, stays with that page.
 */
export function duplicateSequencePage(files: Project, owner: ContainerRef, page: ContainerRef): Added {
  if (owner.type !== page.type || !sequenceOf(files, owner).some(shown => shown.id === page.id)) throw new StudioError("unknownPart");
  const copy = copyContainer(files, page);
  const path = versionPath(copy.files);
  const config = readConfig(copy.files, path);
  const routes = routesOfType(config, owner.type);
  const route = routes.find(candidate => candidate.id === owner.id);
  const copied = routes.find(candidate => candidate.id === copy.id);
  if (!route || !copied) throw new StudioError("unknownPart");
  // The copy is a page of the sequence: it shows itself alone, whatever the page it copies showed.
  delete copied.pagination;
  const items = sequenceItems(route);
  const after = items.findIndex(item => isJsonObject(item) && item.routeId === page.id) + 1;
  withSequence(route, [...items.slice(0, after), { routeId: copy.id }, ...items.slice(after)]);
  return { files: { ...copy.files, [path]: format(config) }, id: copy.id };
}
