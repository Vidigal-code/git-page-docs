import { MENU_LIST_KEYS, ROUTE_DEFAULTS_KEY, ROUTE_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import type { AuthConfig, ExternalAuthProviderConfig, VersionEntry } from "@/entities/docs";
import { DEFAULT_HIERARCHY } from "@/shared/config/constants";
import { byLanguage } from "./containers";
import { PLAIN_HINTS, choicesOf, isLocalizedText, placeName, valueAt, type FieldPath, type FormHints } from "./form";
import { StudioError, format, isJsonObject, readConfig, root, versionPath, type JsonObject, type JsonValue, type Project } from "./project";
import { AUTH_PROVIDERS, routeHints, type RouteFormSources } from "./route-form";

/** The sheet the settings of the versions are edited on: they are of two files, so it is named after neither. */
export const VERSION_SHEET = "versions.json";

/** Where a documentation keeps the list of its versions. */
const VERSION_LIST = "versionControl";
/** What a version keeps that is edited as a container, as a page or in the menu, and is no setting of it. */
const PAGE_PARTS: ReadonlySet<string> = new Set<string>([...ROUTE_LIST_KEYS, ...MENU_LIST_KEYS, "routes", "menusHeader", "pages", "hierarchyMenu"]);

const settingsOf = (config: JsonObject): JsonObject => Object.fromEntries(Object.entries(config).filter(([key]) => !PAGE_PARTS.has(key)));

/**
 * What a documentation says of its versions and of all the pages of the one
 * that is written: the list of the versions, what every page starts with, who
 * may open them and in which order what each shows comes.
 */
export function readVersionSettings(files: Project): JsonObject {
  const { [VERSION_LIST]: list } = files[root] ? readConfig(files, root) : {};
  return { ...(list === undefined ? {} : { [VERSION_LIST]: list }), ...settingsOf(readConfig(files, versionPath(files))) };
}

/** The documentation with the settings of its versions as they were edited, each written in the file that keeps it. */
export function withVersionSettings(files: Project, text: string): Project {
  if (text === format(readVersionSettings(files))) return files;
  const edited: unknown = JSON.parse(text);
  if (!isJsonObject(edited)) throw new StudioError("invalidValue");
  const { [VERSION_LIST]: list, ...settings } = edited;
  const path = versionPath(files);
  const config = readConfig(files, path);
  const pages = Object.fromEntries(Object.entries(config).filter(([key]) => PAGE_PARTS.has(key)));
  const next = { ...files, [path]: format({ ...settings, ...pages }) };
  if (!files[root]) return next;
  const { [VERSION_LIST]: _, ...others } = readConfig(files, root);
  return { ...next, [root]: format(list === undefined ? others : { ...others, [VERSION_LIST]: list }) };
}

/** What each version of the list may say besides its name and its file, which it cannot do without. */
const VERSION_OPTIONS = {
  projectLink: "",
  previewProject: "",
  updateDate: "",
  updateDateFormat: {},
  branch: [],
  release: [],
  commit: [],
  sourceViewer: true,
  sourceViewerPath: "",
} satisfies Record<Exclude<keyof VersionEntry, "id" | "path">, JsonValue>;

const AUTH_OPTIONS = { accessKeys: {}, rolesStorageKey: "", providers: [] } satisfies Record<keyof AuthConfig, JsonValue>;

const PROVIDER_OPTIONS = {
  enabled: true,
  sessionEndpoint: "",
  tokenStorageKey: "",
  rolesClaimPath: "",
  authHeaderPrefix: "",
} satisfies Record<Exclude<keyof ExternalAuthProviderConfig, "type">, JsonValue>;

/** How a date is written where nothing else is said. */
const DATE_FORMAT = "dd/MM/yyyy";
const VERSION_LINK: JsonObject = { name: "", url: "" };

/** What the form of the settings of the versions is helped with. */
export function versionHints(sources: Omit<RouteFormSources, "type">): FormHints {
  const { languages } = sources;
  const page = routeHints(sources);
  const dates = byLanguage(languages, DATE_FORMAT);
  const groups: Readonly<Record<string, JsonObject>> = {
    "": { [ROUTE_DEFAULTS_KEY]: { titleIsVisible: true, descriptionIsVisible: true }, auth: AUTH_OPTIONS, hierarchyPage: { ...DEFAULT_HIERARCHY } },
    [VERSION_LIST]: { updateDateFormat: dates },
    [`${VERSION_LIST}.updateDateFormat`]: dates,
    [`${VERSION_LIST}.versions.*`]: { ...VERSION_OPTIONS, updateDateFormat: dates },
    [`${VERSION_LIST}.versions.*.updateDateFormat`]: dates,
    auth: AUTH_OPTIONS,
    "auth.providers.*": PROVIDER_OPTIONS,
    hierarchyPage: { ...DEFAULT_HIERARCHY },
  };
  const items: Readonly<Record<string, JsonValue>> = {
    "auth.providers": { type: AUTH_PROVIDERS[0], enabled: true },
    ...Object.fromEntries(["branch", "release", "commit"].map(link => [`${VERSION_LIST}.versions.*.${link}`, VERSION_LINK])),
  };
  /** What a version says for all of its pages is written as a page says it. */
  const ofPages = (path: FieldPath): FieldPath | null => (path[0] === ROUTE_DEFAULTS_KEY ? path.slice(1) : null);
  return {
    ...PLAIN_HINTS,
    options: (path, value) => {
      const inPage = ofPages(path);
      if (!inPage) return groups[placeName(path)] ?? {};
      return isLocalizedText(valueAt(value, path), languages) ? byLanguage(languages, "") : page.options(inPage, value);
    },
    template: (path, value) => {
      const inPage = ofPages(path);
      return inPage ? page.template(inPage, value) : items[placeName(path)] ?? "";
    },
    choices: (path, value) => {
      const inPage = ofPages(path);
      if (inPage) return page.choices(inPage, value);
      return placeName(path) === "auth.providers.*.type" ? choicesOf(AUTH_PROVIDERS) : null;
    },
    icon: (path) => {
      const inPage = ofPages(path);
      return inPage !== null && page.icon(inPage);
    },
    written: (path) => {
      const inPage = ofPages(path);
      return inPage !== null && page.written(inPage);
    },
  };
}
