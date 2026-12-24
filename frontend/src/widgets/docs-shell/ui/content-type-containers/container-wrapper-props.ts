import type { ContainerActionsSettings, ContainerAlignment, ContainerButtonPlacement, ContentTypeRouteConfig } from "@/entities/docs";
import type { BrowseNavConfig } from "../page-content-browse-nav";
import type { ReactNode } from "react";
import type { StandaloneLink } from "../../model/standalone-view";

export interface ContainerPaginationSlot {
  content: ReactNode;
  placement?: "top" | "bottom" | "both";
  /** The page the container shows, from 0. */
  position: number;
}

/** The way back to the top of the page a container offers at its end. */
export interface ContainerBackToTopSlot {
  content: ReactNode;
  /** Where the end of the container stands: with the pagination that closes it, or else where the button is set. */
  alignment: ContainerAlignment;
}

/** The buttons the author of a page put on a container. */
export interface ContainerButtonsSlot {
  content: ReactNode;
  placement: ContainerButtonPlacement;
}

/** Props every route content container (markdown, HTML, video, audio) takes for its frame. */
export interface RouteContainerFrameProps {
  pagination?: ContainerPaginationSlot;
  backToTop?: ContainerBackToTopSlot;
  buttons?: ContainerButtonsSlot;
  /** What the bar above the content offers; what every site starts with when it is absent. */
  actions?: ContainerActionsSettings;
  config?: ContentTypeRouteConfig;
  fullscreenEnabled?: boolean;
  fullscreenCloseLabel: string;
  fullscreenExpandLabel: string;
  browseNav?: BrowseNavConfig;
  /** Opens this content on its own, without the documentation around it. */
  standaloneLink?: StandaloneLink;
  /** Called when fullscreen is about to open (for URL sync) */
  onFullscreenOpen?: () => void;
  /** Called when fullscreen is about to close (for URL sync) */
  onFullscreenClose?: () => void;
}

export interface ContainerWrapperFrameProps {
  pagination?: ContainerPaginationSlot;
  backToTop?: ContainerBackToTopSlot;
  buttons?: ContainerButtonsSlot;
  actions?: ContainerActionsSettings;
  fullscreenEnabled: boolean;
  fullscreenCloseLabel: string;
  fullscreenExpandLabel: string;
  onBeforeFullscreen?: () => void;
  onAfterFullscreen?: () => void;
  marginTop?: string;
  marginBottom?: string;
  browseNav?: BrowseNavConfig;
  standaloneLink?: StandaloneLink;
}

/** Maps a container's frame props onto `ContentContainerWrapper`. */
export function toContainerWrapperProps(props: RouteContainerFrameProps): ContainerWrapperFrameProps {
  return {
    pagination: props.pagination,
    backToTop: props.backToTop,
    buttons: props.buttons,
    actions: props.actions,
    fullscreenEnabled: props.fullscreenEnabled ?? false,
    fullscreenCloseLabel: props.fullscreenCloseLabel,
    fullscreenExpandLabel: props.fullscreenExpandLabel,
    onBeforeFullscreen: props.onFullscreenOpen,
    onAfterFullscreen: props.onFullscreenClose,
    marginTop: props.config?.marginTop,
    marginBottom: props.config?.marginBottom,
    browseNav: props.browseNav,
    standaloneLink: props.standaloneLink,
  };
}
