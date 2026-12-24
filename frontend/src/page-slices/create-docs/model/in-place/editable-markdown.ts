import { Renderer, type MarkedExtension, type Token } from "marked";
import { REMEMBERED_MARKDOWN_CHARS, createMarkedRenderer, markdownBody } from "@/entities/docs/markdown";
import { rememberByText } from "@/shared/lib/remember-by-text";
import { outlineOf, type Block, type MarkdownOutline } from "./markdown-outline";

/** A Markdown document as the studio draws it, and where the document writes each text that is drawn. */
export interface EditableMarkdown {
  /** The HTML of the site, where each text says its place in `blocks` and each part of a text that is written with marks says how. */
  html: string;
  /** The places they say are the ones of the document with plain ends of line. */
  blocks: readonly Block[];
}

/** A document with the ends of line the places of its blocks are told in. */
export const withPlainLines = (markdown: string): string => markdown.replaceAll("\r\n", "\n");

const BYTE_ORDER_MARK = "\uFEFF";

const standard = Renderer.prototype;

/** The first tag of a piece of HTML with one more attribute. */
const withAttribute = (html: string, name: string, value: string): string => html.replace(/^ {0,3}<[a-z][a-z0-9-]*/i, tag => `${tag} ${name}="${value}"`);

/** Marks each text with its place among the blocks of the document, and each part of one that has marks of its own with how it is written. */
function markingExtension(key: string, readOutline: (tokens: Token[]) => MarkdownOutline): MarkedExtension {
  let places: MarkdownOutline["places"] = new Map();
  const inPlace = (token: object, html: string): string => {
    const place = places.get(token);
    return place === undefined ? html : withAttribute(html, "data-block", `${key}${place}`);
  };
  const asWritten = ({ raw }: { raw: string }, html: string): string => withAttribute(html, "data-raw", key + encodeURIComponent(raw));
  // The page may draw another address than the one that is written.
  const withAddress = ({ href, raw }: { href: string; raw: string }, html: string): string => withAttribute(asWritten({ raw }, html), "data-address", key + encodeURIComponent(href));
  return {
    hooks: {
      processAllTokens(tokens) {
        ({ places } = readOutline(tokens));
        return tokens;
      },
    },
    renderer: {
      // The heading gets its id where every heading that has none does.
      heading(token) {
        return inPlace(token, `<h${token.depth}>${this.parser.parseInline(token.tokens)}</h${token.depth}>\n`);
      },
      paragraph(token) {
        return inPlace(token, standard.paragraph.call(this, token));
      },
      code(token) {
        return inPlace(token, standard.code.call(this, token));
      },
      tablecell(token) {
        return inPlace(token, standard.tablecell.call(this, token));
      },
      hr(token) {
        return inPlace(token, standard.hr.call(this, token));
      },
      // What an item of a list says has no element of its own beside the lists under it.
      text(token) {
        const html = standard.text.call(this, token);
        return places.has(token) ? inPlace(token, `<span>${html}</span>`) : html;
      },
      strong(token) {
        return asWritten(token, standard.strong.call(this, token));
      },
      em(token) {
        return asWritten(token, standard.em.call(this, token));
      },
      del(token) {
        return asWritten(token, standard.del.call(this, token));
      },
      codespan(token) {
        return asWritten(token, standard.codespan.call(this, token));
      },
      link(token) {
        return withAddress(token, standard.link.call(this, token));
      },
      image(token) {
        return withAddress(token, standard.image.call(this, token));
      },
      br(token) {
        return asWritten(token, standard.br.call(this, token));
      },
      html(token) {
        const html = standard.html.call(this, token);
        if (token.block) return inPlace(token, html);
        // A remark inside a line is drawn as nothing, in a place that keeps it.
        return html.startsWith("<!--") ? asWritten(token, "<span></span>") : asWritten(token, html);
      },
    },
  };
}

/** Where the text of a document begins, after its front matter. */
function bodyStart(markdown: string): { body: string; start: number } {
  const body = markdownBody(markdown);
  const start = markdown.length - body.length;
  return { body, start: markdown.startsWith(BYTE_ORDER_MARK) ? Math.max(start, 1) : start };
}

function createReader(): (markdown: string) => EditableMarkdown {
  let document = "";
  let start = 0;
  let outline: MarkdownOutline = { blocks: [], places: new Map() };
  const render = createMarkedRenderer({
    attributes: ["dataBlock", "dataRaw", "dataAddress"],
    extension: key => markingExtension(key, (tokens) => {
      outline = outlineOf(tokens, document, start);
      return outline;
    }),
  });
  return (markdown) => {
    document = withPlainLines(markdown);
    const { body, start: from } = bodyStart(document);
    start = from;
    const html = render(body);
    return { html, blocks: outline.blocks };
  };
}

/**
 * A Markdown document read to be written where it is drawn. Every text of a
 * documentation is asked for at each change of it: as where the site renders
 * them, only the one that changed is read again.
 */
export const editableMarkdown: (markdown: string) => EditableMarkdown = rememberByText(createReader(), REMEMBERED_MARKDOWN_CHARS);
