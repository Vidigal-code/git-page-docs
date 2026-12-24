import { decodeHTMLAttribute } from "entities/decode";
import { escapeAttribute } from "entities/escape";
import { withAttribute, withOpeningTags } from "./html-tags";
import { withLinkAddresses } from "./link-addresses";

const HEADING_NAME = /^h[1-6]$/;
const ID_ATTRIBUTE = /\sid\s*=\s*(["'])([^"']*)\1/i;

export function scopeMarkdownId(id: string, instanceId: string): string {
  return `${encodeURIComponent(instanceId)}--${id}`;
}

function fragmentId(href: string): string | undefined {
  if (!href.startsWith("#")) return undefined;
  try {
    return decodeURIComponent(href.slice(1));
  } catch {
    return undefined;
  }
}

/** Scopes headings and selected guide targets without changing Markdown sources or external links. */
export function scopeMarkdownHtml(html: string, instanceId: string, guideIds: readonly string[] = []): string {
  const targets = new Set(guideIds);
  const headingIds = new Map<string, string>();
  const scoped = withOpeningTags(html, (tag, name) => {
    const attribute = ID_ATTRIBUTE.exec(tag);
    if (!attribute) return tag;
    const id = decodeHTMLAttribute(attribute[2]);
    if (!HEADING_NAME.test(name) && !targets.has(id)) return tag;
    const scopedId = scopeMarkdownId(id, instanceId);
    headingIds.set(id, scopedId);
    return withAttribute(tag, attribute[0], ` id="${escapeAttribute(scopedId)}"`);
  });
  return withLinkAddresses(scoped, (address) => {
    const id = fragmentId(address);
    const scopedId = id === undefined ? undefined : headingIds.get(id);
    return scopedId && `#${encodeURIComponent(scopedId)}`;
  });
}
