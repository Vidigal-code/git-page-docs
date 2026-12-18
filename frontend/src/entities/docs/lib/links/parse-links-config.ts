import type { CardButton } from "../../model/types/card-button";
import { LINK_TARGETS, type LinkItem, type LinkTarget } from "../../model/types/links";
import { CardListReader, unreadableCardList, type ParsedCardList } from "../config/card-list-reader";
import { isRecord, type ConfigRecord } from "../config/config-value-reader";
import { WEB_ADDRESS } from "../config/read-config-file";

export const DEFAULT_LINK_TARGET: LinkTarget = "newTab";

export type ParsedLinksConfig = ParsedCardList<LinkItem>;

const ITEMS_WORDING = { listOf: "the links", plural: "links" } as const;

/** Reads a links configuration: the values every list of cards has, and where each link leads and opens. */
class LinksReader extends CardListReader {
  /** Where a link opens: what `record` says, or else `fallback`. */
  target(record: ConfigRecord, fallback: LinkTarget, name: string): LinkTarget {
    return this.choice(record, "target", LINK_TARGETS, fallback, name);
  }

  link(entry: ConfigRecord, name: string, defaults: { button: CardButton; target: LinkTarget }): LinkItem | undefined {
    const url = this.text(entry, "url", `${name}.url`);
    if (!url) {
      this.issues.push(`"${name}.url" is required: the address the link leads to`);
      return undefined;
    }
    // Only an http or https address is a link a reader can follow, so a configuration never runs a script.
    if (!WEB_ADDRESS.test(url) || !URL.canParse(url)) {
      this.issues.push(`"${name}.url" must be an http or https address`);
      return undefined;
    }
    return {
      url,
      target: this.target(entry, defaults.target, `${name}.target`),
      button: this.button(entry, `${name}.button`, defaults.button),
      ...this.texts(entry, ["title", "description"], name),
    };
  }
}

/** Reads a links configuration. Every problem is reported and what is valid is kept. */
export function parseLinksConfig(raw: unknown): ParsedLinksConfig {
  if (!isRecord(raw)) return unreadableCardList();
  const reader = new LinksReader();
  // The target of the configuration is the default of every link; each link changes it when it needs.
  const target = reader.target(raw, DEFAULT_LINK_TARGET, "target");
  return reader.cardList(raw, (button) => reader.items(raw, ITEMS_WORDING, (entry, name) => reader.link(entry, name, { button, target })));
}
