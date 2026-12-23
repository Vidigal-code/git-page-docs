import matter from "gray-matter";
import { rememberByText } from "@/shared/lib/remember-by-text";
import { renderMarkdownBody } from "./markdown-body";

/**
 * How much Markdown, in characters, is kept rendered. A documentation read
 * again after one of its files changed, as the page that edits it does at
 * every change, renders that file alone.
 */
const REMEMBERED_MARKDOWN_CHARS = 8_000_000;

/** Given options of its own, the reader of the front matter keeps none of the texts it reads: left to itself it keeps every one, with no limit. */
const FRONT_MATTER_OPTIONS = {};

function render(markdown: string): string {
  const parsed = matter(markdown.replace(/^\uFEFF/, ""), FRONT_MATTER_OPTIONS);
  return renderMarkdownBody(parsed.content);
}

/** The HTML of a Markdown text, without its front matter. */
export const markdownToHtml: (markdown: string) => string = rememberByText(render, REMEMBERED_MARKDOWN_CHARS);
