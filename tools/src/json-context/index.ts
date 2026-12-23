// Browser-safe: the document that carries a whole documentation in one language, to be handed to a model.
export { JSON_CONTEXT_DIRECTORY, isJsonContextFileName, isJsonContextPath, jsonContextPath } from "./location";
export { DEFAULT_JSON_CONTEXT_SETTINGS, JSON_CONTEXT_VERSIONS, JSON_CONTEXT_VIEWS, isJsonContextView, jsonContextAbsence, readJsonContextSettings } from "./settings";
export type { JsonContextAbsence, JsonContextInclude, JsonContextSettings, JsonContextVersions, JsonContextView } from "./settings";
export { JSON_CONTEXT_FORMAT, JSON_CONTEXT_FORMAT_VERSION } from "./document";
export type {
  JsonContextBlock,
  JsonContextConfiguration,
  JsonContextDocument,
  JsonContextFile,
  JsonContextLayout,
  JsonContextLink,
  JsonContextLinkKind,
  JsonContextMedia,
  JsonContextMenu,
  JsonContextOmission,
  JsonContextPage,
  JsonContextSite,
} from "./document";
export { buildJsonContext } from "./build";
export type { JsonContextReader, JsonContextSource, JsonContextVersion } from "./build";
export { writeJsonContexts } from "./write";
export type { JsonContextFiles, JsonContextReport, JsonContextSkip } from "./write";
