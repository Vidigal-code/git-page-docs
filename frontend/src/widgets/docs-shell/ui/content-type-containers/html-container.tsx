"use client";

import { useMemo } from "react";
import type { LanguageCode, LoadedDocsData } from "@/entities/docs";
import { isFrameBlockedUrl } from "@/shared/lib/is-frame-blocked-url";
import { resolveContentHeaderText } from "./content-header-text";
import { DOCUMENT_METADATA_LAYOUT, resolveRouteMetadataLayout, RouteMetadata, type MetadataSlot } from "./route-metadata";
import { getContainerStyle } from "./container-style";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { RouteContentFrame } from "./route-content-frame";
import styles from "../../docs-shell.module.css";

const BASE_TARGET_BLANK = "<base target=\"_blank\" />";
const BASE_TARGET_SELF = "<base target=\"_self\" />";
const ISOLATED_SANDBOX = "allow-scripts allow-popups allow-popups-to-escape-sandbox";
const SAME_ORIGIN_SANDBOX = `${ISOLATED_SANDBOX} allow-same-origin`;

const EXTERNAL_LINK_LABELS: Record<string, { message: string; button: string }> = {
  pt: {
    message: "Esta página não pode ser incorporada. Abra em uma nova aba para visualizar.",
    button: "Abrir em nova aba",
  },
  es: {
    message: "Esta página no puede incrustarse. Ábrela en una nueva pestaña para verla.",
    button: "Abrir en nueva pestaña",
  },
  en: {
    message: "This page cannot be embedded. Open it in a new tab to view.",
    button: "Open in new tab",
  },
};

function getExternalLinkLabels(lang: string) {
  return EXTERNAL_LINK_LABELS[lang] ?? EXTERNAL_LINK_LABELS.en;
}

interface ExternalLinkFallbackProps {
  url: string;
  language: string;
  messageClassName: string;
  buttonClassName: string;
}

function ExternalLinkFallback({
  url,
  language,
  messageClassName,
  buttonClassName,
}: Readonly<ExternalLinkFallbackProps>) {
  const { message, button } = getExternalLinkLabels(language);
  return (
    <div className={styles.externalLinkCard}>
      <p className={messageClassName}>{message}</p>
      <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClassName}>
        {button}
      </a>
    </div>
  );
}

function injectBaseTarget(html: string, baseTag: string): string {
  const lower = html.toLowerCase();
  const headEnd = lower.indexOf("</head>");
  if (headEnd >= 0) {
    return html.slice(0, headEnd) + baseTag + html.slice(headEnd);
  }
  return baseTag + html;
}

type DocsSource = LoadedDocsData["activeRepository"]["source"];

/**
 * An inline page has the origin of this site, so the one of a visited
 * repository could read its storage and use the session of the reader.
 */
function resolveSandbox(source: DocsSource, externalUrl: string | undefined): string {
  return source === "local" || externalUrl ? SAME_ORIGIN_SANDBOX : ISOLATED_SANDBOX;
}

interface HtmlBodyOptions {
  source: DocsSource;
  isBlocked: boolean;
  externalUrl: string | undefined;
  language: string;
  srcdoc: string | null;
}

/** The embedded page: an open-in-new-tab card when the host blocks framing, else the external or inline iframe. */
function renderHtmlBody({ source, isBlocked, externalUrl, language, srcdoc }: HtmlBodyOptions): React.ReactNode {
  if (isBlocked) {
    return (
      <ExternalLinkFallback
        url={externalUrl ?? ""}
        language={language}
        messageClassName={styles.externalLinkMessage}
        buttonClassName={styles.externalLinkButton}
      />
    );
  }
  return (
    <iframe
      title="HTML content"
      className={styles.htmlIframe}
      src={externalUrl || undefined}
      srcDoc={externalUrl ? undefined : (srcdoc ?? undefined)}
      sandbox={resolveSandbox(source, externalUrl)}
      referrerPolicy="no-referrer"
    />
  );
}

interface HtmlContainerProps extends RouteContainerFrameProps {
  /** Whose page it is: of this site, or of a repository the reader visits. */
  source: DocsSource;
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

  const containerStyle = getContainerStyle(config?.container);
  const externalUrl = url ?? config?.url?.[language] ?? config?.url?.en;
  const useExternalUrl = Boolean(externalUrl);
  const isBlocked = useExternalUrl && isFrameBlockedUrl(externalUrl ?? undefined);

  const metadataProps = {
    config,
    header: resolveContentHeaderText(hideHeader ? undefined : config, language, isDarkMode),
    layout: resolveRouteMetadataLayout(config?.layout, DOCUMENT_METADATA_LAYOUT),
  };
  const metadata = (slot: MetadataSlot) => <RouteMetadata {...metadataProps} slot={slot} />;
  const wrapperClass = isBlocked
    ? `${styles.htmlWrapper} ${styles.htmlWrapperExternalLink}`
    : styles.htmlWrapper;
  const content = (
    <article className={styles.card}>
      {metadata({ placement: "inside", position: "before" })}
      <div className={wrapperClass} style={containerStyle}>
        {renderHtmlBody({ source, isBlocked, externalUrl, language, srcdoc })}
      </div>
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
