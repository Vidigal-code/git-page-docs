import { isJsonContextFileName, isJsonContextView, readJsonContextSettings, type JsonContextView } from "@gitpagedocs/tools/json-context/viewer";

/** The address parameter that asks for the JSON context: `?jsoncontext=<file name>`. */
export const JSON_CONTEXT_PARAM = "jsoncontext";
/** The address parameter that says how the file is shown, in place of what the site says: `jsoncontextview=file` or `=page`. */
export const JSON_CONTEXT_VIEW_PARAM = "jsoncontextview";

/**
 * The JSON context an address asks for, by the name of its file. Nothing when
 * the address asks for none, the name is no safe file name, or the site
 * turned the JSON context off (`settings` is `site.jsonContext`).
 */
export function requestedJsonContext(params: Pick<URLSearchParams, "get">, settings: unknown): string | undefined {
  const fileName = params.get(JSON_CONTEXT_PARAM);
  return isJsonContextFileName(fileName) && readJsonContextSettings(settings).enabled ? fileName : undefined;
}

/**
 * How the JSON context an address asks for is shown: as the address says, or
 * else as the site does (`settings` is `site.jsonContext`), which shows the
 * file itself unless it says otherwise.
 */
export function requestedJsonContextView(params: Pick<URLSearchParams, "get">, settings: unknown): JsonContextView {
  const asked = params.get(JSON_CONTEXT_VIEW_PARAM);
  return isJsonContextView(asked) ? asked : readJsonContextSettings(settings).view;
}

/** The address parameters that name a language: the one being read, then the one of the menu a page is named in. */
const LANGUAGE_PARAMS = ["lang", "menu"] as const;

/**
 * The language whose JSON context an address asks for: the one it names, or
 * else the one of the menu its page is named in, as long as the documentation
 * is written in it. An address that names none asks for the language being read.
 */
export function requestedJsonContextLanguage(params: Pick<URLSearchParams, "get">, available: readonly string[], reading: string): string {
  for (const name of LANGUAGE_PARAMS) {
    const named = params.get(name);
    if (named !== null && available.includes(named)) return named;
  }
  return reading;
}

/** The query of the same address without the JSON context: the way back to the documentation. */
export function queryWithoutJsonContext(params: URLSearchParams): string {
  const rest = new URLSearchParams(params);
  rest.delete(JSON_CONTEXT_PARAM);
  rest.delete(JSON_CONTEXT_VIEW_PARAM);
  const query = rest.toString();
  return query ? `?${query}` : "";
}
