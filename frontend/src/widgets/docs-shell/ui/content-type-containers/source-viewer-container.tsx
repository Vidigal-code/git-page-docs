"use client";

import { SHIPPED_CONTAINER_ACTIONS, type ContainerActionsSettings, type ContentTypeRouteConfig, type GitPageDocsConfig, type LanguageCode } from "@/entities/docs";
import { parseGithubTreeUrl, DEFAULT_SOURCE_VIEWER_BRANCH, DEFAULT_SOURCE_VIEWER_OWNER, DEFAULT_SOURCE_VIEWER_REPO } from "@/entities/source-viewer";
import { RepositorySourceBrowser, buildSourceViewerLabels } from "@/widgets/repository-source-browser";
import { ContentContainerWrapper } from "./content-container-wrapper";
import { ContentHeaderBlock } from "./content-header-block";
import type { ContainerBackToTopSlot, ContainerButtonsSlot } from "./container-wrapper-props";
import styles from "../../docs-shell.module.css";
import type { StandaloneLink } from "../../model/standalone-view";
import { StandaloneLinkButton } from "./standalone-link-button";

interface SourceViewerContainerProps {
  config?: ContentTypeRouteConfig;
  sourceViewerPath: string;
  site: GitPageDocsConfig["site"];
  language: LanguageCode;
  isDarkMode?: boolean;
  /** Active site layout id: picks the matching VS Code token palette. */
  activeThemeId?: string;
  activeThemeMode?: "light" | "dark";
  /** Opens the viewer on its own, without the documentation around it. */
  standaloneLink?: StandaloneLink;
  /** The way back to the top of the page, at the end of the viewer. */
  backToTop?: ContainerBackToTopSlot;
  buttons?: ContainerButtonsSlot;
  actions?: ContainerActionsSettings;
}

function resolveInitialRoute(sourceViewerPath: string) {
  return (
    parseGithubTreeUrl(sourceViewerPath) ?? {
      owner: DEFAULT_SOURCE_VIEWER_OWNER,
      repo: DEFAULT_SOURCE_VIEWER_REPO,
      branch: DEFAULT_SOURCE_VIEWER_BRANCH,
      path: "",
    }
  );
}

export function SourceViewerContainer({
  config,
  sourceViewerPath,
  site,
  language,
  isDarkMode = false,
  activeThemeId,
  activeThemeMode,
  standaloneLink,
  backToTop,
  buttons,
  actions = SHIPPED_CONTAINER_ACTIONS,
}: Readonly<SourceViewerContainerProps>) {
  const header = <ContentHeaderBlock config={config} language={language} isDarkMode={isDarkMode} />;

  return (
    <ContentContainerWrapper
      header={header}
      backToTop={backToTop}
      buttons={buttons}
      actions={actions}
      fullscreenEnabled={false}
      fullscreenCloseLabel=""
      fullscreenExpandLabel=""
      marginTop={config?.marginTop}
      marginBottom={config?.marginBottom}
    >
      <article className={styles.card}>
        <RepositorySourceBrowser
          initialRoute={resolveInitialRoute(sourceViewerPath)}
          labels={buildSourceViewerLabels(site.langmenu, language)}
          showSearchForm={false}
          actions={standaloneLink && actions.controls.openAlone && <StandaloneLinkButton link={standaloneLink} actions={actions} />}
          themeId={activeThemeId}
          themeMode={activeThemeMode ?? (isDarkMode ? "dark" : "light")}
        />
      </article>
    </ContentContainerWrapper>
  );
}
