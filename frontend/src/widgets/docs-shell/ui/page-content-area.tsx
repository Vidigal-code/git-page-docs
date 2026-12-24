"use client";

import { Fragment, useCallback } from "react";
import dynamic from "next/dynamic";
import { HighlightedMarkdown } from "@/features/source-code-highlight";
import {
  getLangMenuLabelFromMenu,
  resolveContainerActions,
  resolveContainerBackToTop,
  resolveContainerButtons,
  resolvePageHierarchy,
  type BrowseItem,
  type ContentType,
  type ContentTypeRouteConfig,
  type LanguageCode,
  type LoadedDocsData,
  type LoadedPage,
} from "@/entities/docs";
import type { FullscreenParams } from "../model/use-docs-shell-url-params";
import type { BrowseIndexSetter, BrowseNavigationProps, BrowseState, ContentLabels } from "../model/content-browse-props";
import { canAccessPdfContent, resolvePdfBrowseState } from "../model/pdf-browse";
import { evaluateRouteAccess } from "@/features/route-authorization";
import { SourceBrowserSkeleton } from "@/widgets/repository-source-browser/ui/source-browser-skeleton";
import { isBrowseAllEnabled, buildBrowseNavConfig } from "./page-content-browse-nav";
import { HtmlContainer, MdContainer, VideoContainer, AudioContainer, PdfContainer, MmdContainer, CodeContainer, DownloadsContainer, HomeContainer, LinksContainer } from "./content-type-containers";
import { ContainerPagination } from "./content-type-containers/container-pagination";
import { ContainerBackToTop } from "./content-type-containers/container-back-to-top";
import { ContainerButtons } from "./content-type-containers/container-buttons";
import type { ContainerBackToTopSlot, ContainerButtonsSlot, ContainerPaginationSlot } from "./content-type-containers/container-wrapper-props";
import { backToTopLabel } from "../model/back-to-top-label";
import { resolveFrameSource } from "../model/framed-page";
import { resolveContainerFullscreenRequest } from "../model/use-docs-shell-fullscreen.helpers";
import { useShellHost } from "../model/shell-host";
import { markdownFileName } from "../model/markdown-file-name";
import styles from "../docs-shell.module.css";

const ANONYMOUS_SESSION = { unlockedKeyIds: [], roles: [], authenticatedProviders: [] };

/** Localized file path of a markdown route (`path` is a per-language record), if any. */
function mdPathFor(config: unknown, language: LanguageCode): string | undefined {
  const path = (config as { path?: unknown } | undefined)?.path;
  if (!path || typeof path !== "object") return undefined;
  const byLanguage = path as Record<string, string | undefined>;
  return byLanguage[language] ?? byLanguage.en;
}

// The source browser (tree building + markdown preview) is only needed on
// source-viewer routes, so it is loaded lazily. Its skeleton reserves the
// browser's height while the import resolves, so the card never renders
// collapsed and then stretches. The skeleton comes from its own module rather
// than the widget barrel, to keep this import to the placeholder alone.
const SourceViewerContainer = dynamic(
  () => import("./content-type-containers/source-viewer-container").then((mod) => mod.SourceViewerContainer),
  { loading: () => <SourceBrowserSkeleton showSearchForm={false} /> },
);

/**
 * The browse-all item at `index` (clamped to the list) while browsing is on,
 * else the page's own content; nothing without a page.
 */
interface BrowseContentSelection<T> {
  enabled: boolean;
  items: BrowseItem<T>[];
  index: number;
}

function resolveBrowseContent<T>(
  page: LoadedPage | undefined,
  ownContent: T | undefined,
  selection: BrowseContentSelection<T>,
): T | undefined {
  if (!page) return undefined;
  if (selection.enabled && selection.items.length > 0) {
    return selection.items[Math.min(selection.index, selection.items.length - 1)]?.content;
  }
  return ownContent;
}

