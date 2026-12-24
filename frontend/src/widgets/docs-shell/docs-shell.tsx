"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useThemeBackgroundPlayback } from "@/features/theme-background";
import { LayoutsFallbackNotice } from "@/features/layouts-fallback";
import { containerModeLook, offersContainerModeChoice, resolveContainerMode, startingContainerMode } from "./model/container-mode";
import { getBasePath, toFullPath } from "@/shared/lib/base-path";
import { fill } from "@/shared/lib/fill-text";
import { buildStandaloneHref, parseStandaloneType, standaloneRequest, withoutContent } from "./model/standalone-view";
import { DocsShellStandaloneView } from "./ui/docs-shell-standalone-view";
import {
  hasMarkdownDocument,
  getLangMenuLabelFromMenu,
  buildContainerSearchEntries,
  usePageMarkdownHtml,
  resolvePageMarkdownSource,
  resolveAiChatSettings,
  resolveThemeBackground,
  containerEntrance,
  toDocsShellCssVars,
  type LoadedDocsData,
  type LoadedPage,
  type DocumentNavigationOptions,
  type MenuEntry,
  type ContentTypeRouteConfig,
  type ThemeMode,
} from "@/entities/docs";
import { useDocsPreferences } from "./model/use-docs-preferences";
import { useDocsShellConfig } from "./model/use-docs-shell-config";
import { useDocsShellKeyboard } from "./model/use-docs-shell-keyboard";
import { useDocsShellLinearNav } from "./model/use-docs-shell-linear-nav";
import { useDocsShellState } from "./model/use-docs-shell-state";
import { useDocsShellFullscreen } from "./model/use-docs-shell-fullscreen";
import { useDocsShellUrl } from "./model/use-docs-shell-url";
import { useDocsShellVersionSync } from "./model/use-docs-shell-version-sync";
import { useDocsShellLabels } from "./model/use-docs-shell-labels";
import { useDocsShellUrlParams } from "./model/use-docs-shell-url-params";
import { useOpenRoute } from "./model/use-open-route";
import { usePageLinks } from "./model/use-page-links";
import { useSoughtHeading } from "./model/use-sought-heading";
import { leaveStepBack } from "./model/page-step";
import { getCurrentPageBreadcrumbTrail, getPageIndexByPathClick, getUrlParamsForPathClick, getMenuDisplayNodes } from "./model/menu-tree";
import { useDocumentThemeVars } from "@/shared/lib/use-document-theme-vars";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { useFocusMode } from "./model/use-focus-mode";
import type { FocusNavigationTarget } from "./model/focus-navigation";
import { NarrationPanel, resolveNarrationLabels, useMarkdownNarration } from "@/features/markdown-narration";
import { useFocusDocuments } from "./model/use-focus-documents";
import type { OnMenuClickOptions } from "./model/use-docs-shell-navigation-state";
import { markdownFileName } from "./model/markdown-file-name";
import { useNavMenuBlockPreference } from "@/features/nav-menu-block-preference";
import { useRouteAuthorization } from "@/features/route-authorization";
import { useDocsAccess, DocsAccessGate } from "@/features/docs-access";
import { resolveDocsLockIconConfig } from "@/shared/lib/icons/nav-menu/resolve-nav-menu-icon";
import { useContainerPagination } from "./model/use-container-pagination";
import { ContainerPagination } from "./ui/content-type-containers/container-pagination";
import { useVersionRouting } from "./model/use-version-routing";
import { CollapsedNavRail } from "./ui/docs-shell-collapsed-rail";
import { DocsShellMainContent } from "./ui/docs-shell-main-content";
import { DocsShellOverlays } from "./ui/docs-shell-overlays";
import { DocsShellSidebar } from "./ui/docs-shell-sidebar";
import { DocsShellAudioSurface } from "./ui/docs-shell-audio-surface";
import { DocsShellBackgroundControl } from "./ui/docs-shell-background-control";
import { buildAudioRouteControlsConfig } from "./ui/content-type-containers/audio-route-controls-config";
import type { BrowseNavigationProps } from "./model/content-browse-props";
import { DocsShellProvider } from "./model/docs-shell-context";
import { useShellHost } from "./model/shell-host";
import { useFollowedStartingLook } from "./model/use-followed-starting-look";
import { AudioPlayerProvider } from "@/features/audio-player";
import dynamic from "next/dynamic";

const ThemeBackground = dynamic(
  () => import("@/features/theme-background/renderer").then((module) => module.ThemeBackground),
  { ssr: false },
);

