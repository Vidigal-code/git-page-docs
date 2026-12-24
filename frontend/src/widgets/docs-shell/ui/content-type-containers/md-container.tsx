"use client";

import { type ReactElement } from "react";
import { HighlightedMarkdown } from "@/features/source-code-highlight";
import { resolveRouteGuideAlignment, SHIPPED_CONTAINER_ACTIONS, useMarkdownContent, type MarkdownMarkersOptions, type BreadcrumbItem, type LanguageCode, type RouteGuideAlignment } from "@/entities/docs";
import type { ResolvedRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";
import { resolveContentHeaderText } from "./content-header-text";
import { DOCUMENT_METADATA_LAYOUT, resolveRouteMetadataLayout, RouteMetadata } from "./route-metadata";
import { getContainerStyle } from "./container-style";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { RouteContentFrame } from "./route-content-frame";
import { SourceActions, type SourceActionLabels } from "./source-actions";
import { RouteGuideBreadcrumb, TocContainer } from "@/features/route-guide";
import type { TocPosition } from "@/features/route-guide";
import { ActionBar } from "@/shared/ui/action-bar";
import styles from "../../docs-shell.module.css";

const VALID_TOC_POSITIONS: ReadonlySet<TocPosition> = new Set<TocPosition>(["center", "left", "right"]);

interface MdContainerProps extends RouteContainerFrameProps {
  documentActions?: React.ReactNode;
  html: string;
  instanceId?: string;
  language: LanguageCode;
  markdownMarkerDefaults?: MarkdownMarkersOptions;
  isDarkMode?: boolean;
  activeThemeId?: string;
  activeThemeMode?: "light" | "dark";
  routeGuideEnabled?: boolean;
  breadcrumbTrail?: BreadcrumbItem[];
  onBreadcrumbClick?: (pathClick: string, ancestorKeys: string[]) => void;
  homePathClick?: string;
  homeAncestorKeys?: string[];
  routeGuideIconConfig?: ResolvedRouteGuideIconConfig;
  /** Default TOC position when not set in config. */
  tocPositionDefault?: TocPosition;
  /** Where the entries of the guide stand when the route does not say: `routeGuideBrandAlignmentDefault` of the site. */
  tocAlignmentDefault?: RouteGuideAlignment;
  /** Where the container style places them when neither the route nor the site says. */
  tocAlignmentStyle?: RouteGuideAlignment;
  /** Default for routeGuideBrandContainerTop when not set in config. */
  tocContainerTopDefault?: boolean;
  /** When true, TOC links use default anchor behavior (for fullscreen mode) */
  useDefaultScrollBehavior?: boolean;
  /** When true, show only markdown content (hide routes/TOC) - for fullscreen mode */
  contentOnly?: boolean;
  /** Original markdown of the page (current language); enables copy / download. */
  markdownSource?: string;
  /** File name offered by "download .md". */
  markdownFileName?: string;
  sourceActionLabels?: SourceActionLabels;
}

export function MdContainer(props: Readonly<MdContainerProps>): ReactElement {
  const {
    html,
    instanceId,
    config,
    language,
    markdownMarkerDefaults,
    isDarkMode = false,
    activeThemeId,
    activeThemeMode,
    routeGuideEnabled = true,
    breadcrumbTrail = [],
    onBreadcrumbClick,
    homePathClick,
    homeAncestorKeys = [],
    routeGuideIconConfig,
    tocPositionDefault = "center",
    tocAlignmentDefault,
    tocAlignmentStyle,
    tocContainerTopDefault = false,
    useDefaultScrollBehavior = false,
    contentOnly = false,
    markdownSource,
    markdownFileName = "document.md",
    sourceActionLabels,
    actions = SHIPPED_CONTAINER_ACTIONS,
  } = props;
  const containerStyle = getContainerStyle(config?.container);
  const configuredLayout = resolveRouteMetadataLayout(config?.layout, DOCUMENT_METADATA_LAYOUT);
  const metadata = {
    config,
    header: resolveContentHeaderText(contentOnly ? undefined : config, language, isDarkMode),
    layout: {
      title: { ...configuredLayout.title, placement: "outside" as const },
      description: { ...configuredLayout.description, placement: "outside" as const },
    },
  };
  const breadcrumb =
    (config?.routeGuide ?? routeGuideEnabled) &&
    breadcrumbTrail.length > 0 &&
    onBreadcrumbClick &&
    routeGuideIconConfig ? (
      <RouteGuideBreadcrumb
        trail={breadcrumbTrail}
        onNavigate={onBreadcrumbClick}
        iconConfig={routeGuideIconConfig}
        homePathClick={homePathClick}
        homeAncestorKeys={homeAncestorKeys}
      />
    ) : null;

  const { html: renderedHtml, headings } = useMarkdownContent({ html, config, language, instanceId, defaults: markdownMarkerDefaults });

  const fromConfig = config && "routeGuideBrandPosition" in config ? config.routeGuideBrandPosition : undefined;
  const tocPosition: TocPosition =
    (fromConfig && VALID_TOC_POSITIONS.has(fromConfig) ? fromConfig : null) ??
    (VALID_TOC_POSITIONS.has(tocPositionDefault) ? tocPositionDefault : "center");
  const tocAlignment = resolveRouteGuideAlignment({ position: tocPosition, route: config?.routeGuideBrandAlignment, site: tocAlignmentDefault, style: tocAlignmentStyle });

  const markdownContent = (
    <HighlightedMarkdown className={styles.markdown} style={containerStyle} html={renderedHtml} theme={{ id: activeThemeId, mode: activeThemeMode ?? (isDarkMode ? "dark" : "light") }} />
  );

  const withSourceActions = (frameActions: React.ReactNode) => {
    const { copy, download } = actions.controls;
    if (!markdownSource || !sourceActionLabels || !(copy || download)) return frameActions;
    return (
      <>
        <SourceActions type="md" source={markdownSource} fileName={markdownFileName} labels={sourceActionLabels} actions={actions} />
        {frameActions}
      </>
    );
  };

  const header = (
    <>
      {breadcrumb}
      <RouteMetadata {...metadata} slot={{ placement: "outside", position: "before" }} />
    </>
  );

  const content = (frameActions: React.ReactNode, options?: { contentOnly?: boolean }) => {
    const contentActions = withSourceActions(frameActions);
    const documentCard = (
      <article className={styles.card}>
        {contentActions && <ActionBar>{contentActions}</ActionBar>}
        {markdownContent}
        {!contentOnly && !options?.contentOnly && props.documentActions}
      </article>
    );
    const hideToc = contentOnly || options?.contentOnly;
    const showToc = !hideToc && headings.length > 0;
    return showToc ? (
      <TocContainer
        headings={headings}
        position={tocPosition}
        alignment={tocAlignment}
        markdownContent={documentCard}
        useDefaultScrollBehavior={useDefaultScrollBehavior}
        containerTop={config?.routeGuideBrandContainerTop ?? tocContainerTopDefault ?? false}
      />
    ) : (
      documentCard
    );
  };

  return (
    <RouteContentFrame frame={props} header={header} footer={<RouteMetadata {...metadata} slot={{ placement: "outside", position: "after" }} />}>
      {content}
    </RouteContentFrame>
  );
}
