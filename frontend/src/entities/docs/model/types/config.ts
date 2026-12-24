import type { LanguageCode, SiteConfig, UiTranslationsConfig } from "./site";
import type { VersionControlConfig } from "./version";
import type { MarkdownMarkersConfig } from "./markdown-markers";
import type { ContainerPaginationConfig } from "./container-pagination";
import type { ContainerActionsOptions } from "./container-actions";
import type { ContainerBackToTopOptions } from "./container-back-to-top";
import type { ContainerButtonsOptions } from "./container-buttons";
import type { RouteGuideAlignment, RouteGuidePosition } from "./route-guide";

export type ContentType = "md" | "source-viewer" | "html" | "video" | "audio" | "pdf" | "mmd" | "code" | "downloads" | "home" | "links";
export const CONTENT_TYPES: ContentType[] = ["md", "source-viewer", "html", "video", "audio", "pdf", "mmd", "code", "downloads", "home", "links"];

export const PAGE_BLOCK_TYPES = ["md", "html", "video", "audio", "pdf", "mmd", "code", "downloads", "home", "links"] as const;
export type PageBlockType = (typeof PAGE_BLOCK_TYPES)[number];

export interface PageContentBlockConfig {
  id: string;
  type: PageBlockType;
  routeId: number;
  backToTop?: ContainerBackToTopOptions;
}

export interface PageCompositionConfig {
  id: number;
  authorization?: RouteAuthorizationConfig;
  blocks: PageContentBlockConfig[];
}

export interface ContentMetadataPlacement {
  placement?: "outside" | "inside";
  position?: "before" | "after";
}

export interface ContentMetadataLayout {
  title?: ContentMetadataPlacement;
  description?: ContentMetadataPlacement;
}

export type ExternalAuthProviderType = "authjs" | "clerk" | "firebase" | "jwt";

export interface ExternalAuthProviderConfig {
  type: ExternalAuthProviderType;
  enabled?: boolean;
  sessionEndpoint?: string;
  tokenStorageKey?: string;
  rolesClaimPath?: string;
  authHeaderPrefix?: string;
}

export interface AuthConfig {
  /** Maps access key ids to expected secrets. */
  accessKeys?: Record<string, string>;
  /** Optional localStorage key to persist custom runtime roles. */
  rolesStorageKey?: string;
  providers?: ExternalAuthProviderConfig[];
}

export interface RouteAuthorizationConfig {
  enabled?: boolean;
  /** Key id looked up in auth.accessKeys */
  accessKeyId?: string;
  /** All roles listed here must exist in the current session. */
  requiredRoles?: string[];
  /** When true, at least one configured external provider must authenticate the user. */
  requireExternalAuth?: boolean;
  /** Optional provider allow-list for this route. */
  allowedProviders?: ExternalAuthProviderType[];
}

/** Where the code container sends a program to be run. */
export interface CodeRunnerConfig {
  /** Address of a service that runs programs: it receives the language, the program and its input, and answers with what was printed. */
  url?: string;
  /** Longest time one run may take, in milliseconds. */
  timeoutMs?: number;
}

export interface HierarchyConfig {
  md: number;
  sourceViewer?: number;
  html: number;
  video: number;
  audio?: number;
  pdf?: number;
  mmd?: number;
  code?: number;
  downloads?: number;
  home?: number;
  links?: number;
}

export interface PdfRouteConfig {
  pathPdf: Record<LanguageCode, string>;
  previewEnabled?: boolean;
  downloadEnabled?: boolean;
  openInNewTabEnabled?: boolean;
}

export interface VideoRouteConfig {
  videoType: Record<LanguageCode, string>;
  pathVideo: Record<LanguageCode, string>;
  /**
   * Plays only the picture (YouTube, Vimeo and native videos start without sound).
   * A muted video stays out of `site.mediaExclusivePlayback`, so it can run while
   * the radio or an audio track explains it. Default false.
   */
  muted?: boolean;
  /**
   * Optional WebVTT captions per language. When absent the player still renders a
   * captions <track> pointing at the empty `captions/empty.vtt` shipped with the site.
   */
  captions?: Record<LanguageCode, string>;
}