// The AI chat drawer (vault + provider stack) is heavy and only needed after
// the user opens the chat, so it is code-split and mounted on first open.
const AiChatDrawer = dynamic(
  () => import("../ai-chat-drawer/ui/ai-chat-drawer").then((mod) => mod.AiChatDrawer),
  { ssr: false },
);
import { resolveAiChatOpenIconConfig, resolveAiChatCloseIconConfig, resolveAiChatSettingsIconConfig, resolveAiChatSendIconConfig, resolveAiChatCancelIconConfig, resolveAiChatTrashIconConfig, resolveAiChatClearChatIconConfig, resolveAiChatClearDataIconConfig, resolveAiChatExpandIconConfig, resolveAiChatCollapseIconConfig, resolveAiChatLockIconConfig } from "@/shared/lib/icons/ai-chat/resolve-ai-chat-icon";
import { MarkdownViewLabelsProvider } from "@/features/source-code-highlight";
import { useJsonContextRequest } from "./model/use-json-context-request";
import { DocsShellJsonContext } from "./ui/docs-shell-json-context";
import { resolveMarkdownViewLabels } from "./model/markdown-view-labels";
import styles from "./docs-shell.module.css";

function getCurrentPagePath(page: LoadedPage | undefined, language: string): string {
  if (page?.blocks) return `page:${page.id}`;
  return page?.md?.config.path?.[language] ?? page?.html?.config.path?.[language] ??
    (page?.html?.config.url ? `url:${page.html.config.url[language] ?? page.html.config.url.en}` : null) ??
    (page?.video ? `page:${page.id}` : null) ?? (page?.audio ? `page:${page.id}` : "");
}

function getFocusFileName(page: LoadedPage | undefined, language: string): string {
  return page?.blocks ? `page-${page.id}.md` : markdownFileName(page?.md?.config.path?.[language]);
}

/** What is said of the bar above the document of a page: above the first one, on a page that shows several. */
function documentActions(page: LoadedPage | undefined): ContentTypeRouteConfig["actions"] {
  const config: ContentTypeRouteConfig | undefined = page?.md?.config ?? page?.blocks?.find((block) => block.type === "md")?.content.config;
  return config?.actions;
}

interface DocumentSequence {
  entries: readonly MenuEntry[];
  index: number;
}

function documentSequence(mode: DocumentNavigationOptions["mode"], menu: DocumentSequence, markdown: DocumentSequence) {
  if (mode === "markdown" && markdown.index >= 0) return { ...markdown, paginated: true };
  return { ...menu, paginated: mode === "pagination" };
}

function resolvePageIndex(index: number, count: number): number {
  return index >= 0 && index < count ? index : 0;
}

