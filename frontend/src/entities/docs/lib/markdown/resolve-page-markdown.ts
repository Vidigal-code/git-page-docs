import type { ContentTypeRouteConfig, DocsContent, LanguageCode, LoadedMdContent, LoadedPage, RouteAuthorizationConfig } from "../../model/types";
import { scopeMarkdownHtml } from "./scope-markdown-html";

/** How a text that surely says something begins. What may draw nothing begins with its front matter, a tag or a remark, or the address of a link. */
const SAYS_SOMETHING = /^\s*(?!---)[^\s<[]/;

export interface MarkdownRenderInput {
  html: string;
  config: ContentTypeRouteConfig;
  instanceId?: string;
}

export interface MarkdownResolutionOptions {
  legacyDocs: readonly DocsContent[] | undefined;
  pageIndex: number;
  language: LanguageCode;
  canAccessRoute?: (authorization: RouteAuthorizationConfig | undefined) => boolean;
  render?: (input: MarkdownRenderInput) => string;
}

function canReadRoute(authorization: RouteAuthorizationConfig | undefined, options: MarkdownResolutionOptions): boolean {
  return options.canAccessRoute?.(authorization) ?? (!authorization || authorization.enabled === false);
}

interface MarkdownPart {
  content: LoadedMdContent;
  instanceId?: string;
}

function readableMarkdownParts(page: LoadedPage, options: MarkdownResolutionOptions): MarkdownPart[] {
  if (!page.blocks) return page.md ? [{ content: page.md }] : [];
  if (!canReadRoute(page.authorization, options)) return [];
  return page.blocks.flatMap((block): MarkdownPart[] => {
    const config: ContentTypeRouteConfig = block.content.config;
    if (block.type !== "md" || !canReadRoute(config.authorization, options)) return [];
    return [{ content: block.content, instanceId: `focus-${page.id}-${block.id}` }];
  });
}

/** Whether a text has a file of its own in a language and, where the loader says what it read, something is written in it. */
function isTranslated({ config, sourceByLanguage: sources }: LoadedMdContent, language: LanguageCode): boolean {
  if (!config.path?.[language]?.trim()) return false;
  if (sources === undefined) return true;
  const source = sources[language];
  return Object.hasOwn(sources, language) && typeof source === "string" && hasMarkdownDocument(source);
}

function translatedMarkdown(content: LoadedMdContent, language: LanguageCode): string {
  return isTranslated(content, language) ? content.markdownByLanguage[language] ?? "" : "";
}

function isWritten(content: LoadedMdContent, language: LanguageCode): boolean {
  if (!isTranslated(content, language)) return false;
  return SAYS_SOMETHING.test(content.sourceByLanguage?.[language] ?? "") || hasMarkdownDocument(content.markdownByLanguage[language] ?? "");
}

/**
 * Whether a page has something to read in the requested language. The source
 * of its text tells it nearly always, so that a list of the pages that have a
 * text draws none of them.
 */
export function isPageWritten(page: LoadedPage | undefined, options: MarkdownResolutionOptions): boolean {
  const { legacyDocs, pageIndex, language } = options;
  if (!page) return hasMarkdownDocument(legacyDocs?.[pageIndex]?.markdownByLanguage[language] ?? "");
  return readableMarkdownParts(page, options).some(({ content }) => isWritten(content, language));
}

/**
 * Markdown HTML for a page in the requested language, falling back to the
 * legacy flat `docs` array for configs generated before the page structure.
 *
 * Returns an empty string when the page carries no markdown for the language —
 * a source-viewer, video or audio-only route, or a document that is not
 * translated yet. Absence is reported as emptiness rather than placeholder
 * copy so callers can hide markdown-only affordances instead of rendering a
 * "not found" body.
 */
export function resolvePageMarkdownHtml(
  page: LoadedPage | undefined,
  options: MarkdownResolutionOptions,
): string {
  const { legacyDocs, pageIndex, language } = options;
  if (!page) return legacyDocs?.[pageIndex]?.markdownByLanguage[language] ?? "";
  return readableMarkdownParts(page, options).map(({ content, instanceId }) => {
    const html = translatedMarkdown(content, language);
    if (options.render && hasMarkdownDocument(html)) return options.render({ html, config: content.config, instanceId });
    return instanceId ? scopeMarkdownHtml(html, instanceId) : html;
  }).filter(hasMarkdownDocument).join("\n");
}

/** Original sources for the authorized Markdown blocks, in the same reading order as the rendered page. */
export function resolvePageMarkdownSource(page: LoadedPage | undefined, options: MarkdownResolutionOptions): string | undefined {
  if (!page) return undefined;
  return readableMarkdownParts(page, options)
    .filter(({ content }) => hasMarkdownDocument(translatedMarkdown(content, options.language)))
    .map(({ content }) => content.sourceByLanguage?.[options.language])
    .filter((source): source is string => Boolean(source))
    .join("\n\n") || undefined;
}

/** Whether a page has a readable markdown document in the requested language. */
export function hasMarkdownDocument(markdownHtml: string): boolean {
  return markdownHtml.trim().length > 0;
}
