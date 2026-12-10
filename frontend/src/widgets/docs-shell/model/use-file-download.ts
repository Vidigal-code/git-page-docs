"use client";

import { useState } from "react";
import { downloadFile } from "@/shared/lib/download-file";

export type FileDownloadStatus = "idle" | "downloading" | "failed";

export interface FileDownload {
  status: FileDownloadStatus;
  start: () => Promise<void>;
}

type FileDownloader = (url: string, fileName: string) => Promise<boolean>;

/**
 * The download of one file. When the file cannot be fetched from the page, it
 * is opened in a new tab, where the browser saves it or shows it, and the
 * reader is told.
 */
export function useFileDownload(url: string, fileName: string, download: FileDownloader = downloadFile): FileDownload {
  const [status, setStatus] = useState<FileDownloadStatus>("idle");

  const start = async () => {
    setStatus("downloading");
    if (await download(url, fileName)) {
      setStatus("idle");
      return;
    }
    globalThis.open(url, "_blank", "noopener,noreferrer");
    setStatus("failed");
  };

  return { status, start };
}
