import type { XmlElement } from "@gitpagedocs/tools/config-format";
import { cardListFromXml } from "../config/card-list-xml";

const ITEM_TEXT_KEYS = ["title", "description", "size", "file", "url", "fileName"] as const;

/** The configuration an `.xml` file describes: each `<item>` is one file. */
export function downloadsConfigFromXml(root: XmlElement): Record<string, unknown> {
  return cardListFromXml(root, ITEM_TEXT_KEYS);
}
