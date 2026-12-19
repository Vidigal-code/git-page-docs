"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { FiX, MdFullscreen } from "@/shared/ui/fallback-icons";
import { PageContentBrowseNav } from "../page-content-browse-nav";
import { getFullscreenInnerClassName, type FullscreenAlign } from "./fullscreen-alignment";
import type { ContainerWrapperFrameProps } from "./container-wrapper-props";
import { ActionBar, ActionButton } from "@/shared/ui/action-bar";
import styles from "../../docs-shell.module.css";
import { StandaloneLinkButton } from "./standalone-link-button";
import { useSteadyPagedContainer } from "../../model/use-steady-paged-container";
import { ContainerEnd } from "./container-end";

interface PersistentContentFrameProps extends ContainerWrapperFrameProps {
  header?: ReactNode;
  footer?: ReactNode;
  fullscreenAlign?: FullscreenAlign;
  children: ReactNode;
}

type ExpansionMode = "inline" | "expanded" | "fullscreen";
const EXPANDED_MIN_HEIGHT = "80vh";

/** Expands the existing player or browsing context without mounting a second copy. */
export function PersistentContentFrame(props: Readonly<PersistentContentFrameProps>) {
  const [mode, setMode] = useState<ExpansionMode>("inline");
  const panelRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const expanded = mode !== "inline";
  const { pagination, fullscreenAlign = "start", onBeforeFullscreen, onAfterFullscreen } = props;
  const paginationTop = pagination?.placement === "top" || pagination?.placement === "both" ? pagination.content : null;
  const paginationBottom = pagination?.placement !== "top" ? pagination?.content : null;
  const wrapperRef = useSteadyPagedContainer<HTMLDivElement>(pagination?.position);
  // On the whole screen the page behind does not scroll, so there is no top to go back to: the end keeps
  // its row without the button, and the pagination in it is not drawn again when the screen changes.
  const backToTop = props.backToTop && mode === "fullscreen" ? { ...props.backToTop, content: null } : props.backToTop;

  const collapse = useCallback(() => {
    setMode("inline");
    onAfterFullscreen?.();
    buttonRef.current?.focus({ preventScroll: true });
  }, [onAfterFullscreen]);
  const close = useCallback(async () => {
    if (mode !== "fullscreen") return collapse();
    try {
      await document.exitFullscreen();
    } catch (error) {
      // eslint-disable-next-line no-console -- Keep the actual fullscreen state and report the browser failure.
      console.warn("Could not exit fullscreen. Use the browser fullscreen controls to close it.", error);
    }
  }, [mode, collapse]);
  const syncFullscreen = useCallback(() => {
    const ownsFullscreen = document.fullscreenElement && panelRef.current?.contains(document.fullscreenElement);
    if (ownsFullscreen && mode !== "fullscreen") {
      setMode("fullscreen");
      onBeforeFullscreen?.();
      buttonRef.current?.focus({ preventScroll: true });
    } else if (!ownsFullscreen && mode === "fullscreen") {
      collapse();
    }
  }, [mode, onBeforeFullscreen, collapse]);
  const dismissExpanded = useCallback((event: KeyboardEvent) => {
    if (mode !== "inline" && event.key === "Escape" && event.target instanceof Node && panelRef.current?.contains(event.target)) {
      event.preventDefault();
      event.stopPropagation();
      void close();
    }
  }, [mode, close]);
  useEffect(() => {
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("keydown", dismissExpanded, true);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("keydown", dismissExpanded, true);
    };
  }, [syncFullscreen, dismissExpanded]);

  const open = async () => {
    const panel = panelRef.current;
    if (!panel) return;
    if (typeof panel.requestFullscreen === "function") {
      try {
        await panel.requestFullscreen();
        return;
      } catch (error) {
        // eslint-disable-next-line no-console -- Report browser permission failures while offering inline expansion.
        console.warn("Fullscreen unavailable; expanding the content within the page.", error);
      }
    }
    if (!panel.isConnected) return;
    setMode("expanded");
    props.onBeforeFullscreen?.();
    buttonRef.current?.focus({ preventScroll: true });
  };
  const label = expanded ? props.fullscreenCloseLabel : props.fullscreenExpandLabel;
  return (
    <div ref={wrapperRef} className={styles.contentContainerWrapper} data-paginated={pagination ? "" : undefined}
      style={{ marginTop: props.marginTop?.trim() || "0", marginBottom: props.marginBottom?.trim() || "0" }}>
      {props.header}
      {props.browseNav && <PageContentBrowseNav browseNav={props.browseNav} />}
      <section ref={panelRef} id={panelId} aria-label={expanded ? label : undefined}
        className={mode === "fullscreen" ? styles.contentContainerFullscreen : styles.contentContainerWithButton}
        style={mode === "expanded" ? { minHeight: EXPANDED_MIN_HEIGHT } : undefined}>
        {(props.fullscreenEnabled || props.standaloneLink) && <ActionBar>
          {props.standaloneLink && !expanded && <StandaloneLinkButton link={props.standaloneLink} />}
          {props.fullscreenEnabled && <ActionButton ref={buttonRef} label={label} onClick={expanded ? close : open}
            aria-expanded={expanded} aria-controls={panelId}>
            {expanded ? <FiX aria-hidden /> : <MdFullscreen aria-hidden />}
          </ActionButton>}
        </ActionBar>}
        <div className={mode === "fullscreen" ? getFullscreenInnerClassName(fullscreenAlign) : undefined}>
          {paginationTop}
          {props.children}
          <ContainerEnd pagination={paginationBottom} backToTop={backToTop} />
        </div>
      </section>
      {props.footer}
    </div>
  );
}
