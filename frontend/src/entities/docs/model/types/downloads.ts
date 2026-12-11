/** How wide a download button is inside its card. */
export const DOWNLOAD_BUTTON_WIDTHS = ["auto", "full"] as const;
export type DownloadButtonWidth = (typeof DOWNLOAD_BUTTON_WIDTHS)[number];

/** The button of a download, as its author set it; what is absent takes the default of the viewer. */
export interface DownloadButton {
  /** Text of the button; absent to use the text of the language menu. */
  label?: string;
  /** Tag of a React icon (`FiDownload`); absent to use the default icon. */
  icon?: string;
  iconVisible: boolean;
  width: DownloadButtonWidth;
  /** CSS declarations applied to the button, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
}

/** One file to download, with what is said about it. */
export interface DownloadItem {
  title?: string;
  description?: string;
  /** Size as the author wrote it ("2 MB"); shown beside the name of the file. */
  size?: string;
  /** Address the file is fetched from; empty when it could not be resolved. */
  url: string;
  /** Name the file is saved with. */
  fileName: string;
  button: DownloadButton;
}

/** The downloads of one route, ready for the container. */
export interface DownloadsDocument {
  title?: string;
  description?: string;
  /** Most cards in one row on a wide screen; a narrow screen always shows one. */
  columns: number;
  /** Most cards shown at once on a narrow screen; the others are on the next pages. */
  pageSize: number;
  items: DownloadItem[];
  /** Problems found while reading the configuration; shown to the reader instead of being dropped. */
  issues: string[];
}
