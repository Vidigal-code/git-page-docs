/** Orchestrate build of config artifacts for gitpagedocs */

import { LAYOUTS, FALLBACK_LAYOUTS } from "../data/layouts.mjs";
import { DOCS } from "../content/docs.mjs";
import { HTML_DOOM } from "../content/html-doom.mjs";
import { PAGINATION_HTML } from "../content/pagination-html.mjs";
import { MERMAID_EXAMPLES } from "../content/mermaid-examples.mjs";
import { CODE_EXAMPLES } from "../content/code-examples.mjs";
import { DOWNLOADS_EXAMPLES } from "../content/downloads-examples.mjs";
import { LINKS_EXAMPLES } from "../content/links-examples.mjs";
import { HOME_EXAMPLES } from "../content/home-examples.mjs";
import { DOC_VERSIONS } from "../data/version-constants.mjs";
import { buildRootConfig } from "./root-config-builder.mjs";
import { buildVersionConfig } from "./version-config-builder.mjs";
import { buildLanguageArtifacts } from "./language-bundles-builder.mjs";

/**
 * Build all config artifacts (root, languages, layouts, versions, docs).
 * @param {object} options - { useLocalLayoutConfig, githubOwner, githubRepo, layoutsDir }
 * @returns {object} { rootConfig, languageBundles, layoutsConfig, docs, docsHtml, docsMermaid, docsCode, docsDownloads, docsHome, docsLinks, versionConfigs }
 */
export function buildConfigArtifacts(options = {}) {
  const { languageToggles, languageBundles } = buildLanguageArtifacts();
  const rootConfig = buildRootConfig({ ...options, languageToggles });
  const layoutsConfig = { layouts: LAYOUTS, fallbackLayoutIds: FALLBACK_LAYOUTS.map((layout) => layout.id) };

  const versionConfigs = {};
  for (const versionId of DOC_VERSIONS) {
    versionConfigs[versionId] = buildVersionConfig(versionId, options);
  }

  return {
    rootConfig,
    languageBundles,
    layoutsConfig,
    docs: DOCS,
    docsHtml: { doom: HTML_DOOM, ...PAGINATION_HTML },
    docsMermaid: MERMAID_EXAMPLES,
    docsCode: CODE_EXAMPLES,
    docsDownloads: DOWNLOADS_EXAMPLES,
    docsLinks: LINKS_EXAMPLES,
    docsHome: HOME_EXAMPLES,
    versionConfigs,
  };
}