export function DocsShell({ data }: Readonly<{ data: LoadedDocsData }>) {
  const { getCurrentSearchParams, replaceUrlWithoutNavigation, pathname, router, searchParams } = useDocsShellUrl();
  const containerMode = resolveContainerMode(data.config.site.containerMode, searchParams);
  const modeLook = useMemo(() => containerModeLook(data.config.site.containerMode, containerMode), [data.config.site.containerMode, containerMode]);

  const { languageStorageKey, versionStorageKey, themeModeStorageKey, themeLayoutStorageKey } = useDocsPreferences(
    data.config.site.name,
  );
  const { blockMenuOnNav, setBlockMenuOnNav } = useNavMenuBlockPreference(data.config.site.name);
  const isLanguageSelectVisible = data.availableLanguages.length > 1;
  const host = useShellHost();

  const state = useDocsShellState(data, {
    languageStorageKey,
    themeModeStorageKey,
    themeLayoutStorageKey,
    blockMenuOnNav,
    sidebarOpenByDefault: modeLook.menuOpenByDefault,
    isSidebarAside: host?.isMenuAside,
    searchParams,
    pathname,
    getCurrentSearchParams,
    replaceUrlWithoutNavigation,
    shownThemeId: host?.shownThemeId,
  });

  const {
    menuOpen,
    setMenuOpen,
    sidebarOpen,
    setSidebarOpen,
    versionLinksPopupOpen,
    setVersionLinksPopupOpen,
    infoPopupOpen,
    setInfoPopupOpen,
    pageIndex,
    setPageIndex,
    onMenuClick: onMenuClickState,
    toggleNode,
    isNodeExpanded,
    expandAncestors,
    browse,
    language,
    onLanguageChange,
    startingThemeId,
    activeThemeId,
    activeLayout,
    nextMode,
    canToggleMode,
    onThemeChange,
    onToggleMode,
  } = state;

  // A page that hosts the documentation follows the language its reader chose.
  const reportLanguage = host?.onLanguage;
  useEffect(() => {
    reportLanguage?.(language);
  }, [language, reportLanguage]);
  useFollowedStartingLook(host?.followsStartingLook === true, {
    themeId: startingThemeId,
    containerMode: startingContainerMode(data.config.site.containerMode),
    isContainerModeChosen: offersContainerModeChoice(data.config.site.containerMode),
  }, onThemeChange);

  const {
    evaluatePathAccess,
    ensurePathAccess,
    isPageAccessible,
    isRouteAccessible,
    firstAccessiblePageIndex,
    getDeniedMessage,
  } = useRouteAuthorization(data, language, searchParams);

  const isPathAllowed = useCallback(
    (pathClick: string) => evaluatePathAccess(pathClick).allowed,
    [evaluatePathAccess],
  );

  const {
    urlFullscreenParams,
    onFullscreenRequest,
    closeUrlFullscreen,
    handleInlineFullscreenOpen,
    handleInlineFullscreenClose,
  } = useDocsShellFullscreen({
    data,
    language,
    pathname,
    getCurrentSearchParams,
    replaceUrlWithoutNavigation,
    setPageIndex,
    expandAncestors,
    routerReplace: router.replace,
  });

  const safePageIndex = resolvePageIndex(pageIndex, data.pages?.length ?? data.docs.length);
  const safeAccessiblePageIndex = isPageAccessible(safePageIndex) ? safePageIndex : firstAccessiblePageIndex;
  const sourceCurrentPage = data.pages?.[safeAccessiblePageIndex];
  const containerPagination = useContainerPagination({ data, language, canAccess: isRouteAccessible });
  const selectContainerPage = containerPagination.select;
  const currentPage = containerPagination.pages[safeAccessiblePageIndex];
  // A page that hosts the documentation acts on the page being read.
  const reportPage = host?.onPage;
  const currentPageId = currentPage?.id;
  useEffect(() => {
    if (currentPageId !== undefined) reportPage?.(currentPageId);
  }, [currentPageId, reportPage]);
  const markdownOptions = { legacyDocs: data.docs, pageIndex: safeAccessiblePageIndex, language, canAccessRoute: isRouteAccessible };
  const markdownHtml = usePageMarkdownHtml(currentPage, { ...markdownOptions, markerDefaults: data.config.site.markdownMarkers });
  // Focus mode reads the page's markdown, so routes without one (source-viewer,
  // media-only, untranslated) must not offer it at all.
  const pageHasMarkdown = hasMarkdownDocument(markdownHtml);

  const {
    headerMenuTree,
    headerMenuEntries,
    linearNavigationEntries,
    currentLinearNavigationIndex,
    canGoPrevious,
    canGoNext,
  } = useDocsShellLinearNav(data, language, { pageIndex: safeAccessiblePageIndex, isPathAllowed });
  const displayHeaderMenuTree = useMemo(() => getMenuDisplayNodes(headerMenuTree, data.config.site), [headerMenuTree, data.config.site]);
  const focusData = useMemo<LoadedDocsData>(
    () => data.pages ? { ...data, pages: containerPagination.pages } : data,
    [data, containerPagination.pages],
  );
  const focusDocuments = useFocusDocuments({ data: focusData, entries: headerMenuEntries, language, currentPageIndex: safeAccessiblePageIndex, isPathAllowed, canAccessRoute: isRouteAccessible });
  const activeContainers = containerPagination.containers.filter((container) => container.ownerPageId === currentPage?.id);
  const focusPageSignature = activeContainers.filter((container) => container.type === "md").map((container) => `${container.key}:${container.index}`).join(";");
  const focusDocumentId = `${data.activeVersionId ?? ""}:${language}:${currentPage?.id ?? safeAccessiblePageIndex}:${focusPageSignature}`;
  const quickNavigationEntries = useMemo(() => [
    ...headerMenuEntries,
    ...buildContainerSearchEntries({ containers: containerPagination.containers, menuEntries: headerMenuEntries, language }),
  ], [containerPagination.containers, headerMenuEntries, language]);

  const [quickNavOpen, setQuickNavOpen] = useState(false);
  const { sought, seek } = useSoughtHeading();

  const {
    focusModeOpen,
    setFocusModeOpen,
    focusModeCurrentHtml,
    visibleMarkdown,
    focusModePages,
    safeFocusModePageIndex,
    openFocusMode: openFocusModeInternal,
    closeFocusMode: closeFocusModeInternal,
    onFocusModeNavigate: onFocusModeNavigateInternal,
  } = useFocusMode(markdownHtml, focusDocumentId, { sectionNavigationEnabled: data.config.site.focusMode?.sectionNavigationEnabled, sought });

  const versionFromQuery = searchParams.get("version");
  const pathnameValue = pathname ?? "/";
  const isRemoteRepositorySession = data.activeRepository.source === "remote";
  const { selectedVersionValue, onVersionChange: onVersionChangeInternal } = useVersionRouting({
    pathname: pathnameValue,
    versionFromQuery,
    activeVersionId: data.activeVersionId,
    availableVersions: data.availableVersions,
    isLanguageSelectVisible,
    isRemoteRepositorySession,
    language,
    getCurrentSearchParams,
    routerReplace: router.replace,
  });

  const { headerIconConfig, controlsConfig, navMenuConfig, footerEnabled, footerConfig } = useDocsShellConfig({
    data,
    activeLayout,
    language,
    selectedVersionValue,
    activeThemeId,
    canToggleMode,
    nextModeIsDark: nextMode === "dark",
    currentPage,
    pageHasMarkdown,
  });

  useDocsShellUrlParams({
    searchParams,
    data,
    language,
    pageIndex,
    setPageIndex,
    expandAncestors,
    canNavigateToPathClick: isPathAllowed,
    onFullscreenRequest,
  });

  useDocsShellVersionSync({
    showVersionSelector: controlsConfig.showVersionSelector,
    isRemoteRepositorySession,
    pathname: pathnameValue,
    versionStorageKey,
    availableVersions: data.availableVersions,
    routerReplace: router.replace,
  });

  useDocsShellKeyboard({
    activeNavigation: controlsConfig.activeNavigation,
    focusModeOpen,
    setMenuOpen,
    setFocusModeOpen,
    setQuickNavOpen,
  });

  /** Whether a page may be opened by who is reading, who is told when it may not. */
  const mayOpen = useCallback(
    async (pathClick: string): Promise<boolean> => {
      const { allowed } = await ensurePathAccess(pathClick);
      const deniedMessage = allowed ? undefined : getDeniedMessage(pathClick);
      if (deniedMessage) window.alert(deniedMessage);
      return allowed;
    },
    [ensurePathAccess, getDeniedMessage],
  );

  const onMenuClick = useCallback(
    (pathClick: string, ancestorKeys: string[] = [], options?: OnMenuClickOptions) => {
      void (async () => {
        if (pathClick && !(await mayOpen(pathClick))) return;

        onMenuClickState(pathClick, ancestorKeys, options);
        seek(options?.heading);
        if (options?.containerPage) selectContainerPage(options.containerPage);
        setQuickNavOpen(false);
        const isLink = options?.origin === "link";
        // Who follows a link goes on reading as they were, and finds the page it is on a step back in the browser.
        if (options?.origin !== "focus" && !isLink) setFocusModeOpen(false);
        if (pathClick && typeof window !== "undefined") {
          if (isLink) leaveStepBack(data, { pageId: currentPageId, language });
          const params = getUrlParamsForPathClick(data, pathClick, language, getCurrentSearchParams());
          const isAnotherPage = getPageIndexByPathClick(data, pathClick) !== safeAccessiblePageIndex;
          replaceUrlWithoutNavigation(pathname ?? "/", isAnotherPage ? withoutContent(params) : params);
        }
      })();
    },
    [
      mayOpen,
      onMenuClickState,
      seek,
      selectContainerPage,
      setQuickNavOpen,
      setFocusModeOpen,
      data,
      language,
      pathname,
      currentPageId,
      safeAccessiblePageIndex,
      getCurrentSearchParams,
      replaceUrlWithoutNavigation,
    ],
  );

  const onBreadcrumbNavigate = useCallback(
    (pathClick: string, ancestorKeys: string[]) => {
      onMenuClick(pathClick, ancestorKeys, { origin: "breadcrumb" });
    },
    [onMenuClick],
  );

  const sequence = documentSequence(
    data.config.site.documentNavigation?.mode,
    { entries: linearNavigationEntries, index: currentLinearNavigationIndex },
    { entries: focusDocuments.documents, index: focusDocuments.currentDocumentIndex },
  );
  function selectDocument(index: number): void {
    const target = sequence.entries[index];
    if (target && sequence.index >= 0) onMenuClick(target.pathClick, target.ancestorKeys, { origin: "linear" });
  }

  const openRoute = useOpenRoute(data, language, onMenuClick);
  const pageLinks = usePageLinks(language, openRoute);

  function navigateFocusDocument(destination: FocusNavigationTarget): void {
    const target = focusDocuments.getDocument(destination);
    if (target) onMenuClick(target.pathClick, target.ancestorKeys, { origin: "focus" });
  }

  const onVersionChange = useCallback(
    (versionId: string) => {
      try {
        window.localStorage.setItem(versionStorageKey, versionId);
      } catch {
        // Ignore
      }
      onVersionChangeInternal(versionId);
    },
    [versionStorageKey, onVersionChangeInternal],
  );

  useEffect(() => {
    if (safePageIndex !== safeAccessiblePageIndex) {
      setPageIndex(safeAccessiblePageIndex);
    }
  }, [safeAccessiblePageIndex, safePageIndex, setPageIndex]);

  function openQuickNavigation() {
    setMenuOpen(false);
    setVersionLinksPopupOpen(false);
    setInfoPopupOpen(false);
    setFocusModeOpen(false);
    setQuickNavOpen(true);
  }

  function openVersionLinksPopup() {
    setQuickNavOpen(false);
    setFocusModeOpen(false);
    setInfoPopupOpen(false);
    setVersionLinksPopupOpen(true);
  }

  function openInfoPopup() {
    setMenuOpen(false);
    setQuickNavOpen(false);
    setFocusModeOpen(false);
    setVersionLinksPopupOpen(false);
    setInfoPopupOpen(true);
  }

  function openFocusMode() {
    setMenuOpen(false);
    setQuickNavOpen(false);
    setVersionLinksPopupOpen(false);
    setInfoPopupOpen(false);
    openFocusModeInternal();
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pageIndex]);

  const activeTheme = activeLayout && data.themes[activeLayout.id];
  const background = useMemo(
    () => resolveThemeBackground({ theme: activeTheme, settings: data.config.site.backgroundEffects }),
    [activeTheme, data.config.site.backgroundEffects],
  );
  const backgroundPlayback = useThemeBackgroundPlayback(background);
  const backgroundControl = <DocsShellBackgroundControl playback={backgroundPlayback} site={data.config.site} language={language} isLight={activeLayout?.mode === "light"} />;
  const themeVars = useMemo(
    () => toDocsShellCssVars(activeTheme, data.config.site),
    [activeTheme, data.config.site],
  );
  // Keeps the window scrollbar (owned by <html>, outside the themed wrapper)
  // on the active palette across live theme switches.
  useDocumentThemeVars(activeTheme && themeVars);
  const entrance = useMemo(() => containerEntrance(activeTheme), [activeTheme]);
  // What the page is drawn with: the theme, and over it what the container style sets.
  const cssVars = useMemo(
    () => ({ ...themeVars, ...modeLook.cssVars, ...(entrance && { "--container-entrance": entrance.animation }) }),
    [themeVars, modeLook, entrance],
  );
  const entranceRule = entrance && <style>{entrance.keyframes}</style>;
  const labels = useDocsShellLabels(data, language);
  const markdownViewLabels = useMemo(() => resolveMarkdownViewLabels(data.config.site.langmenu, language), [data.config.site.langmenu, language]);
  const focusFileName = getFocusFileName(currentPage, language);
  const focusContainer = activeContainers.find((container) => container.type === "md");
  const focusMetadata: ContentTypeRouteConfig | undefined = focusContainer?.items[focusContainer.index]?.block.content.config;
  const focusTitle = focusMetadata?.title?.[language] ?? focusMetadata?.title?.en;
  const focusDocument = {
    id: focusDocumentId,
    title: focusTitle ?? focusDocuments.documents[focusDocuments.currentDocumentIndex]?.title ?? focusFileName,
    description: focusMetadata?.description?.[language] ?? focusMetadata?.description?.en,
    source: resolvePageMarkdownSource(currentPage, markdownOptions),
    fileName: focusFileName,
    actions: documentActions(currentPage),
    index: focusDocuments.currentDocumentIndex,
    count: focusDocuments.documents.length,
  };

  const {
    iconImage,
    headerName,
    useReactIcon: useReactHeaderIcon,
    reactIconTag: reactHeaderIconTag,
    reactIconStyle: headerReactIconStyle,
    iconImgWidth: iconImageMenuHeaderImgWidth,
    iconImgHeight: iconImageMenuHeaderImgHeight,
  } = headerIconConfig;

  const routeGuideEnabled = data.config.site.routeGuide !== false;
  const currentPagePath = getCurrentPagePath(sourceCurrentPage, language);
  const breadcrumbTrail = useMemo(
    () => (currentPagePath ? getCurrentPageBreadcrumbTrail(headerMenuTree, currentPagePath) : []),
    [currentPagePath, headerMenuTree],
  );
  const homePathClick = linearNavigationEntries[0]?.pathClick;
  const homeAncestorKeys = linearNavigationEntries[0]?.ancestorKeys ?? [];
  const routeGuideIconConfig = useMemo(
    () => resolveRouteGuideIconConfig(data.config.site, activeLayout?.mode === "dark", getBasePath()),
    [data.config.site, activeLayout?.mode],
  );

  const docsAccess = useDocsAccess(data.config.site.docsAccess, data.config.site.name);
  const narrationEnabled = pageHasMarkdown && docsAccess.state === "unlocked" &&
    data.config.site.accessibility?.enabled !== false && data.config.site.accessibility?.narration?.enabled !== false;
  const narration = useMarkdownNarration({
    ...visibleMarkdown,
    language,
    enabled: narrationEnabled,
    settings: data.config.site.accessibility?.narration,
    exclusivePlayback: data.config.site.mediaExclusivePlayback !== false,
  });
  const accessibilityControls = narrationEnabled ? (
    <NarrationPanel controller={narration} labels={resolveNarrationLabels(data.config.site.langmenu, language)} closeLabel={labels.menuCloseLabel} />
  ) : undefined;
  const docsLockIconConfig = useMemo(
    () => resolveDocsLockIconConfig(data.config.site, activeLayout?.mode ?? "dark", getBasePath()),
    [data.config.site, activeLayout?.mode],
  );
  const docsLockProps = docsAccess.enabled
    ? {
        icon: docsLockIconConfig,
        texts: {
          tooltip: labels.docsAccessLockTooltip,
          popupTitle: labels.docsAccessBlockPopupTitle,
          popupDescription: labels.docsAccessBlockPopupDesc,
          confirmText: labels.docsAccessBlockConfirmBtn,
          cancelText: labels.docsAccessBlockCancelBtn,
        },
        onConfirmBlock: docsAccess.lockAgain,
      }
    : undefined;

  const [isAiChatOpen, setAiChatOpen] = useState(false);
  // Latched on first open so the drawer chunk is never fetched before needed.
  const [isAiChatMounted, setAiChatMounted] = useState(false);
  const openAiChat = useCallback(() => {
    setAiChatMounted(true);
    setAiChatOpen(true);
  }, []);
  const aiChatIconConfig = useMemo(
    () => ({
      open: resolveAiChatOpenIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      close: resolveAiChatCloseIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      settings: resolveAiChatSettingsIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      send: resolveAiChatSendIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      cancel: resolveAiChatCancelIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      trash: resolveAiChatTrashIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      clearChat: resolveAiChatClearChatIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      clearData: resolveAiChatClearDataIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      expand: resolveAiChatExpandIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      collapse: resolveAiChatCollapseIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath()),
      lock: resolveAiChatLockIconConfig(data.config.site, (activeLayout?.mode ?? "dark") as "light" | "dark", getBasePath())
    }),
    [data.config.site, activeLayout?.mode]
  );

  const aiChatSettings = useMemo(() => resolveAiChatSettings(data.config.site, data.activeRepository), [data.config.site, data.activeRepository]);
  const isAiChatEnabledGlobal = data.config.site.aiChatEnabled !== false;

  // Warm the code-split drawer chunk off the critical path (idle time after
  // hydration) so the first open is instant without touching first load.
  useEffect(() => {
    if (!isAiChatEnabledGlobal) return;
    // Best-effort: a stale chunk URL (dev recompile, fresh deploy under an
    // open tab) must not surface as an unhandled rejection — the real open
    // retries the import.
    const warm = () => void import("../ai-chat-drawer/ui/ai-chat-drawer").catch(() => undefined);
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(warm);
      return () => window.cancelIdleCallback(handle);
    }
    const timer = window.setTimeout(warm, 2000);
    return () => window.clearTimeout(timer);
  }, [isAiChatEnabledGlobal]);

  const aiContext = useMemo(() => {
    let rawContent = labels.aiChatEmptyPageContent;
    if (currentPage?.blocks) {
      rawContent = markdownHtml || labels.aiChatEmptyPageContent;
    } else if (currentPage?.md) {
      rawContent = (currentPage.md.markdownByLanguage as Record<string, string>)[language] || labels.aiChatEmptyPageContent;
    } else if (currentPage?.html) {
      rawContent = (currentPage.html.htmlByLanguage as Record<string, string>)[language] || labels.aiChatEmptyPageContent;
    }

    const langMap: Record<string, string> = { "pt": "Portuguese", "en": "English", "es": "Spanish" };
    const fullLang = langMap[language] || language;

    return fill(labels.aiChatSystemPrompt, {
      headerName: headerName || "Docs", language: fullLang, pageId: currentPage?.id || labels.aiChatNoPageId, rawContent,
    });
  }, [headerName, currentPage, language, labels, markdownHtml]);

  const contextValue = {
    data,
    language,
    currentPage,
    labels,
    routeGuideConfig: { enabled: routeGuideEnabled },
  };

  const controlsProps = {
    ...controlsConfig,
    containerMode,
    themeVarsStyle: cssVars,
    onOpenVersionLinksPopup: openVersionLinksPopup,
    onOpenInfoPopup: openInfoPopup,
    onOpenFocusMode: openFocusMode,
    onOpenQuickNavigation: openQuickNavigation,
    onVersionChange,
    onLanguageChange,
    onThemeChange,
    onToggleMode,
  };

  // Shared by the inline content blocks and the URL fullscreen overlay; only the inline ones also show a page in place.
  const navigation: BrowseNavigationProps = {
    pagination: containerPagination,
    canAccessContent: (config) => isRouteAccessible(config.authorization),
    canAccessPdf: (config) => isRouteAccessible(config.authorization),
    routeGuideEnabled,
    routeGuideStyleAlignment: modeLook.guideAlignment,
    breadcrumbTrail,
    onMenuClick: onBreadcrumbNavigate,
    homePathClick,
    homeAncestorKeys,
    routeGuideIconConfig,
    audioRouteControlsConfig: buildAudioRouteControlsConfig(controlsProps),
    standaloneLink: (type) => {
      const standalone = parseStandaloneType(type);
      if (!standalone || !currentPage) return undefined;
      return {
        href: buildStandaloneHref(toFullPath(pathnameValue), new URLSearchParams(searchParams.toString()), { type: standalone, pageId: currentPage.id, language }),
        label: getLangMenuLabelFromMenu(data.config.site.langmenu, language, "openContentOnly", "Open only this content in a new tab"),
      };
    },
  };
  // The page an address names is opened after the first drawing: until then nothing of another page is drawn.
  const standalone = standaloneRequest(data, searchParams, { pageIndex, page: currentPage, canOpen: isPathAllowed });
  const enabledAiChatIconConfig = isAiChatEnabledGlobal ? aiChatIconConfig : undefined;
  const jsonContextFile = useJsonContextRequest(searchParams, data.config.site.jsonContext);

  if (docsAccess.state === "loading") {
    return <div className={styles.wrapper} style={cssVars} />;
  }

  if (docsAccess.state === "locked") {
    return (
      <div className={styles.wrapper} style={cssVars}>
        <DocsAccessGate
          texts={{
            title: labels.docsAccessGateTitle,
            description: labels.docsAccessGateDescription,
            placeholder: labels.docsAccessInputPlaceholder,
            unlockBtn: labels.docsAccessUnlockBtn,
            wrongCredential: labels.docsAccessWrongCredential,
          }}
          onUnlock={docsAccess.unlock}
        />
      </div>
    );
  }

  // Shown once the documentation is open to the reader: a site that asks for a password asks for it first.
  if (jsonContextFile) {
    return <DocsShellJsonContext data={data} fileName={jsonContextFile} language={language} searchParams={searchParams} pathname={pathnameValue} style={cssVars} containerMode={containerMode} />;
  }

  if (standalone.type) {
    return (
      <DocsShellProvider value={contextValue}>
      <MarkdownViewLabelsProvider value={markdownViewLabels}>
        <AudioPlayerProvider config={controlsConfig.audioPlayerConfig} enabled={false} language={language}>
          <div ref={pageLinks} style={cssVars} data-container-mode={containerMode}>
            {entranceRule}
            <DocsShellStandaloneView
              type={standalone.type}
              currentPage={standalone.page}
              data={data}
              language={language}
              isDarkMode={activeLayout?.mode === "dark"}
              activeThemeId={controlsProps.activeThemeId}
              activeThemeMode={activeLayout?.mode as ThemeMode | undefined}
              labels={labels}
              browse={browse}
              navigation={navigation}
            />
          </div>
        </AudioPlayerProvider>
      </MarkdownViewLabelsProvider>
    </DocsShellProvider>
    );
  }

  return (
    <DocsShellProvider value={contextValue}>
      <MarkdownViewLabelsProvider value={markdownViewLabels}>
      <AudioPlayerProvider
        config={controlsConfig.audioPlayerConfig}
        enabled={controlsConfig.showAudioPlayer}
        language={language}
      >
      <div ref={pageLinks} className={`${styles.wrapper} ${!sidebarOpen ? styles.wrapperCollapsed : ""}`} style={cssVars} data-container-mode={containerMode} data-menu-docked={modeLook.menuDocked} data-background-effects={Boolean(background)}>
        {entranceRule}
        {background && <ThemeBackground key={activeThemeId} config={background} paused={backgroundPlayback.paused} />}
        <DocsShellSidebar
          sidebarOpen={sidebarOpen}
          siteName={headerName}
          useReactHeaderIcon={useReactHeaderIcon}
          reactHeaderIconTag={reactHeaderIconTag}
          headerReactIconStyle={headerReactIconStyle}
          activeLayoutMode={activeLayout?.mode as ThemeMode | undefined}
          iconImage={iconImage}
          iconImgWidth={iconImageMenuHeaderImgWidth}
          iconImgHeight={iconImageMenuHeaderImgHeight}
          menuNodes={displayHeaderMenuTree}
          menuCloseLabel={labels.menuCloseLabel}
          onMenuClick={onMenuClick}
          onToggleNode={toggleNode}
          isNodeExpanded={isNodeExpanded}
          onCollapseSidebar={() => setSidebarOpen(false)}
          blockMenuOnNav={blockMenuOnNav}
          setBlockMenuOnNav={setBlockMenuOnNav}
          navMenuConfig={navMenuConfig}
          onOpenAiChat={openAiChat}
          aiChatIconConfig={enabledAiChatIconConfig}
          docsLock={docsLockProps}
          backgroundControl={backgroundControl}
        />

        {!sidebarOpen && (
          <CollapsedNavRail
            menuOpenLabel={labels.menuOpenLabel}
            onExpand={() => setSidebarOpen(true)}
            blockMenuOnNav={blockMenuOnNav}
            setBlockMenuOnNav={setBlockMenuOnNav}
            navMenuConfig={navMenuConfig}
            backgroundControl={backgroundControl}
          />
        )}

        <DocsShellMainContent
          accessibilityControls={focusModeOpen ? undefined : accessibilityControls}
          headerName={headerName}
          iconImage={iconImage}
          useReactHeaderIcon={useReactHeaderIcon}
          reactHeaderIconTag={reactHeaderIconTag}
          headerReactIconStyle={headerReactIconStyle}
          iconImgWidth={iconImageMenuHeaderImgWidth}
          iconImgHeight={iconImageMenuHeaderImgHeight}
          menuOpen={menuOpen}
          menuOpenLabel={labels.menuOpenLabel}
          onToggleMenu={() => setMenuOpen((v) => !v)}
          activeLayoutMode={activeLayout?.mode as ThemeMode | undefined}
          controlsProps={controlsProps}
          navMenuConfig={navMenuConfig}
          currentPage={currentPage}
          data={data}
          language={language}
          labels={labels}
          browse={browse}
          navigation={{ ...navigation, openRoute }}
          onFullscreenOpen={handleInlineFullscreenOpen}
          onFullscreenClose={handleInlineFullscreenClose}
          documents={{ index: sequence.index, count: sequence.entries.length, onSelect: selectDocument }}
          showPagination={sequence.paginated}
          canGoPrevious={canGoPrevious}
          canGoNext={canGoNext}
          footerEnabled={footerEnabled}
          footerConfig={footerConfig}
        />

        <LayoutsFallbackNotice issues={data.layoutsIssues} langmenu={data.config.site.langmenu} language={language} />

        <DocsShellOverlays
          activeLayoutMode={activeLayout?.mode as ThemeMode | undefined}
          blockMenuOnNav={blockMenuOnNav}
          setBlockMenuOnNav={setBlockMenuOnNav}
          backgroundControl={backgroundControl}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          headerName={headerName}
          headerMenuTree={displayHeaderMenuTree}
          onMenuClick={onMenuClick}
          toggleNode={toggleNode}
          isNodeExpanded={isNodeExpanded}
          controlsProps={controlsProps}
          navMenuConfig={navMenuConfig}
          labels={labels}
          controlsConfig={{
            activeNavigation: controlsConfig.activeNavigation,
            focusModeEnabled: controlsConfig.focusModeEnabled,
            focusModeLabel: controlsConfig.focusModeLabel,
            versionLinksLabel: controlsConfig.versionLinksLabel,
            versionLinkOptionsWithLabels: controlsConfig.versionLinkOptionsWithLabels,
            lastUpdateLabel: controlsConfig.lastUpdateLabel,
            updateDate: controlsConfig.updateDate,
          }}
          versionLinksPopupOpen={versionLinksPopupOpen}
          setVersionLinksPopupOpen={setVersionLinksPopupOpen}
          infoPopupOpen={infoPopupOpen}
          setInfoPopupOpen={setInfoPopupOpen}
          quickNavOpen={quickNavOpen}
          quickNavPlaceholder={labels.quickNavPlaceholder}
          quickNavigationEntries={quickNavigationEntries}
          navigateHintLabel={labels.navigateHintLabel}
          selectHintLabel={labels.selectHintLabel}
          escHintLabel={labels.escHintLabel}
          closeHintLabel={labels.closeHintLabel}
          noNavigationResults={labels.noNavigationResults}
          closeQuickNavigation={() => setQuickNavOpen(false)}
          focusModeOpen={focusModeOpen}
          focusModeLabel={controlsConfig.focusModeLabel}
          focusModeCurrentHtml={focusModeCurrentHtml}
          focusSectionIndex={safeFocusModePageIndex}
          focusSectionCount={focusModePages.length}
          focusDocument={focusDocument}
          focusDocumentNavigation={{
            firstLabel: labels.focusFirstDocumentLabel,
            lastLabel: labels.focusLastDocumentLabel,
            previousLabel: labels.focusPreviousDocumentLabel,
            nextLabel: labels.focusNextDocumentLabel,
            firstTitle: focusDocuments.documents[0]?.title,
            lastTitle: focusDocuments.documents.at(-1)?.title,
            previousTitle: focusDocuments.previousDocument?.title,
            nextTitle: focusDocuments.nextDocument?.title,
            onNavigate: navigateFocusDocument,
          }}
          focusOptions={data.config.site.focusMode}
          focusAccessibilityControls={accessibilityControls}
          focusContainerPaginationTop={activeContainers.filter((container) => container.type === "md" && ["top", "both"].includes(container.options.placement ?? "bottom")).map((container) => (
            <ContainerPagination key={container.key} container={container} language={language} onSelect={containerPagination.select} />
          ))}
          focusContainerPagination={activeContainers.filter((container) => container.type === "md" && container.options.placement !== "top").map((container) => (
            <ContainerPagination key={container.key} container={container} language={language} onSelect={containerPagination.select} />
          ))}
          closeFocusMode={closeFocusModeInternal}
          onFocusModeNavigate={onFocusModeNavigateInternal}
          versionLinksLabel={controlsConfig.versionLinksLabel}
          versionLinkOptionsWithLabels={controlsConfig.versionLinkOptionsWithLabels}
          lastUpdateLabel={controlsConfig.lastUpdateLabel}
          updateDate={controlsConfig.updateDate}
          urlFullscreenParams={urlFullscreenParams}
          data={data}
          language={language}
          browse={browse}
          navigation={navigation}
          closeUrlFullscreen={closeUrlFullscreen}
          onOpenAiChat={openAiChat}
          aiChatIconConfig={enabledAiChatIconConfig}
        />
        {isAiChatEnabledGlobal && isAiChatMounted && (
          <AiChatDrawer
            isOpen={isAiChatOpen}
            onClose={() => setAiChatOpen(false)}
            icons={aiChatIconConfig}
            labels={labels}
            language={language}
            systemContext={aiContext}
            settings={aiChatSettings}
          />
        )}
        <DocsShellAudioSurface {...controlsProps} />
      </div>
      </AudioPlayerProvider>
    </MarkdownViewLabelsProvider>
    </DocsShellProvider>
  );
}
