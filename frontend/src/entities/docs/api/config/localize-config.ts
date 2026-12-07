import { applyLanguageBundles, loadConfigLanguageBundles, type JsonReader, type TextReader } from "@gitpagedocs/tools/i18n";
import type { GitPageDocsConfig } from "@/entities/docs/model/types";

/** The readers that fetched the config (local fs, remote raw GitHub, browser fetch). */
export interface LanguageBundleReaders {
  readJson: JsonReader;
  /** Reads bundles written as a script module (`.js`, `.mjs`, `.ts`). */
  readText: TextReader;
}

/**
 * Folds the bundles `config.json` enables (`site.languages` → one file per
 * language toggled on, at its configured path or `gitpagedocs/langs/<lang>.json`)
 * into the config's `site.langmenu` / `translations`. Disabled languages are
 * never fetched; a config without languages comes back unchanged. Run this
 * BEFORE `withConfigDefaults` so bundles outrank the baseline backfill.
 */
export async function localizeConfig(config: GitPageDocsConfig, { readJson, readText }: LanguageBundleReaders): Promise<GitPageDocsConfig> {
  const bundles = await loadConfigLanguageBundles(config, readJson, { readText });
  return applyLanguageBundles(config, bundles);
}
