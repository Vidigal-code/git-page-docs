import type { LanguageEntries } from "@gitpagedocs/tools/i18n";
import type { JsonContextInclude, JsonContextSettings } from "@gitpagedocs/tools/json-context/viewer";
import type { IconConfigFields } from "@/shared/lib/icons/icon-config-fields";
import type { SiteBackgroundEffectsConfig } from "./theme-background";
import type { MarkdownMarkersOptions } from "./markdown-markers";
import type { ContainerActionsOptions } from "./container-actions";
import type { ContainerBackToTopOptions } from "./container-back-to-top";
import type { ContainerButtonsDefaults } from "./container-buttons";
import type { ContainerControlDisplay, ContainerPaginationOptions } from "./container-pagination";
import type { HeaderControlsOptions } from "./header-controls";
import type { RouteGuideAlignment, RouteGuidePosition } from "./route-guide";
import type { ContainerModeOptions } from "./container-mode";

/**
 * Any language code a site may ship ("pt", "en" and "es" are the bundled ones).
 * Deliberately open: `Record<LanguageCode, string>` must accept any language so
 * sites can add one without touching the frontend types. The template-literal
 * form keeps the domain name distinct from a bare `string` alias.
 */
export type LanguageCode = `${string}`;

export type ThemeMode = "light" | "dark";

export interface PdfOptions {
  enabled?: boolean;
  previewEnabled?: boolean;
  downloadEnabled?: boolean;
  openInNewTabEnabled?: boolean;
}

export interface FocusModeOptions {
  /** Master switch of the focus mode control. */
  enabled?: boolean;
  copyEnabled?: boolean;
  downloadEnabled?: boolean;
  sectionNavigationEnabled?: boolean;
  documentNavigationEnabled?: boolean;
}

export interface BackToTopOptions {
  enabled?: boolean;
  minPageHeightViewports?: number;
}

/** The buttons that go to the document before and to the one after, at the end of what is read. */
export interface DocumentNavigationOptions {
  /** Whether they are shown. On by default. */
  enabled?: boolean;
  mode?: "linear" | "pagination" | "markdown";
  position?: "left" | "center" | "right";
  /** What each shows: its icon, or its text. Its icon by default. */
  display?: ContainerControlDisplay;
}

export interface NarrationSettings {
  enabled?: boolean;
  defaultRate?: number;
  defaultVolume?: number;
}

export interface AccessibilitySettings {
  enabled?: boolean;
  narration?: NarrationSettings;
}

