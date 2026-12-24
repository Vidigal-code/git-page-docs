import { decodeHTMLAttribute } from "entities/decode";
import { escapeAttribute } from "entities/escape";
import { withAttribute, withOpeningTags } from "./html-tags";

const HREF_ATTRIBUTE = /\shref\s*=\s*(["'])([^"']*)\1/i;

/** The HTML of a text with another address in each link `addressOf` has one for. Everything else of the text stays as it is. */
export function withLinkAddresses(html: string, addressOf: (address: string) => string | undefined): string {
  return withOpeningTags(html, (tag, name) => {
    const attribute = name === "a" ? HREF_ATTRIBUTE.exec(tag) : null;
    const address = attribute ? addressOf(decodeHTMLAttribute(attribute[2])) : undefined;
    return attribute && address !== undefined ? withAttribute(tag, attribute[0], ` href="${escapeAttribute(address)}"`) : tag;
  });
}
