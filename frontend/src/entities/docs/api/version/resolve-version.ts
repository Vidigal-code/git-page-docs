import { STANDARD_PROJECT_FOLDERS, resolveProjectPath, type ConfigPartReader, type ProjectFolders } from "@gitpagedocs/tools/config-format";
import { parseJsonSafely } from "@/shared/lib/parse-json-safely";
import { toRawGithubUrl } from "@/shared/lib/remote/github-url";
import { joinConfigParts } from "../config/join-config-parts";
import { expandVersionConfig } from "../../lib/expand-version-config";
import { findConfigError } from "../../lib/config-error";
import type {
  AuthConfig,
  ConfigError,
  ContentTypeRouteConfig,
  GitPageDocsConfig,
  HierarchyConfig,
  PageCompositionConfig,
  RouteConfig,
  VersionEntry,
} from "@/entities/docs/model/types";
import { readRemoteText, tryFetchText } from "../io/remote-fetcher";
import { readLocalText } from "../io/file-reader";

export interface VersionRoutesConfig {
  auth?: AuthConfig;
  pages?: PageCompositionConfig[];
  routes?: RouteConfig[];
  menusHeader?: GitPageDocsConfig["menusHeader"];
  routesMd?: ContentTypeRouteConfig[] | RouteConfig[];
  routesSourceViewer?: ContentTypeRouteConfig[];
  routesHtml?: ContentTypeRouteConfig[];
  routesVideo?: ContentTypeRouteConfig[];
  routesAudio?: ContentTypeRouteConfig[];
  routesPdf?: ContentTypeRouteConfig[];
  routesMmd?: ContentTypeRouteConfig[];
  routesCode?: ContentTypeRouteConfig[];
  routesDownloads?: ContentTypeRouteConfig[];
  routesLinks?: ContentTypeRouteConfig[];
  routesHome?: ContentTypeRouteConfig[];
  menusHeaderMd?: GitPageDocsConfig["menusHeader"];
  menusHeaderSourceViewer?: GitPageDocsConfig["menusHeader"];
  menusHeaderHtml?: GitPageDocsConfig["menusHeader"];
  menusHeaderVideo?: GitPageDocsConfig["menusHeader"];
  menusHeaderAudio?: GitPageDocsConfig["menusHeader"];
  menusHeaderPdf?: GitPageDocsConfig["menusHeader"];
  menusHeaderMmd?: GitPageDocsConfig["menusHeader"];
  menusHeaderCode?: GitPageDocsConfig["menusHeader"];
  menusHeaderDownloads?: GitPageDocsConfig["menusHeader"];
  menusHeaderLinks?: GitPageDocsConfig["menusHeader"];
  menusHeaderHome?: GitPageDocsConfig["menusHeader"];
  hierarchyPage?: HierarchyConfig;
  hierarchyMenu?: HierarchyConfig;
}

type VersionListKey = Exclude<keyof VersionRoutesConfig, "auth" | "hierarchyPage" | "hierarchyMenu">;

const ROUTE_LIST_KEYS: readonly VersionListKey[] = [
  "routes",
  "routesMd",
  "routesSourceViewer",
  "routesHtml",
  "routesVideo",
  "routesAudio",
  "routesPdf",
  "routesMmd",
  "routesCode",
  "routesDownloads",
  "routesLinks",
  "routesHome",
];

const MENU_LIST_KEYS: readonly VersionListKey[] = [
  "menusHeader",
  "menusHeaderMd",
  "menusHeaderSourceViewer",
  "menusHeaderHtml",
  "menusHeaderVideo",
  "menusHeaderAudio",
  "menusHeaderPdf",
  "menusHeaderMmd",
  "menusHeaderCode",
  "menusHeaderDownloads",
  "menusHeaderLinks",
  "menusHeaderHome",
];

export function resolveActiveVersionId(
  versions: VersionEntry[],
  selectedVersionId: string | undefined,
  defaultVersionId: string | undefined,
): string | undefined {
  if (!versions.length) {
    return undefined;
  }

  if (selectedVersionId && versions.some((version) => version.id === selectedVersionId)) {
    return selectedVersionId;
  }

  if (defaultVersionId && versions.some((version) => version.id === defaultVersionId)) {
    return defaultVersionId;
  }

  return versions[0]?.id;
}

