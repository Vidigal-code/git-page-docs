export {
  findRepositoryDocs,
  loadRemoteDocsData,
  parseSupportedLanguage,
  loadStandaloneLayoutsAndThemes,
  fetchOfficialSiteConfig,
  type OfficialSiteConfig,
  type SupportedLanguage,
} from "./api/load-remote-docs-data-client";

export { buildFooterConfigFromData } from "./lib/footer/build-footer-config";
export { toShellDocsData } from "./lib/shell/to-shell-docs-data";
export { markdownToHtml } from "./api/utils/markdown";
export { renderMarkdownBody } from "./api/utils/markdown-body";
export { SITE_CONFIG_DEFAULTS } from "./lib/with-config-defaults";
export { getLanguageLabelFromMenu, getLangMenuLabelFromMenu } from "./lib/i18n/lang-menu";
export { findConfigError } from "./lib/config-error";
export { resolveAiChatSettings, type AiChatServer, type AiChatSettings, type ReadyAiChatServer } from "./lib/ai-chat-settings";
export { resolveTranslation } from "./lib/i18n/resolve-translation";
export { extractHeadingsFromHtml, type HeadingItem } from "./lib/markdown/extract-headings";
export { hasMarkdownDocument, resolvePageMarkdownHtml, resolvePageMarkdownSource } from "./lib/markdown/resolve-page-markdown";
export { scopeMarkdownHtml, scopeMarkdownId } from "./lib/markdown/scope-markdown-html";
export { useMarkdownContent } from "./lib/markdown/use-markdown-content";
export { usePageMarkdownHtml } from "./lib/markdown/use-page-markdown-html";
export { buildContainerSearchEntries } from "./lib/pagination/container-search-entries";
export { createContainerPageResolver, resolveContainerPages, type PaginatedContainer, type ResolvedContainerPages } from "./lib/pagination/resolve-container-pages";
export { resolveContainerBackToTop } from "./lib/back-to-top/resolve-container-back-to-top";
export { resolveRouteGuideAlignment } from "./lib/route-guide/resolve-route-guide-alignment";
export { buildVersionPath } from "./lib/routing/version-path";
export { resolveThemeByMode } from "./lib/theme/resolve-theme-by-mode";
export { resolveThemeBackground } from "./lib/theme/resolve-theme-background";
export { ThemePreloadScript } from "./ui/theme-preload-script/theme-preload-script";
export {
  SHELL_THEME_CACHE_KEY,
  readCachedShellThemes,
  writeCachedShellThemes,
  type CachedShellThemes,
} from "./lib/theme/theme-cache";
export {
  THEME_CSS_VAR_BY_COLOR,
  toBaseThemeCssVars,
  toDocsShellCssVars,
  toSearchShellCssVars,
} from "./lib/theme/to-css-vars";
export { getEmbedUrl, isNativeAudio, isNativeVideo } from "./lib/video/embed-url";
export { getBackgroundAudioConfig, type ResolvedBackgroundAudioConfig } from "./lib/audio";
export { buildVersionLinkOptions, type VersionLinkOption } from "./lib/version-links";
export { formatUpdateDate, resolveUpdateDatePattern } from "./lib/format-update-date";
export { resolvePageHierarchy } from "./lib/hierarchy/resolve-page-hierarchy";

export type * from "./model/types";
export { type MenuNode, type MenuEntry, type BreadcrumbItem, getBreadcrumbTrail } from "./model/menu";
export { getRouteIndexByPath, getPageIndexByPathClick, getPathClickByRouteId, getUrlParamsForPathClick } from "./model/menu-utils";
export type { BrowseItem } from "./model/navigation";
export { CODE_LANGUAGES } from "./model/types/code";
export { DEFAULT_HOME_MOTION, DEFAULT_HOME_SIDE_MARGIN } from "./model/types/home";
export { parseCodeConfig } from "./lib/code/parse-code-config";
export { CODE_EXTENSIONS } from "./lib/code/load-code-document";
