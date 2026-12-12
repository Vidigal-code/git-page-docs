import type { XmlElement } from "@gitpagedocs/tools/config-format";
import { booleanOf, child, childrenOf, numberOf, textsOf, valueOf, withDefined } from "../config/xml-values";

const ROOT_TEXT_KEYS = ["title", "description"] as const;
const ITEM_TEXT_KEYS = ["title", "description", "size", "file", "url", "fileName"] as const;
const BUTTON_TEXT_KEYS = ["label", "icon", "width", "css", "darkCss", "lightCss"] as const;
function buttonOf(button: XmlElement | undefined): Record<string, unknown> | undefined {
  return button && withDefined({ ...textsOf(button, BUTTON_TEXT_KEYS), iconVisible: booleanOf(valueOf(button, "iconVisible")) });
}

function itemOf(item: XmlElement): Record<string, unknown> {
  return withDefined({ ...textsOf(item, ITEM_TEXT_KEYS), button: buttonOf(child(item, "button")) });
}

/**
 * The configuration an `.xml` file describes, with the same keys as the `.json`
 * one: every text key is a child element or an attribute, `<button>` holds the
 * button of all files or of one, and each `<item>` is one file.
 */
export function downloadsConfigFromXml(root: XmlElement): Record<string, unknown> {
  return withDefined({
    ...textsOf(root, ROOT_TEXT_KEYS),
    columns: numberOf(valueOf(root, "columns")),
    pageSize: numberOf(valueOf(root, "pageSize")),
    button: buttonOf(child(root, "button")),
    items: childrenOf(root, "item").map(itemOf),
  });
}
