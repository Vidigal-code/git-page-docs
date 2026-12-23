"use client";

import type { ReactNode } from "react";
import { FiDownload } from "@react-icons/all-files/fi/FiDownload";
import type { DownloadItem, DownloadsDocument, SiteConfig } from "@/entities/docs";
import { resolveDownloadsLabels, type DownloadsLabels } from "../../model/downloads-labels";
import { useFileDownload } from "../../model/use-file-download";
import { Card, CardButtonContent, CardListContainer, cardButtonProps, type CardListFrameProps } from "./card-list";
import styles from "./card-list.module.css";

type FileDownloader = (url: string, fileName: string) => Promise<boolean>;

interface DownloadsContainerProps extends CardListFrameProps {
  document: DownloadsDocument | undefined;
  langmenu?: SiteConfig["langmenu"];
  /** Fetches and saves a file; replaced in tests, where nothing is really downloaded. */
  downloader?: FileDownloader;
}

interface DownloadCardProps {
  item: DownloadItem;
  labels: DownloadsLabels;
  isDarkMode: boolean;
  downloader?: FileDownloader;
  /** What the page that hosts the documentation puts inside the card. */
  controls: ReactNode;
}

/** One file: what is said about it and the button that downloads it. */
function DownloadCard({ item, labels, isDarkMode, downloader, controls }: Readonly<DownloadCardProps>) {
  const download = useFileDownload(item.url, item.fileName, downloader);
  const { button } = item;
  const busy = download.status === "downloading";
  const detail = (
    <>
      <span className={styles.detailName} data-testid="download-file-name">{item.fileName}</span>
      {item.size && <span className={styles.size} data-testid="download-size">{item.size}</span>}
    </>
  );
  return (
    <Card title={item.title} description={item.description} detail={detail} controls={controls} testId="download-item">
      <button type="button" {...cardButtonProps(button, isDarkMode)} onClick={() => void download.start()} disabled={busy} aria-busy={busy} data-testid="download-button">
        <CardButtonContent button={button} label={busy ? labels.downloading : button.label ?? labels.download} fallbackIcon={<FiDownload aria-hidden />} />
      </button>
      <output className={styles.status} aria-live="polite" data-testid="download-status">{download.status === "failed" ? labels.failed : ""}</output>
    </Card>
  );
}

/** A downloads route: a title, a description and one card for each file, with a button that saves it. */
export function DownloadsContainer({ document, langmenu, downloader, ...frame }: Readonly<DownloadsContainerProps>) {
  const labels = resolveDownloadsLabels(langmenu, frame.language);
  const isDarkMode = frame.isDarkMode ?? false;
  return (
    <CardListContainer
      frame={frame}
      document={document}
      labels={labels}
      type="downloads"
      itemKey={(item) => `${item.url}|${item.fileName}`}
      itemName={(item) => item.title ?? item.fileName}
      renderItem={(item, controls) => <DownloadCard item={item} labels={labels} isDarkMode={isDarkMode} downloader={downloader} controls={controls} />}
    />
  );
}
