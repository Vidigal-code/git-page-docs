import { isJsonObject, type JsonObject, type JsonValue } from "../project";

/** What a value written once for every language, or once for each, says in one of them. */
export function saidIn(value: JsonValue | undefined, language: string): JsonValue | undefined {
  return isJsonObject(value) ? value[language] ?? value.en : value;
}

interface Said {
  language: string;
  value: JsonValue;
  /** The languages the documentation is written in. */
  languages: readonly string[];
  /** Whether the languages that said the same go on saying the same, as one address does in several of them. */
  isTogether?: boolean;
}

/** What a value says in each language, also when it is written once for all of them. */
function inEach(value: JsonValue | undefined, languages: readonly string[]): JsonObject {
  if (isJsonObject(value)) return value;
  return value === undefined ? {} : Object.fromEntries(languages.map(language => [language, value]));
}

/** What such a value is once it says something else in one language: what was said once for all of them stays so in the others. */
export function withSaidIn(before: JsonValue | undefined, { language, value, languages, isTogether = false }: Said): JsonValue {
  const said = inEach(before, languages);
  const old = said[language];
  const follows = (other: string): boolean => isTogether && old !== undefined && said[other] === old;
  return { ...Object.fromEntries(Object.entries(said).map(([other, text]) => [other, follows(other) ? value : text])), [language]: value };
}
