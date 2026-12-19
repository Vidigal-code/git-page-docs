"use client";

import { useState, useRef } from "react";
import { FiX, MdFullscreen } from "@/shared/ui/fallback-icons";
import { TocScrollContainerProvider } from "@/features/route-guide";
import { PageContentBrowseNav, type BrowseNavConfig } from "../page-content-browse-nav";
import { getFullscreenInnerClassName, type FullscreenAlign } from "./fullscreen-alignment";
import { ActionBar, ActionButton } from "@/shared/ui/action-bar";
import styles from "../../docs-shell.module.css";
import type { ContainerBackToTopSlot, ContainerPaginationSlot } from "./container-wrapper-props";
import { ContainerEnd } from "./container-end";
import type { StandaloneLink } from "../../model/standalone-view";
import { StandaloneLinkButton } from "./standalone-link-button";
import { useSteadyPagedContainer } from "../../model/use-steady-paged-container";

const DEFAULT_CONTAINER_MARGIN = "0";

export interface ResolveChildrenOptions {
  contentOnly?: boolean;
}

/** Content, or a function that places the container actions inside it (e.g. TOC + markdown layout). */
export type ContentContainerChildren =
  | React.ReactNode
  | ((actions: React.ReactNode, options?: ResolveChildrenOptions) => React.ReactNode);

interface ContentContainerWrapperProps {
  pagination?: ContainerPaginationSlot;
  /** The way back to the top of the page, beside the pagination that closes the container. Not offered in fullscreen, where the page does not scroll. */
  backToTop?: ContainerBackToTopSlot;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: ContentContainerChildren;
  fullscreenEnabled?: boolean;
  fullscreenCloseLabel: string;
  fullscreenExpandLabel: string;
  /** Called before opening fullscreen (e.g. to update URL for sharing) */
  onBeforeFullscreen?: () => void;
  /** Called before closing fullscreen (e.g. to clear URL params) */
  onAfterFullscreen?: () => void;
  marginTop?: string;
  marginBottom?: string;
  browseNav?: BrowseNavConfig;
  /** Opens this content on its own, without the documentation around it. */
  standaloneLink?: StandaloneLink;
  browseNavPosition?: "top" | "bottom" | "both";
  /** Vertical placement of the content inside the fullscreen dialog. */
  fullscreenAlign?: FullscreenAlign;
}

export function ContentContainerWrapper({
  pagination,
  backToTop,
  header,
  footer,
  children,
  fullscreenEnabled = false,
  fullscreenCloseLabel,
  fullscreenExpandLabel,
  onBeforeFullscreen,
  onAfterFullscreen,
  marginTop,
  marginBottom,
  browseNav,
  standaloneLink,
  browseNavPosition = "top",
  fullscreenAlign = "start",
}: Readonly<ContentContainerWrapperProps>) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const fullscreenInnerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useSteadyPagedContainer<HTMLDivElement>(pagination?.position);
  const marginTopVal = marginTop?.trim() || DEFAULT_CONTAINER_MARGIN;
  const marginBottomVal = marginBottom?.trim() || DEFAULT_CONTAINER_MARGIN;

  const wrapperStyle = {
    marginTop: marginTopVal,
    marginBottom: marginBottomVal,
  };

  const showTopNav = browseNav && (browseNavPosition === "top" || browseNavPosition === "both");
  const paginationTop = pagination?.placement === "top" || pagination?.placement === "both" ? pagination.content : null;
  const paginationBottom = pagination?.placement !== "top" ? pagination?.content : null;

  const resolveChildren = (btn: React.ReactNode | null, options?: ResolveChildrenOptions) =>
    typeof children === "function"
      ? (children as (b: React.ReactNode, o?: ResolveChildrenOptions) => React.ReactNode)(btn, options)
      : children;

  const actions = (standaloneLink || fullscreenEnabled) ? <>
    {standaloneLink && <StandaloneLinkButton link={standaloneLink} />}
    {fullscreenEnabled && (
      <ActionButton
        label={fullscreenExpandLabel}
        onClick={() => {
          onBeforeFullscreen?.();
          setIsFullscreen(true);
        }}
      >
        <MdFullscreen aria-hidden />
      </ActionButton>
    )}
  </> : null;

  return (
    <div ref={wrapperRef} className={styles.contentContainerWrapper} style={wrapperStyle} data-paginated={pagination ? "" : undefined}>
      {header}
      {paginationTop}
      {showTopNav && browseNav && <PageContentBrowseNav browseNav={browseNav} />}
      <div className={styles.contentContainerWithButton}>
        {/* A content that lays its actions out itself takes these into its own bar. */}
        {typeof children !== "function" && actions && <ActionBar>{actions}</ActionBar>}
        {resolveChildren(actions, { contentOnly: false })}
      </div>
      {footer}
      <ContainerEnd pagination={paginationBottom} backToTop={backToTop} />
      {isFullscreen && (
        <dialog
          open
          className={styles.contentContainerFullscreen}
          aria-modal="true"
          aria-label={fullscreenCloseLabel}
        >
          <button
            type="button"
            className={styles.fullscreenCloseButton}
            onClick={() => {
              onAfterFullscreen?.();
              setIsFullscreen(false);
            }}
            aria-label={fullscreenCloseLabel}
            title={fullscreenCloseLabel}
          >
            <FiX aria-hidden />
          </button>
          <div ref={fullscreenInnerRef} className={getFullscreenInnerClassName(fullscreenAlign)}>
            <TocScrollContainerProvider scrollContainerRef={fullscreenInnerRef}>
              {paginationTop}
              {resolveChildren(null, { contentOnly: true })}
              {paginationBottom}
            </TocScrollContainerProvider>
          </div>
        </dialog>
      )}
    </div>
  );
}