export interface SiteConfig extends IconConfigFields<StandardIconName> {
  name: string;
  defaultLanguage: LanguageCode;
  /**
   * The languages of the site, in menu order: a flag, or `{ enabled, path }`
   * with the file that holds the UI strings of the language. A disabled
   * language is hidden from the selector and its file is not read.
   */
  languages?: LanguageEntries;
  /** The languages whose gitpagedocs/langs/<lang>.json loaded; legacy configs may list it inline. */
  supportedLanguages?: LanguageCode[];
  hideThemeSelector: boolean;
  /** The controls the header leaves out, each by its name: one that is left out keeps what it does. */
  headerControls?: HeaderControlsOptions;
  defaultTheme: string;
  defaultThemeMode?: ThemeMode;
  /** The style the containers are drawn in: the ones the site allows, the one it starts with and the look of the Modern one. */
  containerMode?: ContainerModeOptions;
  /** The file that carries the whole documentation of a language, shown when an address asks for it with `?jsoncontext=<file name>`. */
  jsonContext?: Partial<Omit<JsonContextSettings, "include">> & { include?: Partial<JsonContextInclude> };
  backgroundEffects?: SiteBackgroundEffectsConfig;
  projectLink?: string;
  docsVersion?: string;
  activeNavigation?: boolean;
  focusMode?: FocusModeOptions;
  backToTop?: BackToTopOptions;
  documentNavigation?: DocumentNavigationOptions;
  markdownMarkers?: MarkdownMarkersOptions;
  containerPagination?: ContainerPaginationOptions;
  /** The back-to-top button of every container; the `backToTop` of a route sets the one of its own. */
  containerBackToTop?: ContainerBackToTopOptions;
  /** The bar above the content of every container; the `actions` of a route set the one of its own. */
  containerActions?: ContainerActionsOptions;
  /** Where the buttons their authors put on the containers stand; the `buttons` of a route are the ones of its own. */
  containerButtons?: ContainerButtonsDefaults;
  pdf?: PdfOptions;
  nestedMenusEnabled?: boolean;
  accessibility?: AccessibilitySettings;
  footerEnabled?: boolean;
  footerLinkName?: string;
  footerLinkUrl?: string;
  footerDateMode?: "browser" | "year" | "custom";
  footerDateCustom?: string;
  iconPath?: string;
  headerName?: string;
  /** Header brand icon: single-image and per-mode aliases beside the standard IconImageMenuHeader* fields */
  IconImageMenuHeader?: string;
  IconImageMenuHeaderLight?: string;
  IconImageMenuHeaderDark?: string;
  /** Version links icon: extra per-mode aliases beside the standard IconVersionLinks* fields */
  IconVersionLinksLight?: string;
  IconVersionLinksHeaderDark?: string;
  /** Info header menu icon: extra per-mode aliases beside the standard IconInfoHeaderMenu* fields */
  IconInfoHeaderMenuLight?: string;
  IconInfoHeaderMenuHeaderDark?: string;
  /** Preview project link icon: extra per-mode aliases beside the standard IconPreviewProjectLink* fields */
  IconPreviewProjectLinkLight?: string;
  IconPreviewProjectLinkHeaderDark?: string;
  /** If true, show breadcrumb (icon > ancestor > current) above MD container */
  routeGuide?: boolean;
  /** Route guide breadcrumb icon: declared inline because its dimensions are numbers, unlike IconConfigFields */
  IconRouteGuideLightImg?: string;
  IconRouteGuideDarkImg?: string;
  IconRouteGuideReactIcones?: boolean;
  IconRouteGuideReactIconesTag?: string;
  IconRouteGuideReactIconesTagColorDark?: string;
  IconRouteGuideReactIconesTagColorLight?: string;
  IconRouteGuideReactIconesTagSize?: string;
  IconRouteGuideImgWidth?: number;
  IconRouteGuideImgHeight?: number;
  /** Default TOC position when routeGuideBrand is true. "center" | "left" | "right" */
  routeGuideBrandPositionDefault?: RouteGuidePosition;
  /**
   * Where the entries of the guide of every document stand inside it, on every
   * screen. Left out, they stay in the middle of a centred guide and of any
   * guide on a narrow screen, and at the left otherwise.
   */
  routeGuideBrandAlignmentDefault?: RouteGuideAlignment;
  /** Default for routeGuideBrandContainerTop when not set per route. If false, TOC beside content on desktop. */
  routeGuideBrandContainerTopDefault?: boolean;
  /** Background music player: enable play/pause button in header */
  audioPlayerEnabled?: boolean;
  /** Background music: autoplay on page load (browser may block) */
  audioAutoPlayOnLoad?: boolean;
  /** Background music: loop current track */
  audioLoopEnabled?: boolean;
  /** Background music: allow user to choose track from playlist (when 2+ tracks) */
  audioAllowUserChoice?: boolean;
  /** Background music: when true, advance to next track when current ends (native tracks only) */
  audioSequentialPlayback?: boolean;
  /** Background music: site-level tracks (used when no per-page audio) */
  audioTracks?: { url: string; type: string; title?: string | Record<string, string> }[];
  /** Header play/pause buttons: react icon only (no image or dimension fields) */
  IconAudioPlayReactIcones?: boolean;
  IconAudioPlayReactIconesTag?: string;
  IconAudioPlayReactIconesTagColorDark?: string;
  IconAudioPlayReactIconesTagColorLight?: string;
  IconAudioPlayReactIconesTagSize?: string;
  IconAudioPauseReactIcones?: boolean;
  IconAudioPauseReactIconesTag?: string;
  IconAudioPauseReactIconesTagColorDark?: string;
  IconAudioPauseReactIconesTagColorLight?: string;
  IconAudioPauseReactIconesTagSize?: string;

  /**
   * One sound at a time: playing a route video pauses the radio and audio tracks,
   * and playing either of those pauses the video. Default true; a route video with
   * `video.muted: true` is always left out.
   */
  mediaExclusivePlayback?: boolean;

  /** AI Chat toggle: enable/disable entirely */
  aiChatEnabled?: boolean;
  /** Seconds of inactivity before the AI chat locks; 0 disables. Default 10. */
  aiChatAutoLockSeconds?: number;
  /** Locking erases the conversation, the key and the password, which are then never written to the browser storage. Default true. */
  aiChatEraseOnLock?: boolean;
  /**
   * Server of the site that answers the chat, so that no provider key reaches the browser.
   * The reader is recognized by the session cookie of the server, which scripts cannot read,
   * unless `tokenEndpoint` or `tokenStorageKey` says where to find a JWT.
   */
  aiChatServer?: {
    /** Base address of a chat-completions service: the chat posts to `<url>/chat/completions`. */
    url: string;
    /** Model name sent to the server. Default `default`. */
    model?: string;
    /** Storage key where the login of the site keeps the JWT. Any script of the page can read it. */
    tokenStorageKey?: string;
    /** Address that answers `{ "token": "<JWT>" }` for the session cookie; the token is never stored. */
    tokenEndpoint?: string;
    /** Page where the reader signs in. */
    loginUrl?: string;
  };

  /** Documentation-wide password gate. When enabled with a publicKey, the
   * frontend blocks all docs until the visitor enters the password or private key. */
  docsAccess?: {
    enabled?: boolean;
    publicKey?: string;
  };

