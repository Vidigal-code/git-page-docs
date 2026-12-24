/**
 * The Markdown renderer, in an entry of its own: a page built ahead of time is
 * already rendered, so only what renders Markdown in the browser asks for it.
 */
export { REMEMBERED_MARKDOWN_CHARS, markdownBody, markdownToHtml } from "./api/utils/markdown";
export { createMarkedRenderer, renderMarkdownBody, type MarkdownMarks } from "./api/utils/markdown-body";
export { prepareMarkdownGuide } from "./lib/markdown/prepare-markdown-guide";
