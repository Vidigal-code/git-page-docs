/** Between a lower-case letter or digit and an upper-case letter: `apiKey` -> `api Key`. */
const CAMEL_CASE_BOUNDARY = /(?<=[\p{Ll}\p{N}])(?=\p{Lu})/gu;
/** Before the last capital of an acronym that starts a word: `HTTPServer` -> `HTTP Server`. */
const ACRONYM_BOUNDARY = /(?<=\p{Lu})(?=\p{Lu}\p{Ll})/gu;
const WORD = /[\p{L}\p{N}]+/gu;
const MIN_TOKEN_LENGTH = 2;

/**
 * Search terms of a text: lower-cased words, with identifiers such as
 * `resolveApiKey`, `from_env` or `HTTPServer` split into their parts so a
 * question in plain words matches the code that implements it.
 */
export function tokenize(text: string): string[] {
  const spaced = text.replace(ACRONYM_BOUNDARY, " ").replace(CAMEL_CASE_BOUNDARY, " ");
  const words = spaced.toLowerCase().match(WORD) ?? [];
  return words.filter((word) => word.length >= MIN_TOKEN_LENGTH);
}