export interface AudioRouteConfig {
  audioType: Record<LanguageCode, string>;
  pathAudio: Record<LanguageCode, string>;
  /**
   * Optional WebVTT captions per language. When absent the player still renders a
   * captions <track> pointing at the empty `captions/empty.vtt` shipped with the site.
   */
  captions?: Record<LanguageCode, string>;
}

/** Single track for site.audioTracks or route.audio.tracks (background music player) */
export interface AudioTrackConfig {
  url: string;
  type: string; // mp3 | wav | ogg | aac | m4a | flac | opus | weba | wma | youtube | vimeo | spotify | linkedin | instagram | soundcloud | bandcamp | deezer | x | twitter | tiktok | mp4 | webm
  title?: Record<LanguageCode, string>;
  /** Custom source label per language (override of "File" / "Arquivo" display) */
  sourceLabel?: Record<LanguageCode, string>;
  /**
   * Optional WebVTT captions per language. When absent the player still renders a
   * captions <track> pointing at the empty `captions/empty.vtt` shipped with the site.
   */
  captions?: Record<LanguageCode, string>;
}

/** Per-route background audio (routesMd, routesHtml, routesVideo) */
export interface PageRouteAudioConfig {
  enabled?: boolean;
  autoPlayOnLoad?: boolean;
  loopEnabled?: boolean;
  allowUserChoice?: boolean;
  /** When true, advance to next track when current ends (native tracks only) */
  sequentialPlayback?: boolean;
  tracks: AudioTrackConfig[];
}

export interface ContentTypeRouteConfig {
  id: number;
  layout?: ContentMetadataLayout;
  title?: Record<LanguageCode, string>;
  titleCss?: string;
  titleDarkCss?: string;
  titleLightCss?: string;
  titlePosition?: string;
  titleIsVisible?: boolean;
  description?: Record<LanguageCode, string>;
  descriptionCss?: string;
  descriptionDarkCss?: string;
  descriptionLightCss?: string;
  descriptionPosition?: string;
  descriptionIsVisible?: boolean;
  path?: Record<LanguageCode, string>;
  sourceViewer?: boolean;
  sourceViewerPath?: string | Record<LanguageCode, string>;
  video?: VideoRouteConfig;
  pdf?: PdfRouteConfig;
  /** routesAudio: AudioRouteConfig. routesMd/html/video: PageRouteAudioConfig (background music). Discriminate by "tracks" vs "pathAudio". */
  audio?: AudioRouteConfig | PageRouteAudioConfig;
  fullscreenEnabled?: boolean;
  /** For routesMmd and routesCode: when true, the reader can edit the diagram or the program in the page and download it. Nothing is saved to the site. */
  editable?: boolean;
  /** For routesCode: how the program is run. Without it, only JavaScript runs, in the browser of the reader. */
  runner?: CodeRunnerConfig;
  /** CSS value (e.g. "16px", "1rem"). When empty, uses default. Controls container margin-top. */
  marginTop?: string;
  /** CSS value (e.g. "16px", "1rem"). When empty, uses default. Controls container margin-bottom. */
  marginBottom?: string;
  /** If true (default), HTML links open in new tab. If false, render in same context. */
  blockLink?: boolean;
  /** "full" = auto-extend height; number = fixed height in px with overflow auto. */
  container?: "full" | number;
  /** For routesHtml: external URL per language. When set, iframe uses src instead of srcDoc. */
  url?: Record<LanguageCode, string>;
  /** If true, container shows prev/next buttons to browse all items of that type. */
  browseAll?: boolean;
  /** Overrides the site's breadcrumb visibility for this document. */
  routeGuide?: boolean;
  /** Enables automatic document-guide entries. Explicit Markdown markers remain independent. */
  routeGuideBrand?: boolean;
  /** HTML element names included in the Markdown guide. Omitted preserves h1-h6; an empty array disables automatic entries. */
  routeGuideTags?: string[];
  /** Element IDs to retain among eligible automatic guide entries. An empty list does not filter them. */
  routeGuideSpecificBrand?: string[];
  markdownMarkers?: MarkdownMarkersConfig;
  pagination?: ContainerPaginationConfig;
  /** The back-to-top button at the end of the container of this route, over `site.containerBackToTop`. */
  backToTop?: ContainerBackToTopOptions;
  /** The bar above the content of the container of this route, over `site.containerActions`. */
  actions?: ContainerActionsOptions;
  /** The buttons its author put on the container of this route. */
  buttons?: ContainerButtonsOptions;
  /** Where the guide stands beside the document, on a wide screen; on a narrow one it stands above it. */
  routeGuideBrandPosition?: RouteGuidePosition;
  /** Where the entries of the guide stand inside it, on every screen, over `site.routeGuideBrandAlignmentDefault`. */
  routeGuideBrandAlignment?: RouteGuideAlignment;
  /** If true, TOC on top of content. If false, TOC beside content on desktop. Mobile always on top. */
  routeGuideBrandContainerTop?: boolean;
  /** For routesVideo: slug per language for URL identification (e.g. ?videofull=pt&slug=copilot) */
  videoSlug?: Record<LanguageCode, string>;
  /** For routesAudio: slug per language for URL identification (e.g. ?audiofull=pt&slug=...) */
  audioSlug?: Record<LanguageCode, string>;
  /** Route-level authorization rules for access-key, roles and external providers. */
  authorization?: RouteAuthorizationConfig;
  /** Granular content hierarchy override for this specific route. */
  hierarchyPage?: HierarchyConfig;
}

