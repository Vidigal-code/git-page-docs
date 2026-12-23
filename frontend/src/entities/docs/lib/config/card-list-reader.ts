import { CARD_BUTTON_WIDTHS, type CardButton, type CardButtonWidth } from "../../model/types/card-button";
import { ConfigValueReader, type ConfigRecord } from "./config-value-reader";

export const MAX_CARD_COLUMNS = 4;
export const DEFAULT_CARD_PAGE_SIZE = 4;
export const MAX_CARD_ITEMS = 100;
export const DEFAULT_CARD_BUTTON: CardButton = { iconVisible: true, width: "full" };

/** How a list names what it holds in the problems it reports: "the files to download", "files". */
export interface CardItemsWording {
  /** What the list is, after "the list of". */
  listOf: string;
  /** What is kept when the list is too long. */
  plural: string;
}

/** What a list of cards says about itself, before its cards are resolved. */
export interface ParsedCardList<T> {
  title?: string;
  description?: string;
  /** Absent to let the number of cards decide. */
  columns?: number;
  pageSize: number;
  items: T[];
  /** Where each card is in the list as it is written, from 0; absent while every card is where it is written. */
  places?: number[];
  issues: string[];
}

/** The places of the cards of a list, said only when an entry was left out: until then each card is where it is written. */
export function placesLeft(places: readonly number[]): number[] | undefined {
  return places.every((place, index) => place === index) ? undefined : [...places];
}

/** Reads a list of cards: the values every configuration has, the button and the cards. */
export class CardListReader extends ConfigValueReader {
  /** Where each card that was read is in the list as it is written. */
  private places: number[] = [];

  /** The button under `record.button`: what it leaves out comes from `defaults`. */
  button(record: ConfigRecord, name: string, defaults: CardButton): CardButton {
    if (record.button === undefined) return defaults;
    const value = this.object(record.button, name);
    if (!value) return defaults;
    return {
      ...defaults,
      iconVisible: this.flag(value, "iconVisible", defaults.iconVisible, `${name}.iconVisible`),
      width: this.choice<CardButtonWidth>(value, "width", CARD_BUTTON_WIDTHS, defaults.width, `${name}.width`),
      ...this.texts(value, ["label", "icon", "css", "darkCss", "lightCss"], name),
    };
  }

  /** The cards under `items`, each read by `read`; one that cannot be used is left out, with its problem reported. */
  items<T>(record: ConfigRecord, wording: CardItemsWording, read: (entry: ConfigRecord, name: string) => T | undefined): T[] {
    const value = record.items;
    if (value === undefined) {
      this.issues.push(`"items" is required: the list of ${wording.listOf}`);
      return [];
    }
    if (!Array.isArray(value)) {
      this.issues.push('"items" must be a list');
      return [];
    }
    if (value.length > MAX_CARD_ITEMS) this.issues.push(`"items" keeps its first ${MAX_CARD_ITEMS} ${wording.plural}`);
    const kept = value.slice(0, MAX_CARD_ITEMS).flatMap((entry, place) => {
      const name = `items[${place}]`;
      const record = this.object(entry, name);
      const item = record && read(record, name);
      return item === undefined ? [] : [{ item, place }];
    });
    this.places = kept.map(({ place }) => place);
    return kept.map(({ item }) => item);
  }

  /** The list with its title, description, columns and page size, and the cards `readItems` gives. */
  cardList<T>(raw: ConfigRecord, readItems: (defaults: CardButton) => T[]): ParsedCardList<T> {
    // The button of the configuration is the default of every card; each card changes what it needs.
    const defaults = this.button(raw, "button", DEFAULT_CARD_BUTTON);
    const columns = this.count(raw, "columns", MAX_CARD_COLUMNS);
    const pageSize = this.count(raw, "pageSize", MAX_CARD_ITEMS) ?? DEFAULT_CARD_PAGE_SIZE;
    const list: ParsedCardList<T> = { pageSize, items: readItems(defaults), issues: this.issues };
    if (columns) list.columns = columns;
    const places = placesLeft(this.places);
    if (places) list.places = places;
    const title = this.text(raw, "title");
    const description = this.text(raw, "description");
    if (title) list.title = title;
    if (description) list.description = description;
    return list;
  }
}

/** The list of a configuration that is not an object. */
export function unreadableCardList<T>(): ParsedCardList<T> {
  return { pageSize: DEFAULT_CARD_PAGE_SIZE, items: [], issues: ["the configuration must be an object"] };
}

/**
 * Cards in one row for a number of them, when the configuration does not say:
 * the rows and the columns stay close to a square (2 for 2 to 4 cards, 3 for 5 to 9, 4 beyond).
 */
export function resolveCardColumns(cardCount: number): number {
  return Math.min(MAX_CARD_COLUMNS, Math.max(1, Math.ceil(Math.sqrt(cardCount))));
}
