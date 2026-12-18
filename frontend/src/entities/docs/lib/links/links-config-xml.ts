import type { XmlElement } from "@gitpagedocs/tools/config-format";
import { cardListFromXml } from "../config/card-list-xml";

const ITEM_TEXT_KEYS = ["title", "description", "url", "target"] as const;
const ROOT_TEXT_KEYS = ["target"] as const;

/** The configuration an `.xml` file describes: `target` on the root or on an `<item>` says where the links open. */
export function linksConfigFromXml(root: XmlElement): Record<string, unknown> {
  return cardListFromXml(root, ITEM_TEXT_KEYS, ROOT_TEXT_KEYS);
}
