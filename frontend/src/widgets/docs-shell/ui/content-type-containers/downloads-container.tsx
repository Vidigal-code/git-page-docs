"use client";

import type { CSSProperties, ReactNode } from "react";
import { FiChevronLeft } from "@react-icons/all-files/fi/FiChevronLeft";
import { FiChevronRight } from "@react-icons/all-files/fi/FiChevronRight";
import { FiDownload } from "@react-icons/all-files/fi/FiDownload";
import type { DownloadItem, DownloadsDocument, LanguageCode, SiteConfig } from "@/entities/docs";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { resolveDownloadsLabels, type DownloadsLabels } from "../../model/downloads-labels";
import { useFileDownload } from "../../model/use-file-download";
import { ALL_ON_ONE_PAGE, usePagedItems, type PagedItems } from "../../model/use-paged-items";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { parseCssToStyle } from "./parse-css-to-style";
import { RouteContentFrame } from "./route-content-frame";
import { resolveRouteMetadataLayout, RouteMetadata, type MetadataSlot, type ResolvedMetadataLayout } from "./route-metadata";
import shellStyles from "../../docs-shell.module.css";
import styles from "./downloads-container.module.css";

/** The title and the description stand above the files, inside the card, unless the route places them elsewhere. */
const DOWNLOADS_METADATA_LAYOUT: ResolvedMetadataLayout = {
  title: { placement: "inside", position: "before" },
  description: { placement: "inside", position: "before" },
};

/** A screen this narrow shows the files one page at a time. */
const NARROW_SCREEN_QUERY = "(max-width: 640px)";
const DEFAULT_PAGE_SIZE = 4;

type FileDownloader = (url: string, fileName: string) => Promise<boolean>;

interface DownloadsContainerProps extends RouteContainerFrameProps {
  document: DownloadsDocument | undefined;
  language: LanguageCode;
  isDarkMode?: boolean;
  langmenu?: SiteConfig["langmenu"];
  /** Fetches and saves a file; replaced in tests, where nothing is really downloaded. */
  downloader?: FileDownloader;
}

interface DownloadCardProps {
  item: DownloadItem;
  labels: DownloadsLabels;
  isDarkMode: boolean;
  downloader?: FileDownloader;
}

/** One file: what is said about it and the button that downloads it. */
function DownloadCard({ item, labels, isDarkMode, downloader }: Readonly<DownloadCardProps>) {
  const download = useFileDownload(item.url, item.fileName, downloader);
  const { button } = item;
  const busy = download.status === "downloading";
  const modeCss = isDarkMode ? button.darkCss : button.lightCss;
  const label = button.label ?? labels.download;
  return (
    <li className={styles.item} data-testid="download-item">
      {item.title && <h3 className={styles.itemTitle}>{item.title}</h3>}
      {item.description && <p className={styles.itemDescription}>{item.description}</p>}
      <p className={styles.file}>
        <span className={styles.fileName} data-testid="download-file-name">{item.fileName}</span>
        {item.size && <span className={styles.size} data-testid="download-size">{item.size}</span>}
      </p>
      <button
        type="button"
        className={styles.button}
        style={parseCssToStyle(modeCss ?? button.css)}
        data-width={button.width}
        onClick={() => void download.start()}
        disabled={busy}
        aria-busy={busy}
        data-testid="download-button"
      >
        {button.iconVisible && <ReactIconByTag tag={button.icon} fallback={<FiDownload aria-hidden />} />}
        <span>{busy ? labels.downloading : label}</span>
      </button>
      <output className={styles.status} aria-live="polite" data-testid="download-status">{download.status === "failed" ? labels.failed : ""}</output>
    </li>
  );
}

function IssueList({ issues, labels }: Readonly<{ issues: string[]; labels: DownloadsLabels }>) {
  if (issues.length === 0) return null;
  return (
    <div className={styles.issues} role="alert">
      <p>{labels.issues}</p>
      <ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>
    </div>
  );
}

/** Moves between the pages of files; absent when they fit in one page. */
function PageControls({ paged, labels }: Readonly<{ paged: PagedItems<DownloadItem>; labels: DownloadsLabels }>) {
  if (paged.pageCount === 1) return null;
  return (
    <nav className={styles.pages} aria-label={labels.pages} data-testid="downloads-pages">
      <button type="button" className={styles.pageButton} onClick={paged.previous} disabled={paged.page === 1} aria-label={labels.previousPage} title={labels.previousPage} data-testid="downloads-previous-page">
        <FiChevronLeft aria-hidden />
      </button>
      <output className={styles.pageStatus} aria-live="polite" data-testid="downloads-page-status">{`${labels.page} ${paged.page} / ${paged.pageCount}`}</output>
      <button type="button" className={styles.pageButton} onClick={paged.next} disabled={paged.page === paged.pageCount} aria-label={labels.nextPage} title={labels.nextPage} data-testid="downloads-next-page">
        <FiChevronRight aria-hidden />
      </button>
    </nav>
  );
}

/** A downloads route: a title, a description and one card for each file, with a button that saves it. */
export function DownloadsContainer(props: Readonly<DownloadsContainerProps>) {
  const { document, language, config, isDarkMode = false, downloader } = props;
  const labels = resolveDownloadsLabels(props.langmenu, language);
  const routeHeader = resolveContentHeaderText(config, language, isDarkMode);
  // The route text wins; the configuration file fills in what the route leaves out.
  const title = routeHeader.title ?? document?.title;
  const description = routeHeader.description ?? document?.description;
  const header = {
    ...routeHeader,
    title,
    description,
    showTitle: Boolean(config?.titleIsVisible && title),
    showDescription: Boolean(config?.descriptionIsVisible && description),
  };
  const isNarrowScreen = useMediaQuery(NARROW_SCREEN_QUERY);
  const paged = usePagedItems(document?.items ?? [], isNarrowScreen ? document?.pageSize ?? DEFAULT_PAGE_SIZE : ALL_ON_ONE_PAGE);
  const { items } = paged;
  const gridStyle = { "--downloads-columns": Math.min(document?.columns ?? 1, Math.max(items.length, 1)) } as CSSProperties;
  const layout = resolveRouteMetadataLayout(config?.layout, DOWNLOADS_METADATA_LAYOUT);
  const metadata = (slot: MetadataSlot) => <RouteMetadata header={header} config={config} layout={layout} slot={slot} />;
  return (
    <RouteContentFrame frame={props} header={metadata({ placement: "outside", position: "before" })} footer={metadata({ placement: "outside", position: "after" })}>
      {(frameActions: ReactNode) => (
        <article className={shellStyles.card}>
          {/* The buttons of the frame get a row of their own, so they never cover the title. */}
          {frameActions && <div className={styles.frameActions}>{frameActions}</div>}
          {metadata({ placement: "inside", position: "before" })}
          <div className={styles.downloads} data-testid="downloads-container">
            <IssueList issues={document?.issues ?? []} labels={labels} />
            {items.length === 0
              ? <output className={styles.empty}>{labels.empty}</output>
              : <ul className={styles.list} style={gridStyle}>
                {items.map((item) => <DownloadCard key={`${item.url}|${item.fileName}`} item={item} labels={labels} isDarkMode={isDarkMode} downloader={downloader} />)}
              </ul>}
            <PageControls paged={paged} labels={labels} />
          </div>
          {metadata({ placement: "inside", position: "after" })}
        </article>
      )}
    </RouteContentFrame>
  );
}
