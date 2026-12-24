/** A tag that opens an element, whole: what an attribute says in quotes is of that attribute, also when it reads as a tag. */
const OPENING_TAG = /<([a-z][a-z0-9]*)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;

/** The HTML of a text with each tag that opens an element as `change` writes it. Everything else of the text stays as it is. */
export function withOpeningTags(html: string, change: (tag: string, name: string) => string): string {
  return html.replace(OPENING_TAG, (tag: string, name: string) => change(tag, name.toLowerCase()));
}

/**
 * A tag with another attribute in the place of one it has. What a document
 * says is put there letter by letter: in a replacement that is a text, a `$`
 * of the document would bring back a part of the tag, quotes included.
 */
export const withAttribute = (tag: string, before: string, after: string): string => tag.replace(before, () => after);