export interface RouteConfig {
  id: number;
  path: Record<LanguageCode, string>;
}

export interface HeaderMenuItem {
  id: number;
  submenus?: HeaderMenuItem[];
  [language: string]: number | HeaderMenuLocalizedContent | HeaderMenuItem[] | undefined;
}

export interface HeaderMenuLocalizedContent {
  title: string;
  pathClick: string;
  submenus?: HeaderMenuLocalizedContent[];
}

export interface GitPageDocsConfig {
  site: SiteConfig;
  auth?: AuthConfig;
  pages?: PageCompositionConfig[];
  routes: RouteConfig[];
  menusHeader: HeaderMenuItem[];
  routesMd?: ContentTypeRouteConfig[] | RouteConfig[];
  routesSourceViewer?: ContentTypeRouteConfig[];
  routesHtml?: ContentTypeRouteConfig[];
  routesVideo?: ContentTypeRouteConfig[];
  routesAudio?: ContentTypeRouteConfig[];
  routesPdf?: ContentTypeRouteConfig[];
  /** Mermaid diagrams: `path` names a `.mmd` file or a `.json`, `.js` or `.ts` scenario configuration. */
  routesMmd?: ContentTypeRouteConfig[];
  /** Programs in the code container: `path` names a source file or a configuration (`.json`, `.xml`, `.txt`, `.ini`, `.config.js`, `.config.ts`) with the program, its input, its output and its steps. */
  routesCode?: ContentTypeRouteConfig[];
  /** Files to download: `path` names a configuration (`.json`, `.xml`, `.txt`, `.ini`, `.config.js`, `.config.ts`) with the title, the description and the button of each file. */
  routesDownloads?: ContentTypeRouteConfig[];
  routesLinks?: ContentTypeRouteConfig[];
  /** Covers: `path` names a configuration (`.json`, `.xml`, `.txt`, `.ini`, `.config.js`, `.config.ts`) with the texts, the calls to action, the video and the highlights of the cover. */
  routesHome?: ContentTypeRouteConfig[];
  menusHeaderMd?: HeaderMenuItem[];
  menusHeaderSourceViewer?: HeaderMenuItem[];
  menusHeaderHtml?: HeaderMenuItem[];
  menusHeaderVideo?: HeaderMenuItem[];
  menusHeaderAudio?: HeaderMenuItem[];
  menusHeaderPdf?: HeaderMenuItem[];
  menusHeaderMmd?: HeaderMenuItem[];
  menusHeaderCode?: HeaderMenuItem[];
  menusHeaderDownloads?: HeaderMenuItem[];
  menusHeaderLinks?: HeaderMenuItem[];
  menusHeaderHome?: HeaderMenuItem[];
  hierarchyPage?: HierarchyConfig;
  hierarchyMenu?: HierarchyConfig;
  versionControl?: VersionControlConfig;
  translations?: UiTranslationsConfig;
}
