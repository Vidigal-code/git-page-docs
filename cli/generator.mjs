/**
 * The site generator as the commands see it: what builds the files of a
 * documentation site, writes them and runs the programs a publication needs.
 * `generator.d.mts` types this surface.
 */
export { buildConfigArtifacts } from "./builders/config-orchestrator.mjs";
export { buildLanguageArtifacts } from "./builders/language-bundles-builder.mjs";
export { DEFAULT_RENDERING_URL, resolveRenderingUrl } from "./builders/project-links.mjs";
export { buildRootConfig } from "./builders/root-config-builder.mjs";
export { buildMdRoute } from "./builders/route-builders.mjs";
export { createThemeTemplate } from "./builders/theme-template.mjs";
export { versionDocPath } from "./contracts/doc-folders.mjs";
export { DOC_VERSIONS, PACKAGE_VERSION } from "./contracts/doc-versions.mjs";
export { SUPPORTED_LANGUAGES } from "./contracts/languages.mjs";
export { layoutsArtifactPaths } from "./contracts/layouts-paths.mjs";
export { FALLBACK_LAYOUTS, LAYOUTS } from "./data/layouts.mjs";
export { DEFAULT_HIERARCHY } from "./data/route-metas.mjs";
export { normalizeToOutputPath } from "./runtime/doc-path-resolver.mjs";
export { runExecutable, runExecutableCapture } from "./runtime/exec.mjs";
export { writeConfigOnlyOutput } from "./runtime/output.mjs";
export { ensureGitHubPagesWorkflow } from "./runtime/workflow.mjs";
