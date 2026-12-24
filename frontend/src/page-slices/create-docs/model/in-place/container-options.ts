import { ROUTE_DEFAULTS_KEY, ROUTE_LIST_KEY, ROUTE_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { blockEntryPath, sequenceEntryPath, type ShownBlock } from "../arrangement";
import type { ContainerRef } from "../containers";
import { valueAt, withSettingAt, withoutSettingAt, type FieldPath } from "../form";
import { containerRoute, writePart } from "../parts";
import { StudioError, asObject, format, isJsonObject, readConfig, siteOf, versionPath, type JsonObject, type JsonValue, type Project } from "../project";

/** A container as a page draws it: alone, or among the pages of another, whose options it takes where nothing else says them. */
export interface DrawnContainer {
  /** Absent for what the page draws once, whatever it shows. */
  container?: ContainerRef;
  /** The container that shows this one among its pages. */
  owner?: ContainerRef;
  /** Which one it is of the containers of its page, which may show the same one more than once. */
  block?: ShownBlock;
}

/** A container a page shows, for what is never of the page alone. */
export interface ShownContainer extends DrawnContainer {
  container: ContainerRef;
}

/** The options of a container as its site reads them. */
export interface ContainerOptions {
  /**
   * Each as the first that says it does: what shows the container, for the few
   * options that are said there, the container, its version for every
   * container, or the one that shows it. A group of options is taken whole
   * from one of these three.
   */
  told: JsonObject;
  /** Whether what an option says is said for every container, by their version. */
  isOfEvery: (path: FieldPath) => boolean;
}

const versionOf = (files: Project): JsonObject => readConfig(files, versionPath(files));
const listIn = (config: JsonObject, key: string): JsonObject[] => (Array.isArray(config[key]) ? config[key].filter(isJsonObject) : []);
/** What a version says for every container. */
const sharedOf = (config: JsonObject): JsonObject => asObject(config[ROUTE_DEFAULTS_KEY]);
const isSaid = (options: JsonObject, [key]: FieldPath): boolean => Object.hasOwn(options, String(key));

/** What a container that goes through pages says of each of them in its list, in the place of what the page says of itself. */
const SAID_IN_LIST: readonly string[] = ["title", "description"];
/** What a page made of several containers says of each: a group whose options go over the ones of the container, one by one. */
const SAID_BY_PAGE = "backToTop";

/** What is said of a container where it is shown, over what it says of itself. */
interface Showing {
  /** Where its version keeps it. */
  at: FieldPath;
  options: JsonObject;
}

/** The two configurations the options of a container are in. */
interface Configs {
  config: JsonObject;
  site: JsonObject;
}

const showing = (config: JsonObject, at: FieldPath, names: readonly string[]): Showing => ({
  at,
  options: Object.fromEntries(Object.entries(asObject(valueAt(config, at))).filter(([name, value]) => names.includes(name) && Boolean(value))),
});

/** Everything that shows a container and says something of it there. */
function showingsOf({ config, site }: Configs, { container, owner, block }: DrawnContainer): Showing[] {
  if (!container) return [];
  const lister = owner ?? container;
  const goesThroughPages = (valueAt(containerRoute(config, lister), ["pagination", "enabled"]) ?? valueAt(site, ["containerPagination", "enabled"])) !== false;
  const listed = goesThroughPages ? sequenceEntryPath(config, lister, container) : undefined;
  const placed = block && blockEntryPath(config, block);
  return [...(listed ? [showing(config, listed, SAID_IN_LIST)] : []), ...(placed ? [showing(config, placed, [SAID_BY_PAGE])] : [])];
}

/** Options under the ones said where their container is shown: a text takes the place of the other, and the group goes over it one option at a time. */
const withShown = (told: JsonObject, { options }: Showing): JsonObject =>
  ({ ...told, ...options, ...(options[SAID_BY_PAGE] && { [SAID_BY_PAGE]: { ...asObject(told[SAID_BY_PAGE]), ...asObject(options[SAID_BY_PAGE]) } }) });

const says = (path: FieldPath) => ({ options }: Showing): boolean => valueAt(options, path) !== undefined;

/** Reads the options of the containers of a documentation, whose configurations are read once for all of them. */
export function optionsReader(files: Project): (drawn: DrawnContainer) => ContainerOptions {
  const configs: Configs = { config: versionOf(files), site: siteOf(files) };
  const { config } = configs;
  const shared = sharedOf(config);
  return (drawn) => {
    const { container, owner } = drawn;
    if (!container) return { told: {}, isOfEvery: () => false };
    const own = containerRoute(config, container);
    const showings = showingsOf(configs, drawn);
    return {
      told: showings.reduce((told, shown) => withShown(told, shown), { ...(owner && containerRoute(config, owner)), ...shared, ...own }),
      isOfEvery: path => isSaid(shared, path) && !isSaid(own, path) && !showings.some(says(path)),
    };
  };
}

/** Whether the containers something is drawn of are in the documentation: what was undone may have taken them out. */
export function isKept(files: Project, { container, owner }: DrawnContainer): boolean {
  const config = versionOf(files);
  return [container, owner].every(ref => !ref || listIn(config, ROUTE_LIST_KEY[ref.type]).some(route => route.id === ref.id));
}

export const toldOptions = (files: Project, drawn: DrawnContainer): JsonObject => optionsReader(files)(drawn).told;

export interface OwnOption {
  path: FieldPath;
  value: JsonValue;
  /** Whether it is what a container has while nobody says it, which is then left unsaid. */
  isUsual?: boolean;
}

/**
 * The documentation with an option said for one container alone, beside what
 * else its version says of the same group. It is said where it was: a page
 * that takes it from the container that shows it has it changed there, for
 * all the pages of that one, and what is said of a container only where it is
 * shown is changed in that place alone.
 */
export function withOwnOption(files: Project, drawn: DrawnContainer, { path, value, isUsual = false }: OwnOption): Project {
  const { container, owner } = drawn;
  if (!container) throw new StudioError("unknownPart", path.join("."));
  const config = versionOf(files);
  const shown = showingsOf({ config, site: siteOf(files) }, drawn).find(says(path));
  if (shown) return { ...files, [versionPath(files)]: format(withSettingAt(config, [...shown.at, ...path], value)) };
  const shared = sharedOf(config);
  const own = containerRoute(config, container);
  const around = owner ? containerRoute(config, owner) : {};
  const isOfOwner = !isSaid(own, path) && !isSaid(shared, path) && isSaid(around, path);
  const holder = owner && isOfOwner ? owner : container;
  const route = isOfOwner ? around : own;
  const others = isOfOwner ? shared : { ...around, ...shared };
  const [group] = path;
  const whole = isSaid(route, path) || !isSaid(shared, path) ? route : { ...route, [String(group)]: shared[String(group)] };
  const unsaid = withoutSettingAt(route, path);
  // What is left unsaid has to be what nobody else says otherwise.
  const isLeft = isUsual && valueAt({ ...others, ...unsaid }, path) === undefined;
  return writePart(files, { kind: "container", ...holder }, { value: isLeft ? unsaid : withSettingAt(whole, path, value), documents: [] });
}

const isSaidAnywhere = (config: JsonObject, path: FieldPath): boolean =>
  [sharedOf(config), ...ROUTE_LIST_KEYS.flatMap(key => listIn(config, key)), ...listIn(config, "pages").flatMap(page => listIn(page, "blocks"))]
    .some(options => valueAt(options, path) !== undefined);

/** The items of a list without an option: of every container, or of everything a page shows. */
const withoutOption = (items: readonly JsonValue[], path: FieldPath): JsonValue[] =>
  items.map(item => (isJsonObject(item) ? withoutSettingAt(item, path) : item));

/**
 * The documentation with an option said once for every container, in the place
 * of what each of them said: by their version when a value is given, and
 * otherwise by nobody there, for the site to say it. An option that is in a
 * group is of the site, which reads each option of a group on its own.
 */
export function withEveryOption(files: Project, path: FieldPath, value?: JsonValue): Project {
  const config = versionOf(files);
  if (value === undefined && !isSaidAnywhere(config, path)) return files;
  for (const key of ROUTE_LIST_KEYS) {
    const routes = config[key];
    if (Array.isArray(routes)) config[key] = withoutOption(routes, path);
  }
  for (const page of listIn(config, "pages")) {
    if (Array.isArray(page.blocks)) page.blocks = withoutOption(page.blocks, path);
  }
  const left = withoutSettingAt(sharedOf(config), path);
  const shared = value === undefined ? left : asObject(withSettingAt(left, path, value));
  if (Object.keys(shared).length > 0) config[ROUTE_DEFAULTS_KEY] = shared;
  else delete config[ROUTE_DEFAULTS_KEY];
  return { ...files, [versionPath(files)]: format(config) };
}
