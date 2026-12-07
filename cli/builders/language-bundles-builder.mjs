/** Build the `site.languages` toggles + per-language UI string bundles for gitpagedocs */
import { buildLanguageEntries, findMissingLanguageNames, splitLanguageBundles } from "@gitpagedocs/tools/i18n";
import { SUPPORTED_LANGUAGES } from "../contracts/languages.mjs";
import { defaultLangMenu } from "../data/i18n-langmenu.mjs";
import { defaultTranslations } from "../data/i18n-translations.mjs";

function assertLanguageStrings(languages) {
  const missing = languages.filter((language) => !defaultLangMenu[language]);
  if (missing.length > 0) {
    throw new Error(`No UI strings (i18n-langmenu) for supported language(s): ${missing.join(", ")}`);
  }
}

/** Every bundle names every language for the language selector. */
function assertLanguageNames(bundles, languages) {
  const missing = Object.entries(findMissingLanguageNames(bundles, languages));
  if (missing.length > 0) {
    const details = missing.map(([language, unnamed]) => `${language}: ${unnamed.join(", ")}`).join("; ");
    throw new Error(`UI strings (i18n-langmenu) do not name every language (${details})`);
  }
}

/**
 * @param {string} [langsDir] Repo-relative folder of the bundles; the default langs folder when omitted.
 * @returns {{ languageToggles: Record<string, { enabled: boolean, path: string }>, languageBundles: Record<string, object> }}
 */
export function buildLanguageArtifacts(langsDir) {
  const languages = [...SUPPORTED_LANGUAGES];
  assertLanguageStrings(languages);
  const languageBundles = splitLanguageBundles(languages, defaultLangMenu, defaultTranslations);
  assertLanguageNames(languageBundles, languages);
  return { languageToggles: buildLanguageEntries(languages, langsDir), languageBundles };
}
