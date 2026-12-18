import type { XmlElement } from "@gitpagedocs/tools/config-format";
import { booleanOf, child, childrenOf, numberOf, textsOf, valueOf, withDefined } from "./xml-values";

const ROOT_TEXT_KEYS = ["title", "description"] as const;
const BUTTON_TEXT_KEYS = ["label", "icon", "width", "css", "darkCss", "lightCss"] as const;

function buttonOf(button: XmlElement | undefined): Record<string, unknown> | undefined {
  return button && withDefined({ ...textsOf(button, BUTTON_TEXT_KEYS), iconVisible: booleanOf(valueOf(button, "iconVisible")) });
}

/**
 * The list of cards an `.xml` file describes, with the same keys as the `.json`
 * one: every text key is a child element or an attribute, `<button>` holds the
 * button of all cards or of one, and each `<item>` is one card. `itemTextKeys`
 * are the texts of a card, and `rootTextKeys` the ones of the list besides its
 * title and description.
 */
export function cardListFromXml(root: XmlElement, itemTextKeys: readonly string[], rootTextKeys: readonly string[] = []): Record<string, unknown> {
  return withDefined({
    ...textsOf(root, [...ROOT_TEXT_KEYS, ...rootTextKeys]),
    columns: numberOf(valueOf(root, "columns")),
    pageSize: numberOf(valueOf(root, "pageSize")),
    button: buttonOf(child(root, "button")),
    items: childrenOf(root, "item").map((item) => withDefined({ ...textsOf(item, itemTextKeys), button: buttonOf(child(item, "button")) })),
  });
}
