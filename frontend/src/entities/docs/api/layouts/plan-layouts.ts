import { STANDARD_LAYOUTS_DIR, type ProjectFolders } from "@gitpagedocs/tools/config-format";
import type { LayoutsIssue, SiteConfig } from "@/entities/docs/model/types";
import { WEB_ADDRESS } from "@/entities/docs/lib/config/read-config-file";
import {
  OFFICIAL_LAYOUTS_CONFIG_URL,
  OFFICIAL_LAYOUTS_CONFIG_URLS,
  OFFICIAL_LAYOUTS_TEMPLATES_URL,
  layoutsConfigCandidates,
} from "@/shared/config/remote-urls";
import { ensureTrailingSlash, toRawGithubUrl } from "@/shared/lib/remote/github-url";
import { buildRemoteTemplateUrl, templatesBaseFromConfigUrl } from "./remote-template-urls";

/** A place layouts can be read from. Every location is a web address or a path of the project. */
export interface LayoutsSource {
  /** Where the index may be, in order. */
  indexes: readonly string[];
  /** Where the template a layout names may be, in order. */
  templates: (file: string) => readonly string[];
  /**
   * Whether the files of the templates are known to be exactly what the index
   * draws, so that none of them needs to be read. A project may change a file
   * of its own, so only the official address says so.
   */
  drawsTemplates?: boolean;
}

export interface LayoutsPlan {
  /** Where the project keeps its own layouts; the first place with an index is the one used. */
  project: readonly LayoutsSource[];
  /** What to report when none of them has an index; absent when having no layouts of its own is normal. */
  absence?: LayoutsIssue;
  /** Where the official layouts are, in order. */
  official: readonly LayoutsSource[];
}

/** The settings of a site that say where its layouts are. */
export type LayoutsSettings = Partial<Pick<SiteConfig,
  | "layoutsConfigPathOfficial"
  | "layoutsConfigPathOfficialUrl"
  | "layoutsConfigPathTemplatesOfficial"
  | "layoutsConfigPath"
  | "layoutsConfigPathTemplates"
>>;

const STANDARD_FOLDER = `${STANDARD_LAYOUTS_DIR}/`;

/** What the project file says about the layouts. */
export type LayoutsFolders = Pick<ProjectFolders, "layoutsDir" | "layoutsIssue">;

const webAddress = (value: string | undefined): string | undefined => (value && WEB_ADDRESS.test(value) ? value : undefined);

const projectPath = (path: string): string => path.replace(/^\.?\//, "");

/** The template of a layout from a folder of the project, which may already be the one called `templates`. */
function templateInFolder(file: string, folder: string): string {
  if (webAddress(file)) return file;
  const path = projectPath(file);
  return `${folder}${/(?:^|\/)templates\/$/i.test(folder) ? path.replace(/^templates\//i, "") : path}`;
}

/** A folder of the project (with its trailing slash, empty for the root), whose templates may be configured to be elsewhere. */
function folderSource(folder: string, templatesPath?: string): LayoutsSource {
  const templatesUrl = webAddress(templatesPath);
  const configured = (file: string): string[] => {
    if (templatesUrl) return [buildRemoteTemplateUrl(file, toRawGithubUrl(templatesUrl))];
    return templatesPath ? [templateInFolder(file, ensureTrailingSlash(projectPath(templatesPath)))] : [];
  };
  return {
    indexes: layoutsConfigCandidates(folder),
    templates: (file) => [...new Set([...configured(file), templateInFolder(file, folder)])],
  };
}

function addressSource(indexUrl: string, templatesUrl?: string): LayoutsSource {
  const base = templatesUrl ? toRawGithubUrl(templatesUrl) : templatesBaseFromConfigUrl(indexUrl);
  return { indexes: [indexUrl], templates: (file) => [buildRemoteTemplateUrl(file, base)] };
}

/** An index configured by its address, whose templates may also be in the standard folder of the project. */
function configuredSource(indexUrl: string, templatesUrl: string | undefined, standard: LayoutsSource): LayoutsSource {
  const { indexes, templates } = addressSource(indexUrl, templatesUrl);
  return { indexes, templates: (file) => [...new Set([...templates(file), ...standard.templates(file)])] };
}

/** An index configured by its path in the project, with its templates next to it. */
function indexSource(indexPath: string, templatesPath: string | undefined): LayoutsSource {
  const path = projectPath(indexPath);
  return { ...folderSource(path.slice(0, path.lastIndexOf("/") + 1), templatesPath), indexes: [path] };
}

const missing = (file: string): LayoutsIssue => ({ kind: "missing", file });

function planProjectLayouts(settings: LayoutsSettings, { layoutsDir, layoutsIssue }: LayoutsFolders): Pick<LayoutsPlan, "project" | "absence"> {
  if (layoutsIssue) {
    return { project: [], absence: { kind: "invalid", file: layoutsIssue.file } };
  }
  if (layoutsDir) {
    const named = folderSource(ensureTrailingSlash(layoutsDir));
    return { project: [named], absence: missing(named.indexes[0]) };
  }
  if (settings.layoutsConfigPathOfficial === true) {
    return { project: [folderSource(STANDARD_FOLDER)] };
  }
  const { layoutsConfigPath: index, layoutsConfigPathTemplates: templatesPath } = settings;
  const standard = folderSource(STANDARD_FOLDER, templatesPath);
  if (!index) {
    return { project: [standard], absence: settings.layoutsConfigPathOfficial === false ? missing(standard.indexes[0]) : undefined };
  }
  const configured = webAddress(index) ? configuredSource(index, webAddress(templatesPath), standard) : indexSource(index, templatesPath);
  return { project: [configured, standard], absence: missing(index) };
}

function planOfficialLayouts(settings: LayoutsSettings): LayoutsSource[] {
  const known = OFFICIAL_LAYOUTS_CONFIG_URLS.map((url): LayoutsSource => ({ ...addressSource(url), drawsTemplates: true }));
  if (settings.layoutsConfigPathOfficial !== true) return known;
  const index = webAddress(settings.layoutsConfigPathOfficialUrl || settings.layoutsConfigPath);
  // The official address is already in the known ones, unless its templates are said to be elsewhere.
  if (!index) return known;
  const templatesUrl = webAddress(settings.layoutsConfigPathTemplatesOfficial || settings.layoutsConfigPathTemplates);
  if (index === OFFICIAL_LAYOUTS_CONFIG_URL && (!templatesUrl || templatesUrl === OFFICIAL_LAYOUTS_TEMPLATES_URL)) return known;
  return [addressSource(index, templatesUrl), ...known];
}

/**
 * Where to look for the layouts of a site: the folder its project file names,
 * or else the index it configures and its standard folder. The official ones
 * are what is shown when the project has none, or has broken ones.
 */
export function planLayouts(settings: LayoutsSettings, folders: LayoutsFolders): LayoutsPlan {
  return { ...planProjectLayouts(settings, folders), official: planOfficialLayouts(settings) };
}
