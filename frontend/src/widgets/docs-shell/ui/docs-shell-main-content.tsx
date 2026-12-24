"use client";

import type { LoadedDocsData, LoadedPage } from "@/entities/docs";
import { useId, type ReactNode } from "react";
import { BackToTop } from "@/shared/ui/back-to-top";
import { SiteFooter, type FooterConfig } from "@/shared/ui/site-footer";
import { ControlIcon } from "@/shared/ui/control-icon";
import { resolveControlIcon } from "@/shared/lib/icons/resolve-control-icon";
import { FiChevronLeft } from "@react-icons/all-files/fi/FiChevronLeft";
import { FiChevronRight } from "@react-icons/all-files/fi/FiChevronRight";
import { DocsShellControls, type DocsShellControlsProps } from "./docs-shell-controls";
import { DocsShellHeader } from "./docs-shell-header";
import { PaginationControls, type PageNavigation } from "./content-type-containers/container-pagination";
import { PageContentArea } from "./page-content-area";
import type { FullscreenParams } from "../model/use-docs-shell-url-params";
import type { NavMenuConfig } from "../model/use-docs-shell-config";
import type { BrowseNavigationProps, BrowseState, ContentLabels } from "../model/content-browse-props";
import { backToTopLabel } from "../model/back-to-top-label";
import { useFocusInRow } from "../model/use-focus-in-row";
import styles from "../docs-shell.module.css";

export interface DocsShellMainContentProps {
  accessibilityControls?: ReactNode;
  headerName: string;
  iconImage: string | undefined;
  useReactHeaderIcon: boolean;
  reactHeaderIconTag: string | undefined;
  headerReactIconStyle: React.CSSProperties;
  iconImgWidth: number;
  iconImgHeight: number;
  menuOpen: boolean;
  menuOpenLabel: string;
  onToggleMenu: () => void;
  activeLayoutMode?: "light" | "dark";
  controlsProps: DocsShellControlsProps;
  navMenuConfig: NavMenuConfig;
  currentPage: LoadedPage | undefined;
  data: LoadedDocsData;
  language: string;
  labels: ContentLabels;
  browse: BrowseState;
  navigation: BrowseNavigationProps;
  onFullscreenOpen: (params: FullscreenParams) => void;
  onFullscreenClose: () => void;
  documents: PageNavigation;
  showPagination: boolean;
  canGoPrevious: boolean;
  canGoNext: boolean;
  footerEnabled: boolean;
  footerConfig: FooterConfig;
}

export function DocsShellMainContent(props: Readonly<DocsShellMainContentProps>) {
  const mainId = useId();
  const documentActionsRow = useFocusInRow();
  const {
    headerName,
    iconImage,
    useReactHeaderIcon,
    reactHeaderIconTag,
    headerReactIconStyle,
    iconImgWidth,
    iconImgHeight,
    menuOpen,
    menuOpenLabel,
    onToggleMenu,
    activeLayoutMode,
    controlsProps,
    currentPage,
    data,
    language,
    labels,
    browse,
    navigation,
    onFullscreenOpen,
    onFullscreenClose,
    documents,
    showPagination,
    canGoPrevious,
    canGoNext,
    footerEnabled,
    footerConfig,
  } = props;
  const { position, display, enabled: showsDocuments = true } = data.config.site.documentNavigation ?? {};
  /** The icon of a direction; nothing where the settings ask for its text. */
  const directionIcon = (name: "DocumentPrevious" | "DocumentNext") =>
    display === "text" ? undefined : resolveControlIcon(data.config.site, { name, mode: activeLayoutMode ?? "dark" });
  const previousIcon = directionIcon("DocumentPrevious");
  const nextIcon = directionIcon("DocumentNext");

  const hasDocuments = showsDocuments && documents.count > 1;
  const paginated = showPagination && documents.index >= 0;
  const documentActions = (
    <div ref={documentActionsRow} className={styles.footerActions} data-position={position} data-part={hasDocuments ? "documentNavigation" : undefined}>
      {hasDocuments && paginated && (
        <PaginationControls {...documents} language={language}
          options={{ ...navigation.pagination?.defaults, alignment: position ?? "center" }} />
      )}
      {hasDocuments && !paginated && (
        <div className={styles.footerNavigation}>
          <button type="button" className={previousIcon ? `${styles.documentActionButton} ${styles.documentActionIcon}` : styles.documentActionButton} onClick={() => documents.onSelect(documents.index - 1)} disabled={!canGoPrevious} aria-label={labels.previousLabel} title={labels.previousLabel}>
            {previousIcon ? <ControlIcon icon={previousIcon} fallback={<FiChevronLeft aria-hidden />} /> : labels.previousLabel}
          </button>
          <button type="button" className={nextIcon ? `${styles.documentActionButton} ${styles.documentActionIcon}` : styles.documentActionButton} onClick={() => documents.onSelect(documents.index + 1)} disabled={!canGoNext} aria-label={labels.nextLabel} title={labels.nextLabel}>
            {nextIcon ? <ControlIcon icon={nextIcon} fallback={<FiChevronRight aria-hidden />} /> : labels.nextLabel}
          </button>
        </div>
      )}
      <BackToTop
        label={backToTopLabel(data.config.site.langmenu, language)}
        targetId={mainId}
        enabled={data.config.site.backToTop?.enabled}
        minPageHeightViewports={data.config.site.backToTop?.minPageHeightViewports}
        part="backToTop"
        className={styles.footerBackToTop}
        buttonClassName={`${styles.documentActionButton} ${styles.documentActionIcon}`}
      />
    </div>
  );

  return (
    <div className={styles.contentArea}>
      <DocsShellHeader
        headerName={headerName}
        iconImage={iconImage}
        useReactHeaderIcon={useReactHeaderIcon}
        reactHeaderIconTag={reactHeaderIconTag}
        headerReactIconStyle={headerReactIconStyle}
        iconImgWidth={iconImgWidth}
        iconImgHeight={iconImgHeight}
        menuOpen={menuOpen}
        menuOpenLabel={menuOpenLabel}
        menuCloseLabel={labels.menuCloseLabel}
        onToggleMenu={onToggleMenu}
        activeLayoutMode={activeLayoutMode}
        navMenuConfig={props.navMenuConfig}
        controls={<DocsShellControls {...controlsProps} />}
      />

      <main id={mainId} className={styles.main} tabIndex={-1}>
        {props.accessibilityControls}
        <PageContentArea
          documentActions={documentActions}
          currentPage={currentPage}
          data={data}
          language={language}
          isDarkMode={activeLayoutMode === "dark"}
          activeThemeId={controlsProps.activeThemeId}
          activeThemeMode={activeLayoutMode}
          labels={labels}
          browse={browse}
          navigation={navigation}
          onFullscreenOpen={onFullscreenOpen}
          onFullscreenClose={onFullscreenClose}
          pageTopId={mainId}
        />
      </main>
      {footerEnabled && (
        <SiteFooter
          language={language}
          projectLabel={footerConfig.projectLabel}
          linkName={footerConfig.linkName}
          linkUrl={footerConfig.linkUrl}
          dateMode={footerConfig.dateMode}
          dateCustom={footerConfig.dateCustom}
        />
      )}
    </div>
  );
}
