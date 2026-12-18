"use client";

import { useMemo } from "react";
import type { LanguageCode, LoadedDocsData } from "@/entities/docs";
import { isFrameBlockedUrl } from "@/shared/lib/is-frame-blocked-url";
import { usePageOrigin } from "@/shared/lib/use-page-origin";
import { FiExternalLink } from "@/shared/ui/fallback-icons";
import { resolveFramedPage, resolveFrameSandbox, type FramedPage } from "../../model/framed-page";
import { resolveContentHeaderText } from "./content-header-text";
import { DOCUMENT_METADATA_LAYOUT, resolveRouteMetadataLayout, RouteMetadata, type MetadataSlot } from "./route-metadata";
import { getContainerStyle } from "./container-style";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { RouteContentFrame } from "./route-content-frame";
import styles from "../../docs-shell.module.css";

const BASE_TARGET_BLANK = "<base target=\"_blank\" />";
const BASE_TARGET_SELF = "<base target=\"_self\" />";

interface ExternalLinkLabels {
  message: string;
  button: string;
  /** Said in place of an address that is not one of a page. */
  invalid: string;
}

const EXTERNAL_LINK_LABELS: Record<string, ExternalLinkLabels> = {
  pt: {
    message: "Esta página não pode ser incorporada. Abra em uma nova aba para visualizar.",
    button: "Abrir em nova aba",
    invalid: "O endereço desta página não é válido. Use um endereço http ou https.",
  },
  es: {
    message: "Esta página no puede incrustarse. Ábrela en una nueva pestaña para verla.",
    button: "Abrir en nueva pestaña",
    invalid: "La dirección de esta página no es válida. Usa una dirección http o https.",
  },
  en: {
    message: "This page cannot be embedded. Open it in a new tab to view.",
    button: "Open in new tab",
    invalid: "The address of this page is not valid. Use an http or https address.",
  },
};

function getExternalLinkLabels(lang: string) {
  return EXTERNAL_LINK_LABELS[lang] ?? EXTERNAL_LINK_LABELS.en;
}

interface ExternalLinkFallbackProps {
  /** Absent when the address is not one of a page: there is then nothing to open. */
  url: string | undefined;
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
  const { message, button, invalid } = getExternalLinkLabels(language);
  return (
    <div className={styles.externalLinkCard}>
      <p className={messageClassName}>{url ? message : invalid}</p>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClassName}>
        {button}
      </a>}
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

/** What the container shows: an inline page, a page of another address, or a card in place of one that cannot be framed. */
type HtmlBody =
  | { kind: "inline"; srcdoc: string | null }
  | { kind: "page"; page: FramedPage }
  | { kind: "card"; url: string | undefined }
  /** A page of another address, before the browser has told its own: drawn once it is known. */
  | { kind: "pending" };

function resolveHtmlBody(address: string | undefined, origin: string, srcdoc: string | null): HtmlBody {
  if (!address) return { kind: "inline", srcdoc };
  if (!origin) return { kind: "pending" };
  const page = resolveFramedPage(address, `${origin}/`);
  if (!page || isFrameBlockedUrl(page.href)) return { kind: "card", url: page?.href };
  return { kind: "page", page };
}

function renderHtmlBody(body: HtmlBody, source: DocsSource, language: string): React.ReactNode {
  if (body.kind === "pending") return null;
  if (body.kind === "card") {
    return <ExternalLinkFallback url={body.url} language={language}
      messageClassName={styles.externalLinkMessage} buttonClassName={styles.externalLinkButton} />;
  }
  const page = body.kind === "page" ? body.page : undefined;
  return (
    <iframe
      title="HTML content"
      className={styles.htmlIframe}
      src={page?.href}
      srcDoc={body.kind === "inline" ? body.srcdoc ?? undefined : undefined}
      sandbox={resolveFrameSandbox(source, page)}
      referrerPolicy="no-referrer"
    />
  );
}

const WRAPPER_CLASS: Record<HtmlBody["kind"], string> = {
  inline: styles.htmlWrapper,
  pending: `${styles.htmlWrapper} ${styles.htmlWrapperPage}`,
  page: `${styles.htmlWrapper} ${styles.htmlWrapperPage}`,
  card: `${styles.htmlWrapper} ${styles.htmlWrapperExternalLink}`,
};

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
  const origin = usePageOrigin();
  const body = resolveHtmlBody(url ?? config?.url?.[language] ?? config?.url?.en, origin, srcdoc);

  const metadataProps = {
    config,
    header: resolveContentHeaderText(hideHeader ? undefined : config, language, isDarkMode),
    layout: resolveRouteMetadataLayout(config?.layout, DOCUMENT_METADATA_LAYOUT),
  };
  const metadata = (slot: MetadataSlot) => <RouteMetadata {...metadataProps} slot={slot} />;
  const content = (
    <article className={styles.card}>
      {metadata({ placement: "inside", position: "before" })}
      <div className={WRAPPER_CLASS[body.kind]} style={containerStyle}>
        {renderHtmlBody(body, source, language)}
      </div>
      {/* A site may refuse to be framed without saying so: the page can always be opened on its own. */}
      {body.kind === "page" && <p className={styles.framedPageLink}>
        <a href={body.page.href} target="_blank" rel="noopener noreferrer" data-testid="html-open-page">
          {getExternalLinkLabels(language).button}<FiExternalLink aria-hidden />
        </a>
      </p>}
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
