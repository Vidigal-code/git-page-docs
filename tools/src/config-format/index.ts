// Browser-safe: compact config formats written by the generator and expanded by the viewer.
export {
  SITE_ICONS_KEY,
  compactSiteIcons,
  expandSiteIcons,
} from "./site-icons";
export type { CompactSiteIcons, SiteIconField, SiteIconSpec, SiteIconValue } from "./site-icons";
export {
  ROUTE_DEFAULTS_KEY,
  ROUTE_LIST_KEYS,
  applyRouteDefaults,
  factorRouteDefaults,
} from "./route-defaults";
export { findOutdatedConfigKeys } from "./outdated-keys";
export type { OutdatedConfigKey } from "./outdated-keys";
export {
  CONTENT_TYPE_IDS,
  HIERARCHY_KEY,
  MENU_LIST_KEY,
  MENU_LIST_KEYS,
  ROUTE_LIST_KEY,
} from "./content-keys";
export type { ContentTypeId, HierarchyKey, MenuListKey, RouteListKey } from "./content-keys";
export { ConfigModuleError, parseConfigModule } from "./parse-config-module";
export { parseConfigXml } from "./parse-config-xml";
export { MAIN_CONFIG_EXTENSIONS, findMainConfigFile, isConfigFilePath, isConfigRecord, mergeConfigParts, parseConfigPart, readConfigFile } from "./config-part";
export type { ConfigRecord, FoundConfigFile, MainConfigExtension } from "./config-part";
export { DEFAULT_EXTENDS_LIMITS, EXTENDS_KEY, resolveConfigExtends, resolveConfigRelativePath } from "./config-extends";
export type { ConfigPartReader, ExtendsLimits, ExtendsOptions, NamedConfigPart, ResolvedConfig } from "./config-extends";
export type { XmlElement } from "./parse-config-xml";
export {
  PROJECT_FILE_NAMES,
  STANDARD_DOCS_DIR,
  STANDARD_LAYOUTS_DIR,
  STANDARD_PROJECT_FOLDERS,
  isRepositoryFolder,
  locateProjectFolders,
  parseProjectFile,
  resolveProjectPath,
  settlePathStyle,
} from "./project-folders";
export type { LocatedProjectFolders, ProjectFileName, ProjectFileReader, ProjectFolders } from "./project-folders";