/** Inline fullscreen stays off while the content already sits in the URL fullscreen overlay. */
function resolveInlineFullscreen(options: { isUrlFullscreen: boolean; enabled: boolean | undefined }): boolean | undefined {
  return options.isUrlFullscreen ? false : options.enabled;
}

interface PageContentAreaProps {
  documentActions?: React.ReactNode;
  currentPage: LoadedPage | undefined;
  data: LoadedDocsData;
  language: LanguageCode;
  isDarkMode?: boolean;
  /** Active site layout id: picks the source viewer's matching token palette. */
  activeThemeId?: string;
  activeThemeMode?: "light" | "dark";
  /** When set, only render this content type (used for URL fullscreen mdfull/htmlfull/videofull/audiofull) */
  contentTypeFilter?: ContentType;
  /** When true, content is inside URL fullscreen overlay - hide expand button, overlay provides close */
  isUrlFullscreen?: boolean;
  labels: ContentLabels;
  browse: BrowseState;
  navigation: BrowseNavigationProps;
  /** Called when fullscreen opens (for URL sync so user can share). */
  onFullscreenOpen?: (params: FullscreenParams) => void;
  /** Called when fullscreen closes (for URL sync). */
  onFullscreenClose?: () => void;
  /** The element at the top of the page. Given where the page itself is what scrolls, so that a container may offer the way back to it. */
  pageTopId?: string;
}

type ContentAccess = (config: ContentTypeRouteConfig) => boolean;

/** Whether the reader may open a route: the answer of the shell when it has one, or else what a reader who has not signed in may open. */
function contentAccessOf(navigation: BrowseNavigationProps, data: LoadedDocsData): ContentAccess {
  return navigation.canAccessContent ?? ((config) => evaluateRouteAccess(config.authorization, data.config.auth, ANONYMOUS_SESSION).allowed);
}

/** What a page shows. Each page is drawn anew: it enters as the theme says, and nothing its reader opened in another one is open in it. */
export function PageContentArea(props: Readonly<PageContentAreaProps>) {
  return <PageContent key={props.currentPage?.id} {...props} />;
}

function PageContent(props: Readonly<PageContentAreaProps>) {
  const host = useShellHost();
  const blocks = props.currentPage?.blocks;
  if (!blocks) return <RouteContentArea {...props} />;
  const canAccess = contentAccessOf(props.navigation, props.data);
  if (!props.currentPage || !canAccess({ id: props.currentPage.id, authorization: props.currentPage.authorization })) return props.documentActions ?? null;
  // What the page that hosts the documentation adds above a page made of several containers.
  const pageControls = props.isUrlFullscreen ? null : host?.pageControls?.(props.currentPage.id);
  const visibleBlocks = blocks.filter((block) => canAccess(block.content.config));
  if (visibleBlocks.length === 0) return <>{pageControls}{props.documentActions}</>;
  const actionsBlock = visibleBlocks.findLast((block) => block.type === "md") ?? visibleBlocks.at(-1);
  return <div className={styles.contentBlocksStack}>{pageControls}{visibleBlocks.map((block) => (
    <RouteContentArea
      key={block.id}
      {...props}
      documentActions={block === actionsBlock ? props.documentActions : undefined}
      navigation={{ ...props.navigation, canAccessPdf: canAccess }}
      instanceId={`page-${props.currentPage?.id}-${block.id}`}
      hostBlock={props.currentPage ? { pageId: props.currentPage.id, name: block.id } : undefined}
      currentPage={{ id: block.content.routeId, [block.type]: block.content }}
    />
  ))}</div>;
}

/** The content of a route, when the reader may open it. */
function accessibleContent<T extends { config: ContentTypeRouteConfig }>(content: T | undefined, canAccess: ContentAccess): T | undefined {
  return content && canAccess(content.config) ? content : undefined;
}

type MissingPageContentProps = Pick<PageContentAreaProps, "data" | "language" | "isDarkMode" | "activeThemeId" | "activeThemeMode" | "documentActions">;

