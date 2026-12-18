import type { CardButton, CardButtonWidth, CardListDocument } from "./card-button";

/** How wide a download button is inside its card. */
export { CARD_BUTTON_WIDTHS as DOWNLOAD_BUTTON_WIDTHS } from "./card-button";
export type DownloadButtonWidth = CardButtonWidth;
/** The button of a download, as its author set it; what is absent takes the default of the viewer. */
export type DownloadButton = CardButton;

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
export type DownloadsDocument = CardListDocument<DownloadItem>;
