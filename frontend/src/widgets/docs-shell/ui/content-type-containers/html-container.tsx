"use client";

import { useMemo } from "react";
import type { LanguageCode } from "@/entities/docs";
import { resolveContentHeaderText } from "./content-header-text";
import { DOCUMENT_METADATA_LAYOUT, resolveRouteMetadataLayout, RouteMetadata, type MetadataSlot } from "./route-metadata";
import { getContainerStyle } from "./container-style";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { PageView, type PageSource } from "./page-view";
import { RouteContentFrame } from "./route-content-frame";
import styles from "../../docs-shell.module.css";

const BASE_TARGET_BLANK = "<base target=\"_blank\" />";
const BASE_TARGET_SELF = "<base target=\"_self\" />";

function injectBaseTarget(html: string, baseTag: string): string {
  const lower = html.toLowerCase();
  const headEnd = lower.indexOf("</head>");
  if (headEnd >= 0) {
    return html.slice(0, headEnd) + baseTag + html.slice(headEnd);
  }
  return baseTag + html;
}

interface HtmlContainerProps extends RouteContainerFrameProps {
  /** Whose page it is: of this site, or of a repository the reader visits. */
  source: PageSource;
  html?: string;
  url?: string;
  language: LanguageCode;
  /** When true, hide header (title/description) - e.g. in URL fullscreen overlay */
  hideHeader?: boolean;
  isDarkMode?: boolean;
}

export function HtmlContainer(props: Readonly<HtmlContainerProps>) {
  const { source, html = "", url, config, language, isDarkMode = false, hideHeader = false } = props;
  const baseTarget = config?.blockLink === false ? BASE_TARGET_SELF : BASE_TARGET_BLANK;
  const srcdoc = useMemo(
    () => (html ? injectBaseTarget(html, baseTarget) : null),
    [html, baseTarget],
  );


  const metadataProps = {
    config,
    header: resolveContentHeaderText(hideHeader ? undefined : config, language, isDarkMode),
    layout: resolveRouteMetadataLayout(config?.layout, DOCUMENT_METADATA_LAYOUT),
  };
  const metadata = (slot: MetadataSlot) => <RouteMetadata {...metadataProps} slot={slot} />;
  const content = (
    <article className={styles.card}>
      {metadata({ placement: "inside", position: "before" })}
      <PageView address={url ?? config?.url?.[language] ?? config?.url?.en} srcdoc={srcdoc} source={source} language={language} style={getContainerStyle(config?.container)} />
      {metadata({ placement: "inside", position: "after" })}
    </article>
  );

  return (
    <RouteContentFrame frame={props} fullscreenContent="persistent"
      header={metadata({ placement: "outside", position: "before" })}
      footer={metadata({ placement: "outside", position: "after" })}>
      {content}
    </RouteContentFrame>
  );
}
