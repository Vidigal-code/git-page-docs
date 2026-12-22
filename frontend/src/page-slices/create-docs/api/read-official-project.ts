import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { isJsonContextPath } from "@gitpagedocs/tools/json-context/viewer";
import type { LayoutsSettings } from "@/entities/docs";
import { decode } from "../model/files";
import { StudioError, folder, format, isFilePath, isJsonObject, openedVersion, readConfig, root, type JsonObject, type JsonValue, type Project } from "../model/project";

const ICON = "gitpagedocs/icon.svg";
/** The texts of the site in each language. */
const TEXTS = "gitpagedocs/langs";
/** The file a version keeps its settings in, as the list of the versions names it. */
const VERSION_SETTINGS = "/config.json";
/** The settings that say where the layouts are with a text. One more says it with yes or no. */
const LAYOUTS_TEXTS = ["layoutsConfigPathOfficialUrl", "layoutsConfigPathTemplatesOfficial", "layoutsConfigPath", "layoutsConfigPathTemplates"] as const;

/** The official documentation as the studio starts with it. */
export interface OfficialProject {
  files: Project;
  /** What its site says about where its layouts are, which they are read with. */
  layoutsSettings: LayoutsSettings;
}

/** The path of a file as a configuration writes it, from the folder everything is read in. */
function pathIn(base: string, file: string): string {
  return file.slice(base.length + 1).replaceAll("\\", "/");
}

/** The version a documentation opens with, as its list has it, and the folder that version is kept in. */
function openedFolder(config: JsonObject): { entry: JsonObject; directory: string } {
  const entry = openedVersion(config);
  const path = entry?.path;
  // A version is read where the versions are kept, and nowhere else.
  if (!entry || typeof path !== "string" || !path.startsWith(folder) || !path.endsWith(VERSION_SETTINGS) || !isFilePath(path)) throw new StudioError("missingVersion");
  return { entry, directory: path.slice(0, -VERSION_SETTINGS.length) };
}

/** What the settings of a site say about where its layouts are, each setting only when it is written as what it is. */
function layoutsSettingsOf(site: JsonValue | undefined): LayoutsSettings {
  if (!isJsonObject(site)) return {};
  const { layoutsConfigPathOfficial: isOfficial } = site;
  const settings: LayoutsSettings = typeof isOfficial === "boolean" ? { layoutsConfigPathOfficial: isOfficial } : {};
  for (const key of LAYOUTS_TEXTS) {
    const said = site[key];
    if (typeof said === "string") settings[key] = said;
  }
  return settings;
}

/**
 * The official documentation kept in a folder: its settings, listing alone
 * the version it opens with, its texts, its icon and every file of that
 * version. The JSON contexts are left out: they repeat everything else, and
 * the studio writes them again when the documentation is exported.
 */
export function readOfficialProject(base: string): OfficialProject {
  const config = readConfig({ [root]: readFileSync(join(base, root), "utf8") }, root);
  const { entry, directory } = openedFolder(config);
  const control = isJsonObject(config.versionControl) ? config.versionControl : {};
  const files: Project = { [root]: format({ ...config, versionControl: { ...control, versions: [entry] } }) };
  const load = (path: string): void => {
    files[path] = decode(path, new Uint8Array(readFileSync(join(base, path))));
  };
  load(ICON);
  for (const read of [directory, TEXTS]) {
    for (const found of readdirSync(join(base, read), { recursive: true, withFileTypes: true })) {
      const path = pathIn(base, join(found.parentPath, found.name));
      if (found.isFile() && !isJsonContextPath(path)) load(path);
    }
  }
  return { files, layoutsSettings: layoutsSettingsOf(config.site) };
}
