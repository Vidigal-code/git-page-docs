import { STANDARD_LAYOUTS_DIR } from "@gitpagedocs/tools/config-format";
import { isThemeTemplate, type LoadedLayouts } from "@/entities/docs";
import { StudioError, format, isJsonObject, readConfig, root, siteOf, slugOf, type JsonObject, type JsonValue, type Project } from "./project";

const FOLDER = `${STANDARD_LAYOUTS_DIR}/`;
const TEMPLATES = "templates/";
const TEMPLATE_FILE = ".json";

/** The list of layouts a project keeps of its own. A project without it offers the official ones. */
export const LAYOUTS_INDEX = `${FOLDER}config.json`;

/** Where a project keeps the template of a theme. */
export const templatePath = (id: string): string => `${FOLDER}${TEMPLATES}${id}${TEMPLATE_FILE}`;

export const THEME_MODES = ["dark", "light"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

const PAIR = "pair";
/** What a new theme is made for: one mode, or a theme for each that the site goes between. */
export const NEW_THEME_MODES = [...THEME_MODES, PAIR] as const;
export type NewThemeMode = (typeof NEW_THEME_MODES)[number];

/** What a mode is called in the name of a theme, as the official themes say it. */
const MODE_NAMES: Readonly<Record<ThemeMode, string>> = { dark: "Dark", light: "Light" };

/** What the list says of a layout. What an official list is drawn from, its colors among it, is left out: a project keeps the template itself. */
const ENTRY_KEYS = ["id", "name", "author", "file", "preview", "supportsLightAndDarkModes", "supportsLightAndDarkModesReference", "mode"] as const;
/** The key two themes share when the site goes from one to the other with its mode. */
const PAIR_KEY = "supportsLightAndDarkModesReference";

const THEME_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DIACRITICS = /\p{M}+/gu;

/** The theme a file is the template of; undefined for any other file. */
export function themeOf(path: string): string | undefined {
  const folder = `${FOLDER}${TEMPLATES}`;
  if (!path.startsWith(folder) || !path.endsWith(TEMPLATE_FILE)) return undefined;
  const id = path.slice(folder.length, -TEMPLATE_FILE.length);
  return THEME_ID.test(id) ? id : undefined;
}

/** A theme as the studio lists it. */
export interface ThemeSummary {
  id: string;
  name: string;
  mode: ThemeMode;
  /** Whether the site offers it. */
  isOffered: boolean;
  /** Whether it is a theme of the project, and not one of the official ones. */
  isOwn: boolean;
}

export interface NewTheme {
  name: string;
  mode: NewThemeMode;
  /** The theme the new one starts as a copy of. */
  baseId: string;
  /** Whether the site starts with it from now on. */
  startsSite?: boolean;
}

export interface MadeTheme {
  files: Project;
  /** The themes that were made: one, or one for each mode. */
  ids: string[];
  /** The one to open: of a pair, the one of the mode the site starts with. */
  id: string;
}

const textOf = (value: unknown): string => (typeof value === "string" ? value : "");
const modeOf = (value: unknown): ThemeMode => (value === "light" ? "light" : "dark");

/** What a file of the layouts says; undefined for one that is not there or cannot be read, which a site does without. */
function readLayoutsFile(files: Project, path: string): JsonObject | undefined {
  if (typeof files[path] !== "string") return undefined;
  try {
    return readConfig(files, path);
  } catch (reason) {
    // A site whose list or template is broken offers the official ones instead, and so does the studio.
    if (reason instanceof StudioError && reason.problem === "invalidJson") return undefined;
    throw reason;
  }
}

/** The entries of the list a project keeps of its own; undefined while it offers the official list. */
function ownEntries(files: Project): JsonObject[] | undefined {
  const index = readLayoutsFile(files, LAYOUTS_INDEX);
  if (!index) return undefined;
  return Array.isArray(index.layouts) ? index.layouts.filter(isJsonObject) : [];
}

/** An official layout as a project lists it. */
function entryOf(layout: LoadedLayouts["layoutsConfig"]["layouts"][number]): JsonObject {
  const source: Readonly<Record<string, unknown>> = { ...layout };
  return Object.fromEntries(ENTRY_KEYS.filter(key => source[key] !== undefined).map(key => [key, source[key] as JsonValue]));
}

/** The themes of the studio: the ones of the project first, then every official one, each said to be offered or not. */
export function listThemes(files: Project, official: LoadedLayouts): ThemeSummary[] {
  const own = ownEntries(files);
  const officialIds = new Set(official.layoutsConfig.layouts.map(layout => layout.id));
  const offered = new Set(own?.map(entry => entry.id));
  const mine = (own ?? []).filter(entry => !officialIds.has(textOf(entry.id)));
  return [
    ...mine.map(entry => ({ id: textOf(entry.id), name: textOf(entry.name) || textOf(entry.id), mode: modeOf(entry.mode), isOffered: true, isOwn: true })),
    ...official.layoutsConfig.layouts.map(layout => ({ id: layout.id, name: layout.name || layout.id, mode: modeOf(layout.mode), isOffered: !own || offered.has(layout.id), isOwn: false })),
  ];
}

/** The project starting its site with a theme, in the mode of that theme. */
function startingWith(files: Project, theme: { id?: unknown; mode?: unknown }): Project {
  const config = readConfig(files, root);
  const site = isJsonObject(config.site) ? config.site : {};
  return { ...files, [root]: format({ ...config, site: { ...site, defaultTheme: textOf(theme.id), defaultThemeMode: modeOf(theme.mode) } }) };
}

/**
 * The project starting its site with a theme it offers. A site that names a
 * theme it no longer offers starts with the first one of its list; one that
 * names none is left to its defaults, unless its own list leaves them out.
 */
function withOfferedDefault(files: Project, offered: ReadonlyArray<{ id?: unknown; mode?: unknown }>, isOwnList: boolean): Project {
  if (typeof files[root] !== "string" || offered.length === 0) return files;
  const { site } = readConfig(files, root);
  if (!isJsonObject(site)) return files;
  const isNamed = typeof site.defaultTheme === "string";
  if (offered.some(theme => theme.id === site.defaultTheme) || (!isNamed && !isOwnList)) return files;
  return startingWith(files, offered[0]);
}

/**
 * The project offering the themes of a list. It keeps the list and a copy of
 * the template of each official theme in it, so its site reads nothing from
 * elsewhere. A copy it already keeps stays as the project has it, which may
 * have given the theme colors of its own; the copy of a theme that is no
 * longer offered goes. With every official theme, none of its own and no copy
 * it changed, the project keeps neither list nor copies, and offers the
 * official list as it changes.
 */
function withEntries(files: Project, official: LoadedLayouts, entries: readonly JsonObject[]): Project {
  const officialIds = official.layoutsConfig.layouts.map(layout => layout.id);
  const isOfficial = new Set(officialIds);
  const listed = new Set(entries.map(entry => entry.id));
  /** Whether the project keeps, of an official theme, a copy that says something else. */
  const isChanged = (id: string): boolean => typeof files[templatePath(id)] === "string" && files[templatePath(id)] !== format(official.themes[id]);
  const hasOwn = entries.some(entry => !isOfficial.has(textOf(entry.id)));
  const offersWholeList = !hasOwn && officialIds.every(id => listed.has(id) && !isChanged(id));
  const keepsList = entries.length > 0 && !offersWholeList;
  const gone = new Set(officialIds.filter(id => !keepsList || !listed.has(id)).map(templatePath));
  const kept: Project = Object.fromEntries(Object.entries(files).filter(([path]) => path !== LAYOUTS_INDEX && !gone.has(path)));
  if (!keepsList) return withOfferedDefault(kept, official.layoutsConfig.layouts, false);
  // Whatever else the list says, as the themes it falls back to, stays with it.
  const next: Project = { ...kept, [LAYOUTS_INDEX]: format({ ...readLayoutsFile(files, LAYOUTS_INDEX), layouts: entries }) };
  for (const id of officialIds) {
    const hasCopy = typeof next[templatePath(id)] === "string";
    if (listed.has(id) && !hasCopy && official.themes[id] !== undefined) next[templatePath(id)] = format(official.themes[id]);
  }
  return withOfferedDefault(next, entries, true);
}

/**
 * The themes the site goes between with its mode: the one named, and then the
 * one that goes with it. A theme that goes with none is alone.
 */
export function pairOf(files: Project, id: string): string[] {
  const entries = ownEntries(files) ?? [];
  const pair = entries.find(entry => entry.id === id)?.[PAIR_KEY];
  const others = pair === undefined ? [] : entries.filter(entry => entry[PAIR_KEY] === pair && entry.id !== id).map(entry => textOf(entry.id));
  return [id, ...others.filter(other => typeof files[templatePath(other)] === "string")];
}

/** What the template of a theme says, checked: it is a template, and still the one of that theme. */
export function checkTemplate(text: string, id: string): void {
  if (readTemplate(text).id !== id) throw new StudioError("idChanged");
}

/** The entries of the project that are no official theme. */
function ownThemes(files: Project, official: LoadedLayouts): JsonObject[] {
  const officialIds = new Set(official.layoutsConfig.layouts.map(layout => layout.id));
  return (ownEntries(files) ?? []).filter(entry => !officialIds.has(textOf(entry.id)));
}

/**
 * Makes the site offer the official themes named, besides the themes of the
 * project, in the order the official list has them. A site offers at least
 * one theme.
 */
export function offerThemes(files: Project, official: LoadedLayouts, ids: readonly string[]): Project {
  const chosen = new Set(ids);
  const picked = official.layoutsConfig.layouts.filter(layout => chosen.has(layout.id) && official.themes[layout.id] !== undefined).map(entryOf);
  const entries = [...ownThemes(files, official), ...picked];
  if (entries.length === 0) throw new StudioError("lastTheme");
  return withEntries(files, official, entries);
}

/** The entries a project starts its own list with: the theme its site starts with, and the one that goes with it in the other mode. */
function startingEntries(files: Project, official: LoadedLayouts): JsonObject[] {
  const { defaultTheme } = siteOf(files);
  const { layouts } = official.layoutsConfig;
  const started = layouts.find(layout => layout.id === defaultTheme);
  if (!started) return [];
  const pair = started[PAIR_KEY];
  return layouts.filter(layout => layout.id === started.id || (pair !== undefined && layout[PAIR_KEY] === pair)).map(entryOf);
}

/** The template of a theme: the file the project keeps of it, or else the official one. */
function templateOf(files: Project, official: LoadedLayouts, id: string): JsonObject | undefined {
  const own = typeof files[templatePath(id)] === "string" ? readConfig(files, templatePath(id)) : undefined;
  if (own) return own;
  const known: unknown = official.themes[id];
  return isJsonObject(known) ? known : undefined;
}

/** The theme a new one starts as a copy of: the one the page is drawn with, or else the one the site starts with, or the first one it offers. */
export function baseThemeOf(files: Project, themes: readonly ThemeSummary[], shownId: string | null): string {
  const known = [shownId, siteOf(files).defaultTheme].find(id => themes.some(theme => theme.id === id));
  return textOf(known) || (themes.find(theme => theme.isOffered) ?? themes[0]).id;
}

/** The template a new theme of a mode starts from: the theme named, or the one that goes with it in that mode. */
function baseOf(files: Project, official: LoadedLayouts, entries: readonly JsonObject[], baseId: string, mode: ThemeMode): JsonObject {
  const base = templateOf(files, official, baseId);
  if (!base) throw new StudioError("unknownPart", baseId);
  const pair = entries.find(entry => entry.id === baseId)?.[PAIR_KEY];
  const other = pair === undefined ? undefined : entries.find(entry => entry[PAIR_KEY] === pair && entry.mode === mode);
  return (other && templateOf(files, official, textOf(other.id))) ?? base;
}

/** The name a theme is kept under: the letters and numbers of what it is called. */
function themeSlug(name: string): string {
  const slug = slugOf(name.normalize("NFD").replaceAll(DIACRITICS, ""));
  if (!THEME_ID.test(slug)) throw new StudioError("invalidTitle");
  return slug;
}

/**
 * Makes a theme of the project: a copy of another under its own name, or two
 * of them, one for each mode, that the site goes between. A project that had
 * no list of its own starts one with the new theme and the one its site starts
 * with.
 */
export function createTheme(files: Project, official: LoadedLayouts, { name, mode, baseId, startsSite = false }: NewTheme): MadeTheme {
  const slug = themeSlug(name);
  const isPair = mode === PAIR;
  const known = [...ownThemes(files, official), ...official.layoutsConfig.layouts.map(entryOf)];
  const author = textOf(siteOf(files).name);
  const made = (isPair ? THEME_MODES : [mode]).map((themeMode) => {
    const id = `${slug}-${themeMode}`;
    if (known.some(entry => entry.id === id)) throw new StudioError("themeExists", id);
    const title = isPair ? `${name.trim()} ${MODE_NAMES[themeMode]}` : name.trim();
    const template: JsonObject = { ...baseOf(files, official, known, baseId, themeMode), id, name: title, author, mode: themeMode, supportsLightAndDarkModes: isPair };
    const entry: JsonObject = { id, name: title, author, file: `${TEMPLATES}${id}.json`, preview: "", supportsLightAndDarkModes: isPair, ...(isPair ? { [PAIR_KEY]: slug } : {}), mode: themeMode };
    return { id, mode: themeMode, template, entry };
  });
  const startingMode = modeOf(siteOf(files).defaultThemeMode);
  const opened = made.find(theme => theme.mode === startingMode) ?? made[0];
  const written: Project = { ...files };
  for (const theme of made) written[templatePath(theme.id)] = format(theme.template);
  const listed = ownEntries(files) ?? startingEntries(files, official);
  const offered = withEntries(written, official, [...made.map(theme => theme.entry), ...listed]);
  return { files: startsSite ? startingWith(offered, opened) : offered, ids: made.map(theme => theme.id), id: opened.id };
}

/** What the file of a template says, when it is one. */
function readTemplate(text: string): JsonObject {
  let template: unknown;
  try {
    template = JSON.parse(text);
  } catch (reason) {
    if (reason instanceof SyntaxError) throw new StudioError("invalidTheme", reason.message);
    throw reason;
  }
  if (!isThemeTemplate(template) || !isJsonObject(template)) throw new StudioError("invalidTheme");
  if (!THEME_ID.test(textOf(template.id))) throw new StudioError("invalidTheme", "id");
  return template;
}

/** What two themes of a project are called when the site goes between them: one name, and then the mode of each. */
function pairNames(id: string, mode: ThemeMode): { reference: string; otherId: string } | undefined {
  const ending = `-${mode}`;
  const other = THEME_MODES.find(candidate => candidate !== mode);
  if (!id.endsWith(ending) || other === undefined) return undefined;
  const reference = id.slice(0, -ending.length);
  return { reference, otherId: `${reference}-${other}` };
}

/**
 * Brings the file of a template in as a theme of the project, under the id the
 * file gives it. A theme whose other mode is already a theme of the project,
 * as the two files of a pair are once both are in, goes together with it.
 */
export function importTheme(files: Project, official: LoadedLayouts, text: string): { files: Project; id: string } {
  const template = readTemplate(text);
  const id = textOf(template.id);
  const own = ownThemes(files, official);
  if ([...own, ...official.layoutsConfig.layouts].some(entry => entry.id === id)) throw new StudioError("themeExists", id);
  const mode = modeOf(template.mode);
  const names = pairNames(id, mode);
  const partner = names && own.find(entry => entry.id === names.otherId && modeOf(entry.mode) !== mode);
  const pairing: JsonObject = names && partner
    ? { supportsLightAndDarkModes: true, [PAIR_KEY]: textOf(partner[PAIR_KEY]) || names.reference }
    : { supportsLightAndDarkModes: false };
  const entry: JsonObject = { id, name: textOf(template.name) || id, author: textOf(template.author), file: `${TEMPLATES}${id}.json`, preview: "", ...pairing, mode };
  const before = ownEntries(files) ?? startingEntries(files, official);
  // The theme it goes with says so too.
  const listed = partner ? before.map(other => (other.id === partner.id ? { ...other, ...pairing } : other)) : before;
  return { files: withEntries({ ...files, [templatePath(id)]: format({ ...template, mode }) }, official, [entry, ...listed]), id };
}

/** Removes a theme of the project, with its file. The last theme of a list gives the site back the official ones. */
export function removeTheme(files: Project, official: LoadedLayouts, id: string): Project {
  if (!ownThemes(files, official).some(entry => entry.id === id)) throw new StudioError("unknownPart", id);
  const path = templatePath(id);
  const without = Object.fromEntries(Object.entries(files).filter(([name]) => name !== path));
  return withEntries(without, official, (ownEntries(files) ?? []).filter(entry => entry.id !== id));
}

/** The list of the project saying of each of its themes what the file of the theme says: its name and its mode. */
export function settleThemes(files: Project): Project {
  const entries = ownEntries(files);
  if (!entries) return files;
  const settled = entries.map((entry) => {
    const template = readLayoutsFile(files, templatePath(textOf(entry.id)));
    if (!template) return entry;
    const name = textOf(template.name) || textOf(entry.name);
    const mode = modeOf(template.mode);
    return entry.name === name && entry.mode === mode ? entry : { ...entry, name, mode };
  });
  return settled.every((entry, position) => entry === entries[position]) ? files : { ...files, [LAYOUTS_INDEX]: format({ ...readConfig(files, LAYOUTS_INDEX), layouts: settled }) };
}
