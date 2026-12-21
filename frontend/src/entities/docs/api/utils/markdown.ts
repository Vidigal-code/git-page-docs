import matter from "gray-matter";
import { renderMarkdownBody } from "./markdown-body";

export function markdownToHtml(markdown: string): string {
  const parsed = matter(markdown.replace(/^\uFEFF/, ""));
  return renderMarkdownBody(parsed.content);
}
