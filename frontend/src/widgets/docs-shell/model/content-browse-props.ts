import type { StandaloneLink } from "./standalone-view";
import type { Dispatch, SetStateAction } from "react";
import type {
  BreadcrumbItem,
  BrowseItem,
  ContentType,
  ContentTypeRouteConfig,
  LoadedAudioContent,
  LoadedHtmlContent,
  LoadedMdContent,
  LoadedPdfContent,
  LoadedVideoContent,
  RouteGuideAlignment,
} from "@/entities/docs";
import type { ResolvedRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
// Type-only (erased at runtime): the audio route controls config is shaped by its UI component.
import type { AudioRouteControlsConfig } from "../ui/content-type-containers/audio-route-controls";
import type { DocsShellLabels } from "./use-docs-shell-labels";
import type { ContainerPaginationState } from "./use-container-pagination";
import type { OpenRoute } from "./use-home-links";

/** Setter of a browse-all index (a React state setter). */
export type BrowseIndexSetter = Dispatch<SetStateAction<number>>;

/**
 * Browse-all position per content type: the current index, its setter and the
 * items the page can page through. Produced by useDocsShellNavigationState and
 * read by the content blocks, inline and inside the URL fullscreen overlay.
 */
export interface BrowseState {
  mdBrowseIndex: number;
  htmlBrowseIndex: number;
  videoBrowseIndex: number;
  audioBrowseIndex: number;
  pdfBrowseIndex: number;
  setMdBrowseIndex: BrowseIndexSetter;
  setHtmlBrowseIndex: BrowseIndexSetter;
  setVideoBrowseIndex: BrowseIndexSetter;
  setAudioBrowseIndex: BrowseIndexSetter;
  setPdfBrowseIndex: BrowseIndexSetter;
  mdItems: BrowseItem<LoadedMdContent>[];
  htmlItems: BrowseItem<LoadedHtmlContent>[];
  videoItems: BrowseItem<LoadedVideoContent>[];
  audioItems: BrowseItem<LoadedAudioContent>[];
  pdfItems: BrowseItem<LoadedPdfContent>[];
}

/**
 * Navigation context every content block shares: the route guide breadcrumb
 * with its home target, plus the icon and audio-control configs the shell
 * resolves once per render.
 */
export interface BrowseNavigationProps {
  pagination?: ContainerPaginationState;
  canAccessContent?: (config: ContentTypeRouteConfig) => boolean;
  canAccessPdf?: (config: ContentTypeRouteConfig) => boolean;
  routeGuideEnabled: boolean;
  /** Where the container style places the entries of a guide whose alignment is not written. */
  routeGuideStyleAlignment?: RouteGuideAlignment;
  breadcrumbTrail: BreadcrumbItem[];
  onMenuClick: (pathClick: string, ancestorKeys: string[]) => void;
  /** Shows a page of the documentation in place, by the id of its route; false when there is no such page. Absent where a content stands on its own. */
  openRoute?: OpenRoute;
  homePathClick: string | undefined;
  homeAncestorKeys: string[];
  routeGuideIconConfig: ResolvedRouteGuideIconConfig;
  audioRouteControlsConfig: AudioRouteControlsConfig;
  /** Link that opens one content of the current page on its own; absent where that view is not offered. */
  standaloneLink?: (type: ContentType) => StandaloneLink | undefined;
}

/** The shell labels the content blocks, their browse nav and the fullscreen controls render. */
export type ContentLabels = Pick<
  DocsShellLabels,
  | "menuCloseLabel"
  | "fullscreenExpandLabel"
  | "previousLabel"
  | "nextLabel"
  | "browsePrevLabel"
  | "browseNextLabel"
  | "mdCopyLabel"
  | "mdCopiedLabel"
  | "mdCopyErrorLabel"
  | "mdDownloadLabel"
>;
