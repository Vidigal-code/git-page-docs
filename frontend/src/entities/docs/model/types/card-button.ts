/** How wide the button of a card is inside it. */
export const CARD_BUTTON_WIDTHS = ["auto", "full"] as const;
export type CardButtonWidth = (typeof CARD_BUTTON_WIDTHS)[number];

/** The button of a card, as its author set it; what is absent takes the default of the viewer. */
export interface CardButton {
  /** Text of the button; absent to use the text of the language menu. */
  label?: string;
  /** Tag of a React icon (`FiDownload`); absent to use the default icon. */
  icon?: string;
  iconVisible: boolean;
  width: CardButtonWidth;
  /** CSS declarations applied to the button, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
}

/** What a list of cards says about itself, whatever its cards hold. */
export interface CardListDocument<T> {
  title?: string;
  description?: string;
  /** Most cards in one row on a wide screen; a narrow screen always shows one. */
  columns: number;
  /** Most cards shown at once on a narrow screen; the others are on the next pages. */
  pageSize: number;
  items: T[];
  /** Where each card is in the list as its file writes it, from 0; absent while every card is where it is written, which an entry left out ends. */
  places?: number[];
  /** Problems found while reading the configuration; shown to the reader instead of being dropped. */
  issues: string[];
}