  /** If true, hide the "File: ID" line in the audio popover Now playing block */
  audioPopoverHideSource?: boolean;
  /** Custom source label for all tracks (Record<pt|en|es, string>). Empty = use track ID or track.sourceLabel */
  audioPopoverSourceCustomLabel?: Record<string, string>;
  /** If true, show elapsed time / duration (minutes:seconds) for native tracks */
  audioPopoverShowMinutes?: boolean;
  /** Configured TOC scroll cap, e.g. "min(65vh, 400px)". Since 0.0.25, side guides on screens wider than 1024 CSS pixels use available viewport height instead. */
  tocScrollMaxHeightDesktop?: string;
  /** TOC scroll max-height mobile, e.g. "220px" */
  tocScrollMaxHeightMobile?: string;
  layoutsConfigPathOfficial?: boolean;
  layoutsConfigPathOfficialUrl?: string;
  layoutsConfigPathTemplatesOfficial?: string;
  layoutsConfigPath?: string;
  layoutsConfigPathTemplates?: string;
  repositorySearchHome?: boolean;
  rendering: string;
  /** UI strings per language; assembled from the gitpagedocs/langs/<lang>.json files `languages` enables, or read inline from legacy configs. */
  langmenu: Record<LanguageCode, Record<LanguageCode, string>>;
}

export type { IconConfigFields };

/**
 * Icon slots `SiteConfig` configures through the standard nine `Icon<Name>*`
 * fields of `IconConfigFields` (light/dark image, react-icon toggle, tag,
 * per-mode colors, size and image dimensions). Each name here stands for one
 * such group; slots with a different shape stay declared inline above.
 */
export type StandardIconName =
  | "QuickNavigation"
  | "LanguageSelector"
  | "ThemeSelector"
  | "ContainerModeSelector"
  | "FocusMode"
  | "PdfDownload"
  | "PdfOpenInNewTab"
  | "DocumentPrevious"
  | "VersionSelector"
  | "DocumentNext"
  | "BackgroundAnimationPause"
  | "BackgroundAnimationResume"
  /** Header brand icon */
  | "ImageMenuHeader"
  /** Project link icon */
  | "ProjectLink"
  /** Version links icon */
  | "VersionLinks"
  /** Info header menu icon */
  | "InfoHeaderMenu"
  /** Preview project link icon */
  | "PreviewProjectLink"
  /** Nav menu toggle: open button icon */
  | "NavMenuOpen"
  /** Nav menu toggle: close button icon */
  | "NavMenuClose"
  /** Nav menu mobile drawer: open button / hamburger (override; falls back to IconNavMenuOpen) */
  | "NavMenuMobileOpen"
  /** Nav menu mobile drawer: close button (override; falls back to IconNavMenuClose) */
  | "NavMenuMobileClose"
  /** Sidebar toggle: collapse icon */
  | "SidebarCollapse"
  /** Sidebar toggle: expand icon */
  | "SidebarExpand"
  /** Documentation lock button (clears the access cache to re-block the docs) */
  | "DocsLock"
  /** Block menu on nav toggle: active (blocking) state icon */
  | "NavMenuBlockActive"
  /** Block menu on nav toggle: inactive state icon */
  | "NavMenuBlockInactive"
  /** Audio player popover (choose track): close button icon */
  | "AudioPlayerPopoverClose"
  /** Audio player popover: play button icon */
  | "AudioPlayerPopoverPlay"
  /** Audio player popover: pause button icon */
  | "AudioPlayerPopoverPause"
  /** Audio player popover: restart button icon */
  | "AudioPlayerPopoverRestart"
  /** Audio player popover: loop on icon */
  | "AudioPlayerPopoverLoopOn"
  /** Audio player popover: loop off icon */
  | "AudioPlayerPopoverLoopOff"
  /** AI Chat toggle: open icon */
  | "AiChatOpen"
  /** AI Chat toggle: close icon */
  | "AiChatClose"
  /** AI Chat: settings icon */
  | "AiChatSettings"
  /** AI Chat: send button icon */
  | "AiChatSend"
  /** AI Chat: cancel generation icon */
  | "AiChatCancel"
  /** AI Chat: trash/clear icon */
  | "AiChatTrash"
  /** AI Chat: clear chat icon */
  | "AiChatClearChat"
  /** AI Chat: clear data icon */
  | "AiChatClearData"
  /** AI Chat: expand to popup mode icon */
  | "AiChatExpand"
  /** AI Chat: collapse to drawer mode icon */
  | "AiChatCollapse";

export interface UiTranslationEntry {
  [language: string]: string;
}

/** A type alias (not an interface) so it stays assignable to the tools' inline-translations shape. */
export type UiTranslationsConfig = {
  notFound?: {
    title?: UiTranslationEntry;
    description?: UiTranslationEntry;
    returnHome?: UiTranslationEntry;
  };
  navigation?: {
    previous?: UiTranslationEntry;
    next?: UiTranslationEntry;
    menuOpen?: UiTranslationEntry;
    menuClose?: UiTranslationEntry;
    browsePrev?: UiTranslationEntry;
    browseNext?: UiTranslationEntry;
  };
  footer?: {
    footerLabel?: UiTranslationEntry;
  };
};