interface LoadVersionConfigOptions {
  versionEntry: VersionEntry;
  source: "local" | "remote";
  owner?: string;
  repo?: string;
  /** Folders of the remote repository; the standard ones when omitted. */
  folders?: ProjectFolders;
}

/**
 * Repo-relative locations a version config may live at: as written, without a
 * `gitpagedocs/` prefix, and (for `docs/...` paths) under `gitpagedocs/`.
 */
function buildVersionPathCandidates(versionPath: string): string[] {
  return Array.from(
    new Set([
      versionPath,
      versionPath.replace(/^gitpagedocs\//, ""),
      versionPath.startsWith("docs/") ? `gitpagedocs/${versionPath}` : versionPath,
    ]),
  );
}

/** A version configuration as it is stored, and how the files it names are read. */
interface StoredVersionConfig {
  stored: VersionRoutesConfig;
  /** Path or address the configuration was found at. */
  location: string;
  readText: ConfigPartReader;
}

async function readFirstAvailable(
  candidates: string[],
  readText: ConfigPartReader,
): Promise<StoredVersionConfig | null> {
  for (const location of candidates) {
    const text = await readText(location);
    const stored = text === null ? null : parseJsonSafely<VersionRoutesConfig>(text.trimStart());
    if (stored) {
      return { stored, location, readText };
    }
  }
  return null;
}

/** Absolute URLs are fetched directly; anything else is resolved against the remote repo or the local workspace. */
async function readVersionConfig(versionPath: string, options: LoadVersionConfigOptions): Promise<StoredVersionConfig | null> {
  if (/^https?:\/\//i.test(versionPath)) {
    return readFirstAvailable([versionPath], (address) => tryFetchText(toRawGithubUrl(address)));
  }
  const candidates = buildVersionPathCandidates(versionPath);
  const { source, owner, repo, folders = STANDARD_PROJECT_FOLDERS } = options;
  if (source === "remote" && owner && repo) {
    return readFirstAvailable(candidates, (candidate) => readRemoteText(owner, repo, resolveProjectPath(candidate, folders)));
  }
  return readFirstAvailable(candidates, readLocalText);
}

function hasAnyEntries(versionConfig: VersionRoutesConfig, keys: readonly VersionListKey[]): boolean {
  return keys.some((key) => (versionConfig[key]?.length ?? 0) > 0);
}

/** A version config is only worth applying when it carries routes, menus or auth. */
function hasVersionContent(versionConfig: VersionRoutesConfig): boolean {
  return (
    Array.isArray(versionConfig.pages) ||
    hasAnyEntries(versionConfig, ROUTE_LIST_KEYS) ||
    hasAnyEntries(versionConfig, MENU_LIST_KEYS) ||
    typeof versionConfig.auth === "object"
  );
}

export interface VersionConfigResult {
  /** The version configuration, when it exists and carries content. */
  config?: VersionRoutesConfig;
  /** Set instead of `config` when the stored file cannot be rendered. */
  configError?: ConfigError;
}

/** Reads a version configuration and reports a stored file that is in an outdated format. */
export async function loadVersionConfigResult(options: LoadVersionConfigOptions): Promise<VersionConfigResult> {
  const versionPath = options.versionEntry.path;
  if (!versionPath) {
    return {};
  }

  const found = await readVersionConfig(versionPath, options);
  if (!found) {
    return {};
  }
  const { config: stored, configError: partError } = await joinConfigParts(found.stored, found.location, found.readText);
  const configError = partError ?? findConfigError(versionPath, stored);
  if (configError) {
    return { configError };
  }
  const versionConfig = expandVersionConfig(stored);
  return hasVersionContent(versionConfig) ? { config: versionConfig } : {};
}

export async function loadVersionConfig(options: LoadVersionConfigOptions): Promise<VersionRoutesConfig | undefined> {
  return (await loadVersionConfigResult(options)).config;
}
