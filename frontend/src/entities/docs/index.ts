export {
  findRepositoryDocs,
  loadRemoteDocsData,
  parseSupportedLanguage,
  loadStandaloneLayoutsAndThemes,
  fetchOfficialSiteConfig,
  type OfficialSiteConfig,
  type SupportedLanguage,
} from "./api/load-remote-docs-data-client";
export { loadMemoryDocsData, type MemoryDocs } from "./api/load-memory-docs-data";
export type { SiteFiles } from "./api/io/site-files";
export { isThemeTemplate, type LoadedLayouts } from "./api/layouts/read-layouts";
export type { LayoutsSettings } from "./api/layouts/plan-layouts";

export { buildFooterConfigFromData } from "./lib/footer/build-footer-config";
export { toShellDocsData } from "./lib/shell/to-shell-docs-data";
export { SITE_CONFIG_DEFAULTS } from "./lib/with-config-defaults";
export { getLanguageLabelFromMenu, getLangMenuLabelFromMenu } from "./lib/i18n/lang-menu";
export { findConfigError } from "./lib/config-error";
export { resolveAiChatSettings, type AiChatServer, type AiChatSettings, type ReadyAiChatServer } from "./lib/ai-chat-settings";
export { resolveTranslation } from "./lib/i18n/resolve-translation";
export { extractHeadingsFromHtml, type HeadingItem } from "./lib/markdown/extract-headings";
export { hasMarkdownDocument, isPageWritten, resolvePageMarkdownSource } from "./lib/markdown/resolve-page-markdown";
export { scopeMarkdownHtml, scopeMarkdownId } from "./lib/markdown/scope-markdown-html";
export { useMarkdownContent } from "./lib/markdown/use-markdown-content";
export { usePageMarkdownHtml } from "./lib/markdown/use-page-markdown-html";
export { buildContainerSearchEntries } from "./lib/pagination/container-search-entries";
export { createContainerPageResolver, resolveContainerPages, type PaginatedContainer, type ResolvedContainerPages } from "./lib/pagination/resolve-container-pages";
export { resolveContainerActions, SHIPPED_CONTAINER_ACTIONS } from "./lib/container-actions/resolve-container-actions";
export { isButtonAddress, resolveContainerButtons } from "./lib/container-buttons/resolve-container-buttons";
export { resolveContainerBackToTop } from "./lib/back-to-top/resolve-container-back-to-top";
export { showsHeaderControl } from "./lib/header-controls";
export { HEADER_CONTROLS } from "./model/types/header-controls";
export { CONTAINER_ACTIONS } from "./model/types/container-actions";
export { CONTAINER_BUTTON_ICON_POSITIONS, CONTAINER_BUTTON_OPENS, CONTAINER_BUTTON_PLACEMENTS } from "./model/types/container-buttons";
export { CONTAINER_MODES } from "./model/types/container-mode";
export { MODERN_STYLE_VARIABLES, modernLayout, toModernCssVars, type ModernLayout } from "./lib/container-mode/modern-style";
export { jsonContextAddress } from "./lib/json-context/json-context-address";
export { MODERN_STYLE_FIELDS } from "./model/types/modern-style";
export { resolveRouteGuideAlignment } from "./lib/route-guide/resolve-route-guide-alignment";
export { buildVersionPath } from "./lib/routing/version-path";
export { resolveThemeByMode } from "./lib/theme/resolve-theme-by-mode";
export { BACKGROUND_BOUNDS, resolveThemeBackground } from "./lib/theme/resolve-theme-background";
export { LAYER_NUMBER_BOUNDS, LAYER_PAIR_BOUNDS, MAX_LAYERS } from "./lib/theme/background-layers";
export { CONTAINER_MOTION_BOUNDS, containerEntrance } from "./lib/theme/container-entrance";
export { MAX_MOTION_FRAMES, MOTION_FRAME_BOUNDS, frameAt } from "./lib/theme/motion-frames";
export { THEME_BASELINE } from "./lib/theme/theme-baseline";
export { THEME_BACKGROUND_KINDS, type ThemeBackgroundKind } from "./model/types/theme-background";
export type { MotionFrame, ResolvedMotionFrame, ThemeContainerMotion } from "./model/types/theme-motion";
export { ThemePreloadScript } from "./ui/theme-preload-script/theme-preload-script";
export {
  SHELL_THEME_CACHE_KEY,
  readCachedShellThemes,
  writeCachedShellThemes,
  type CachedShellThemes,
} from "./lib/theme/theme-cache";
export {
  DEFAULT_THEME_COLORS,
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
export { PAGE_BLOCK_TYPES } from "./model/types/config";
export { getPageCompositions } from "./lib/validate-page-compositions";
export { CARD_BUTTON_WIDTHS } from "./model/types/card-button";
export { LINK_TARGETS } from "./model/types/links";
export {
  DEFAULT_HOME_MOTION,
  DEFAULT_HOME_NAVIGATION,
  DEFAULT_HOME_SIDE_MARGIN,
  HOME_ACTION_STYLES,
  HOME_ALIGNMENTS,
  HOME_LINK_OPENS,
  HOME_MEDIA_POSITIONS,
  HOME_MEDIA_PROVIDERS,
  HOME_MOTION_EASINGS,
  HOME_MOTION_EFFECTS,
  HOME_NAVIGATION_ALIGNMENTS,
  HOME_NAVIGATION_DISPLAYS,
  HOME_NAVIGATION_PLACEMENTS,
  HOME_SECTION_TYPES,
} from "./model/types/home";
export { FULLSCREEN_BY_DEFAULT } from "./lib/config/fullscreen-default";
export { DEFAULT_CARD_BUTTON, DEFAULT_CARD_PAGE_SIZE, resolveCardColumns } from "./lib/config/card-list-reader";
export { DEFAULT_HOME_LAYOUT } from "./lib/home/parse-home-config";
export { DEFAULT_LINK_TARGET } from "./lib/links/parse-links-config";
export { parseCodeConfig } from "./lib/code/parse-code-config";
export { CODE_EXTENSIONS } from "./lib/code/load-code-document";
