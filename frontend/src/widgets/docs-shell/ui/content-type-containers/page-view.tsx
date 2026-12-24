"use client";

import type { CSSProperties, ReactNode } from "react";
import type { LoadedDocsData } from "@/entities/docs";
import { isFrameBlockedUrl } from "@/shared/lib/is-frame-blocked-url";
import { usePageOrigin } from "@/shared/lib/use-page-origin";
import { FiExternalLink } from "@/shared/ui/fallback-icons";
import { resolveFramedPage, resolveFrameSandbox, type FramedPage } from "../../model/framed-page";
import styles from "../../docs-shell.module.css";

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

export type PageSource = LoadedDocsData["activeRepository"]["source"];

/** What is shown: an inline page, a page of another address, or a card in place of one that cannot be framed. */
type HtmlBody =
  | { kind: "inline"; srcdoc: string | null }
  | { kind: "page"; page: FramedPage }
  | { kind: "card"; url: string | undefined }
  /** A page of another address, before the browser has told its own: drawn once it is known. */
  | { kind: "pending" };

function resolveBody(address: string | undefined, origin: string, srcdoc: string | null): HtmlBody {
  if (!address) return { kind: "inline", srcdoc };
  if (!origin) return { kind: "pending" };
  const page = resolveFramedPage(address, `${origin}/`);
  if (!page || isFrameBlockedUrl(page.href)) return { kind: "card", url: page?.href };
  return { kind: "page", page };
}

function renderBody(body: HtmlBody, { source, language, title }: Pick<PageViewProps, "source" | "language"> & { title: string }): ReactNode {
  if (body.kind === "pending") return null;
  if (body.kind === "card") {
    return <ExternalLinkFallback url={body.url} language={language}
      messageClassName={styles.externalLinkMessage} buttonClassName={styles.externalLinkButton} />;
  }
  const page = body.kind === "page" ? body.page : undefined;
  return (
    <iframe
      title={title}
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

interface PageViewProps {
  /** The address of the page; absent for a page that is written in the documentation itself. */
  address: string | undefined;
  /** The page itself, when it has no address. */
  srcdoc?: string | null;
  /** Whose page it is: of this site, or of a repository the reader visits. */
  source: PageSource;
  language: string;
  /** What the page is called, for assistive technology. */
  title?: string;
  style?: CSSProperties;
}

/**
 * A page shown inside the documentation, held apart from it: one of another
 * address, with the link that opens it on its own, one written in the
 * documentation, or a card in place of a page that cannot be framed.
 */
export function PageView({ address, srcdoc = null, source, language, title = "HTML content", style }: Readonly<PageViewProps>): ReactNode {
  const origin = usePageOrigin();
  const body = resolveBody(address, origin, srcdoc);
  return (
    <>
      <div className={WRAPPER_CLASS[body.kind]} style={style}>
        {renderBody(body, { source, language, title })}
      </div>
      {/* A site may refuse to be framed without saying so: the page can always be opened on its own. */}
      {body.kind === "page" && <p className={styles.framedPageLink}>
        <a href={body.page.href} target="_blank" rel="noopener noreferrer" data-testid="html-open-page">
          {getExternalLinkLabels(language).button}<FiExternalLink aria-hidden />
        </a>
      </p>}
    </>
  );
}
