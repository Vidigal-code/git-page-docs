// The view itself is in `./view`: a page loads it only when an address asks for the JSON context.
// The button carries its dialog apart too, and reads it the first time it is pressed.
export { JSON_CONTEXT_PARAM, JSON_CONTEXT_VIEW_PARAM, queryWithoutJsonContext, requestedJsonContext, requestedJsonContextLanguage, requestedJsonContextView } from "./model/json-context-request";
export { resolveJsonContextLabels } from "./model/json-context-labels";
export type { JsonContextLabels } from "./model/json-context-labels";
export type { JsonContextLanguageFile, JsonContextLanguageFiles } from "./model/json-context-language-file";
export { JsonContextButton } from "./ui/json-context-button";
