/** Elements whose content a person never reads on the page. */
const UNREAD_ELEMENTS: ReadonlySet<string> = new Set(["script", "style", "noscript", "template"]);
const COMMENT_START = "<!--";
const COMMENT_END = "-->";
const TAG_END = ">";
const ELEMENT_NAME = /^<([a-z][a-z0-9-]*)/i;

const NAMED_CHARACTERS: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const DECIMAL = 10;
const HEXADECIMAL = 16;
const LAST_CODE_POINT = 0x10ffff;

/** Where the first `mark` from `from` on ends; the end of the page when there is none. */
function positionAfter(html: string, mark: string, from: number): number {
  const found = html.indexOf(mark, from);
  return found === -1 ? html.length : found + mark.length;
}

/** Where an element that was opened before `from` ends, closing tag included. */
function endOfElement(html: string, name: string, from: number): number {
  const closing = new RegExp(String.raw`</${name}(?=[\s/>])`, "gi");
  closing.lastIndex = from;
  const found = closing.exec(html);
  return found ? positionAfter(html, TAG_END, found.index) : html.length;
}

/** Where the markup that starts at `start` ends: a comment, a tag, or a whole element nobody reads. */
function endOfMarkup(html: string, start: number): number {
  if (html.startsWith(COMMENT_START, start)) return positionAfter(html, COMMENT_END, start);
  const end = positionAfter(html, TAG_END, start);
  const name = ELEMENT_NAME.exec(html.slice(start, end))?.[1].toLowerCase();
  return name && UNREAD_ELEMENTS.has(name) ? endOfElement(html, name, end) : end;
}

/**
 * What is written between the markup of a page. The page is read once from
 * its start to its end, whatever it holds: markup that is never closed takes
 * the rest of it, as it does in a browser.
 */
function textBetweenMarkup(html: string): string[] {
  const markup = /<[a-z/!?]/gi;
  const pieces: string[] = [];
  let position = 0;
  while (position < html.length) {
    markup.lastIndex = position;
    const start = markup.exec(html)?.index ?? html.length;
    pieces.push(html.slice(position, start));
    position = endOfMarkup(html, start);
  }
  return pieces;
}

function numberedCharacter(digits: string, base: number): string | undefined {
  const code = Number.parseInt(digits, base);
  return code <= LAST_CODE_POINT ? String.fromCodePoint(code) : undefined;
}

function decodeCharacters(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (written, name: string) => {
    const reference = name.toLowerCase();
    if (reference.startsWith("#x")) return numberedCharacter(reference.slice(2), HEXADECIMAL) ?? written;
    if (reference.startsWith("#")) return numberedCharacter(reference.slice(1), DECIMAL) ?? written;
    return NAMED_CHARACTERS[reference] ?? written;
  });
}

/** The text a person reads on a page: no scripts, styles or tags, one line per piece of text. */
export function htmlToText(html: string): string {
  return decodeCharacters(textBetweenMarkup(html).join("\n"))
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}