/** What is shown when the address names no page: the first document of the site, or a line saying there is none. */
function MissingPageContent({ data, language, isDarkMode = false, activeThemeId, activeThemeMode, documentActions }: Readonly<MissingPageContentProps>) {
  const fallbackHtml = data.docs?.[0]?.markdownByLanguage[language] ?? "<p>Document not found.</p>";
  const fallbackMode = isDarkMode ? "dark" : "light";
  return (
    <article className={styles.card}>
      <HighlightedMarkdown className={styles.markdown} html={fallbackHtml} theme={{ id: activeThemeId, mode: activeThemeMode ?? fallbackMode }} />
      {documentActions}
    </article>
  );
}

/** What a container is drawn with when it is one of several a page shows. */
interface BlockPlacement {
  instanceId?: string;
  /** Where it is in that page, as the page that hosts the documentation is told. */
  hostBlock?: { pageId: number; name: string };
}

function RouteContentArea({
  documentActions,
  instanceId,
  hostBlock,
  currentPage,
  data,
  language,
  isDarkMode = false,
  activeThemeId,
  activeThemeMode,
  labels,
  browse,
  navigation,
  contentTypeFilter,
  isUrlFullscreen = false,
  onFullscreenOpen,
  onFullscreenClose,
  pageTopId,
}: Readonly<PageContentAreaProps & BlockPlacement>) {
  const host = useShellHost();
  const types = resolvePageHierarchy(currentPage, data.config, contentTypeFilter);

  const mdBrowseAll = !instanceId && isBrowseAllEnabled(currentPage?.md?.config);
  const htmlBrowseAll = !instanceId && isBrowseAllEnabled(currentPage?.html?.config);
  const videoBrowseAll = !instanceId && isBrowseAllEnabled(currentPage?.video?.config);
  const audioBrowseAll = !instanceId && isBrowseAllEnabled(currentPage?.audio?.config);
  const pdfBrowseAll = !instanceId && isBrowseAllEnabled(currentPage?.pdf?.config);

  const currentMd = resolveBrowseContent(currentPage, currentPage?.md, { enabled: mdBrowseAll, items: browse.mdItems, index: browse.mdBrowseIndex });
  // The source viewer has no browse-all list here (no items/index props are
  // threaded through and its container renders no browse nav), so the current
  // page content is the only candidate regardless of its browseAll flag.
  const currentSourceViewer = currentPage?.sourceViewer;
  const currentHtml = resolveBrowseContent(
    currentPage,
    currentPage?.html,
    { enabled: htmlBrowseAll, items: browse.htmlItems, index: browse.htmlBrowseIndex },
  );
  const currentVideo = resolveBrowseContent(
    currentPage,
    currentPage?.video,
    { enabled: videoBrowseAll, items: browse.videoItems, index: browse.videoBrowseIndex },
  );
  const currentAudio = resolveBrowseContent(
    currentPage,
    currentPage?.audio,
    { enabled: audioBrowseAll, items: browse.audioItems, index: browse.audioBrowseIndex },
  );
  const pdfAccess = { authConfig: data.config.auth, canAccessPdf: navigation.canAccessPdf };
  const pdfBrowse = pdfBrowseAll ? resolvePdfBrowseState(browse, pdfAccess)
    : { items: [], index: 0, setIndex: browse.setPdfBrowseIndex };
  const currentPdf = canAccessPdfContent(currentPage?.pdf, pdfAccess)
    ? resolveBrowseContent(currentPage, currentPage.pdf, { enabled: pdfBrowseAll, items: pdfBrowse.items, index: pdfBrowse.index })
    : undefined;

  const canAccessFile = contentAccessOf(navigation, data);
  const currentMmd = accessibleContent(currentPage?.mmd, canAccessFile);
  const currentCode = accessibleContent(currentPage?.code, canAccessFile);
  const currentDownloads = accessibleContent(currentPage?.downloads, canAccessFile);
  const currentHome = accessibleContent(currentPage?.home, canAccessFile);
  const currentLinks = accessibleContent(currentPage?.links, canAccessFile);

  const openFullscreen = useCallback((request: FullscreenParams) => {
    const key = instanceId ?? `page-${currentPage?.id}-${request.type}`;
    const container = navigation.pagination?.containers.find(item => item.key === key && item.type === request.type);
    onFullscreenOpen?.(resolveContainerFullscreenRequest(request, container));
  }, [currentPage?.id, instanceId, navigation.pagination, onFullscreenOpen]);

  const mdFullscreenOpen = useCallback(() => {
    if (!currentMd || isUrlFullscreen) return;
    const pathRec = (currentMd.config as { path?: Record<string, string> })?.path;
    const file = pathRec?.[language];
    if (file) openFullscreen({ type: "md", lang: language, file });
  }, [currentMd, language, isUrlFullscreen, openFullscreen]);

  const htmlFullscreenOpen = useCallback(() => {
    if (!currentHtml || isUrlFullscreen) return;
    const cfg = currentHtml.config as { path?: Record<string, string>; url?: Record<string, string> };
    const file = cfg?.path?.[language] ?? cfg?.url?.[language];
    if (file) openFullscreen({ type: "html", lang: language, file });
  }, [currentHtml, language, isUrlFullscreen, openFullscreen]);

  const videoFullscreenOpen = useCallback(() => {
    if (!currentVideo || isUrlFullscreen) return;
    const cfg = currentVideo.config as ContentTypeRouteConfig;
    const slug = cfg?.videoSlug?.[language];
    openFullscreen({ type: "video", lang: language, id: currentVideo.routeId, slug });
  }, [currentVideo, language, isUrlFullscreen, openFullscreen]);

  const audioFullscreenOpen = useCallback(() => {
    if (!currentAudio || isUrlFullscreen) return;
    const cfg = currentAudio.config as ContentTypeRouteConfig;
    const slug = cfg?.audioSlug?.[language];
    openFullscreen({ type: "audio", lang: language, id: currentAudio.routeId, slug });
  }, [currentAudio, language, isUrlFullscreen, openFullscreen]);

  if (!currentPage) {
    return <MissingPageContent data={data} language={language} isDarkMode={isDarkMode} activeThemeId={activeThemeId} activeThemeMode={activeThemeMode} documentActions={documentActions} />;
  }

  if (types.length === 0) return documentActions ?? null;

  const langmenu = data.config.site.langmenu;
  // Every content type pages through its browse-all list with the same prev/next labels.
  const browseNavFor = (
    selection: { browseAllEnabled: boolean; itemsCount: number; currentIndex: number; setIndex: BrowseIndexSetter },
    label: { menuKey: string; fallback: string },
  ) =>
    buildBrowseNavConfig({
      ...selection,
      prevLabel: labels.browsePrevLabel,
      nextLabel: labels.browseNextLabel,
      contentTypeLabel: getLangMenuLabelFromMenu(langmenu, language, label.menuKey, label.fallback),
    });
  const mdBrowseNav = browseNavFor(
    { browseAllEnabled: mdBrowseAll, itemsCount: browse.mdItems.length, currentIndex: browse.mdBrowseIndex, setIndex: browse.setMdBrowseIndex },
    { menuKey: "titleHeaderMenuMd", fallback: "Markdown" },
  );
  const htmlBrowseNav = browseNavFor(
    { browseAllEnabled: htmlBrowseAll, itemsCount: browse.htmlItems.length, currentIndex: browse.htmlBrowseIndex, setIndex: browse.setHtmlBrowseIndex },
    { menuKey: "titleHeaderMenuHtml", fallback: "Pages" },
  );
  const videoBrowseNav = browseNavFor(
    { browseAllEnabled: videoBrowseAll, itemsCount: browse.videoItems.length, currentIndex: browse.videoBrowseIndex, setIndex: browse.setVideoBrowseIndex },
    { menuKey: "titleHeaderMenuVideo", fallback: "Video" },
  );
  const audioBrowseNav = browseNavFor(
    { browseAllEnabled: audioBrowseAll, itemsCount: browse.audioItems.length, currentIndex: browse.audioBrowseIndex, setIndex: browse.setAudioBrowseIndex },
    { menuKey: "titleHeaderMenuAudio", fallback: "Audio" },
  );
  const pdfBrowseNav = browseNavFor(
    { browseAllEnabled: pdfBrowseAll, itemsCount: pdfBrowse.items.length, currentIndex: pdfBrowse.index, setIndex: pdfBrowse.setIndex },
    { menuKey: "titleHeaderMenuPdf", fallback: "PDF" },
  );

  // Labels every content block shares: the inline fullscreen controls.
  const fullscreenLabels = {
    fullscreenExpandLabel: labels.fullscreenExpandLabel,
    fullscreenCloseLabel: labels.menuCloseLabel,
  };

  const containerFor = (type: ContentType) => {
    const key = instanceId ?? `page-${currentPage.id}-${type}`;
    return navigation.pagination?.containers.find((item) => item.key === key && item.type === type);
  };
  // What each type shows, whose route says whether its container offers the way back to the top of the page.
  const contentByType: Record<ContentType, { config: ContentTypeRouteConfig } | undefined> = {
    md: currentMd, "source-viewer": currentSourceViewer, html: currentHtml, video: currentVideo, audio: currentAudio, pdf: currentPdf,
    mmd: currentMmd, code: currentCode, downloads: currentDownloads, home: currentHome, links: currentLinks,
  };
  const backToTopFor = (type: ContentType, container: ReturnType<typeof containerFor>): ContainerBackToTopSlot | undefined => {
    if (!pageTopId) return undefined;
    const settings = resolveContainerBackToTop({ site: data.config.site.containerBackToTop, route: contentByType[type]?.config.backToTop, pagination: container?.options });
    if (!settings) return undefined;
    return { alignment: settings.alignment, content: <ContainerBackToTop settings={settings} label={backToTopLabel(langmenu, language)} pageTopId={pageTopId} /> };
  };

  /** The buttons its author put on a container, which opens pages of the documentation where one of them can be opened. */
  const buttonsFor = (config: ContentTypeRouteConfig | undefined): ContainerButtonsSlot | undefined => {
    const settings = resolveContainerButtons(data.config.site.containerButtons, config?.buttons, language);
    if (!settings) return undefined;
    return {
      placement: settings.placement,
      content: <ContainerButtons settings={settings} language={language} source={resolveFrameSource(data.activeRepository)} openRoute={navigation.openRoute} />,
    };
  };

  const framePropsFor = (type: ContentType, container = containerFor(type)) => {
    const config = contentByType[type]?.config;
    const pagination = navigation.pagination;
    const controls: ContainerPaginationSlot | undefined = container && pagination ? {
      placement: container.options.placement,
      position: container.index,
      content: <ContainerPagination container={container} language={language} onSelect={pagination.select} />,
    } : undefined;
    return {
      ...fullscreenLabels,
      standaloneLink: isUrlFullscreen ? undefined : navigation.standaloneLink?.(type),
      backToTop: backToTopFor(type, container),
      pagination: controls,
      actions: resolveContainerActions(data.config.site.containerActions, config?.actions),
      buttons: isUrlFullscreen ? undefined : buttonsFor(config),
    };
  };

  const sourceViewerFrame = framePropsFor("source-viewer");
  const markdownContainer = currentMd && containerFor("md");
  // The containers are drawn by family, each in a function of its own. The pages that are read:
  const pageBlocks = () => ({
    md: currentMd ? (
      <MdContainer
        key="md"
        documentActions={markdownContainer?.options.replaceDocumentNavigation === true ? undefined : documentActions}
        instanceId={instanceId}
        html={currentMd.markdownByLanguage[language] ?? ""}
        markdownMarkerDefaults={data.config.site.markdownMarkers}
        config={currentMd.config}
        language={language}
        isDarkMode={isDarkMode}
        activeThemeId={activeThemeId}
        activeThemeMode={activeThemeMode}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentMd.fullscreenEnabled })}
        {...framePropsFor("md", markdownContainer)}
        useDefaultScrollBehavior={isUrlFullscreen}
        contentOnly={isUrlFullscreen}
        browseNav={mdBrowseNav}
        routeGuideEnabled={navigation.routeGuideEnabled}
        breadcrumbTrail={navigation.breadcrumbTrail}
        onBreadcrumbClick={navigation.onMenuClick}
        homePathClick={navigation.homePathClick}
        homeAncestorKeys={navigation.homeAncestorKeys}
        routeGuideIconConfig={navigation.routeGuideIconConfig}
        tocPositionDefault={data.config.site?.routeGuideBrandPositionDefault ?? "center"}
        tocAlignmentDefault={data.config.site?.routeGuideBrandAlignmentDefault}
        tocAlignmentStyle={navigation.routeGuideStyleAlignment}
        tocContainerTopDefault={data.config.site?.routeGuideBrandContainerTopDefault ?? false}
        onFullscreenOpen={mdFullscreenOpen}
        onFullscreenClose={onFullscreenClose}
        markdownSource={currentMd.sourceByLanguage?.[language]}
        markdownFileName={markdownFileName(mdPathFor(currentMd.config, language))}
        sourceActionLabels={{
          copy: labels.mdCopyLabel,
          copied: labels.mdCopiedLabel,
          copyError: labels.mdCopyErrorLabel,
          download: labels.mdDownloadLabel,
        }}
      />
    ) : null,
    "source-viewer": currentSourceViewer ? (
      <SourceViewerContainer
        key="source-viewer"
        standaloneLink={sourceViewerFrame.standaloneLink}
        backToTop={sourceViewerFrame.backToTop}
        buttons={sourceViewerFrame.buttons}
        actions={sourceViewerFrame.actions}
        config={currentSourceViewer.config}
        sourceViewerPath={currentSourceViewer.sourceViewerPath}
        site={data.config.site}
        language={language}
        isDarkMode={isDarkMode}
        activeThemeId={activeThemeId}
        activeThemeMode={activeThemeMode}
      />
    ) : null,
    html: currentHtml ? (
      <HtmlContainer
        key="html"
        source={resolveFrameSource(data.activeRepository)}
        html={currentHtml.htmlByLanguage[language] ?? ""}
        url={currentHtml.config.url?.[language] ?? currentHtml.config.url?.en}
        config={currentHtml.config}
        language={language}
        isDarkMode={isDarkMode}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentHtml.fullscreenEnabled })}
        {...framePropsFor("html")}
        browseNav={htmlBrowseNav}
        onFullscreenOpen={htmlFullscreenOpen}
        onFullscreenClose={onFullscreenClose}
        hideHeader={isUrlFullscreen}
      />
    ) : null,
  });
  // What is played or leafed through.
  const mediaBlocks = () => ({
    video: currentVideo ? (
      <VideoContainer
        key="video"
        videoType={currentVideo.videoTypeByLanguage[language] ?? "youtube"}
        pathVideo={currentVideo.pathVideoByLanguage[language] ?? ""}
        language={language}
        config={currentVideo.config}
        isDarkMode={isDarkMode}
        mediaExclusivePlayback={data.config.site.mediaExclusivePlayback}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentVideo.fullscreenEnabled })}
        {...framePropsFor("video")}
        browseNav={videoBrowseNav}
        onFullscreenOpen={videoFullscreenOpen}
        onFullscreenClose={onFullscreenClose}
        hideTitleDescription={isUrlFullscreen}
      />
    ) : null,
    audio: currentAudio ? (
      <AudioContainer
        key="audio"
        audioType={currentAudio.audioTypeByLanguage[language] ?? "youtube"}
        pathAudio={currentAudio.pathAudioByLanguage[language] ?? ""}
        language={language}
        config={currentAudio.config}
        isDarkMode={isDarkMode}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentAudio.fullscreenEnabled })}
        {...framePropsFor("audio")}
        browseNav={audioBrowseNav}
        controlsConfig={navigation.audioRouteControlsConfig}
        onFullscreenOpen={audioFullscreenOpen}
        onFullscreenClose={onFullscreenClose}
      />
    ) : null,
    pdf: currentPdf ? (
      <PdfContainer
        key="pdf"
        pathPdf={currentPdf.pathPdfByLanguage[language] ?? ""}
        language={language}
        config={currentPdf.config}
        isDarkMode={isDarkMode}
        sitePdf={data.config.site.pdf}
        siteIconSettings={data.config.site}
        langmenu={langmenu}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentPdf.fullscreenEnabled })}
        {...framePropsFor("pdf")}
        browseNav={pdfBrowseNav}
      />
    ) : null,
  });
  // What a file of a format of its own shows: a diagram, code, files to download, a cover and links.
  const fileBlocks = () => ({
    mmd: currentMmd ? (
      <MmdContainer
        key="mmd"
        document={currentMmd.documentByLanguage[language] ?? currentMmd.documentByLanguage.en}
        language={language}
        config={currentMmd.config}
        isDarkMode={isDarkMode}
        activeThemeId={activeThemeId}
        langmenu={langmenu}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentMmd.fullscreenEnabled })}
        {...framePropsFor("mmd")}
      />
    ) : null,
    code: currentCode ? (
      <CodeContainer
        key="code"
        document={currentCode.documentByLanguage[language] ?? currentCode.documentByLanguage.en}
        language={language}
        config={currentCode.config}
        isDarkMode={isDarkMode}
        activeThemeId={activeThemeId}
        langmenu={langmenu}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentCode.fullscreenEnabled })}
        {...framePropsFor("code")}
      />
    ) : null,
    downloads: currentDownloads ? (
      <DownloadsContainer
        key="downloads"
        document={currentDownloads.documentByLanguage[language] ?? currentDownloads.documentByLanguage.en}
        language={language}
        config={currentDownloads.config}
        isDarkMode={isDarkMode}
        langmenu={langmenu}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentDownloads.fullscreenEnabled })}
        {...framePropsFor("downloads")}
      />
    ) : null,
    home: currentHome ? (
      <HomeContainer
        key="home"
        document={currentHome.documentByLanguage[language] ?? currentHome.documentByLanguage.en}
        language={language}
        config={currentHome.config}
        isDarkMode={isDarkMode}
        langmenu={langmenu}
        onOpenRoute={navigation.openRoute}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentHome.fullscreenEnabled })}
        {...framePropsFor("home")}
      />
    ) : null,
    links: currentLinks ? (
      <LinksContainer
        key="links"
        document={currentLinks.documentByLanguage[language] ?? currentLinks.documentByLanguage.en}
        language={language}
        config={currentLinks.config}
        isDarkMode={isDarkMode}
        langmenu={langmenu}
        fullscreenEnabled={resolveInlineFullscreen({ isUrlFullscreen, enabled: currentLinks.fullscreenEnabled })}
        {...framePropsFor("links")}
      />
    ) : null,
  });
  const blocks: Record<ContentType, React.ReactNode> = { ...pageBlocks(), ...mediaBlocks(), ...fileBlocks() };

  // What the page that hosts the documentation adds above each container it shows.
  const hostControlsFor = (type: ContentType): React.ReactNode => {
    const content = contentByType[type];
    if (!content || isUrlFullscreen || !host?.containerControls) return null;
    return host.containerControls({ type, routeId: content.config.id, pageId: hostBlock?.pageId ?? currentPage.id, blockName: hostBlock?.name });
  };

  return <>
    <div className={styles.contentBlocksStack}>{types.map((type) => (
      <Fragment key={type}>{hostControlsFor(type)}{blocks[type]}</Fragment>
    ))}</div>
    {(!currentMd || !types.includes("md")) && documentActions}
  </>;
}
