import matter from "gray-matter";
import { rememberByText } from "@/shared/lib/remember-by-text";
import { renderMarkdownBody } from "./markdown-body";

/**
 * How much Markdown, in characters, is kept rendered. A documentation read
 * again after one of its files changed, as the page that edits it does at
 * every change, renders that file alone.
 */
export const REMEMBERED_MARKDOWN_CHARS = 8_000_000;

const FRONT_MATTER_MARK = "---";
/**
 * Given options of its own, the reader of the front matter keeps none of the
 * texts it reads: left to itself it keeps every one, with no limit. Left to
 * itself it also runs a front matter that is written as a program, and a text
 * may be of anybody: a program is left out of the text and never run.
 */
const FRONT_MATTER_OPTIONS = { engines: { javascript: () => ({}) } };

/** What a Markdown text says after its front matter, whose reader copies the whole text: one that has none is not handed to it. */
export function markdownBody(markdown: string): string {
  const text = markdown.replace(/^\uFEFF+/, "");
  return text.startsWith(FRONT_MATTER_MARK) ? matter(text, FRONT_MATTER_OPTIONS).content : text;
}

const render = (markdown: string): string => renderMarkdownBody(markdownBody(markdown));

/** The HTML of a Markdown text, without its front matter. */
export const markdownToHtml: (markdown: string) => string = rememberByText(render, REMEMBERED_MARKDOWN_CHARS);
