import type { ContentTypeRouteConfig, LoadedContentBlock, LoadedPage, PageContentBlockConfig, PathToPageEntry } from "./types";
import { getPageCompositions } from "../lib/validate-page-compositions";
import { validBackToTopOptions } from "../lib/back-to-top/resolve-container-back-to-top";

interface PageCompositionInput {
  pages: LoadedPage[];
  pathToPageMap: Record<string, PathToPageEntry>;
  definitions: unknown;
}

interface ComposedPages {
  pages: LoadedPage[];
  pathToPageMap: Record<string, PathToPageEntry>;
}

function resolveBlock(block: PageContentBlockConfig, page: LoadedPage | undefined): LoadedContentBlock | undefined {
  const source = page?.[block.type];
  if (!source) return undefined;
  const config: ContentTypeRouteConfig = source.config;
  const content = block.backToTop
    ? { ...source, config: { ...config, backToTop: { ...config.backToTop, ...validBackToTopOptions(block.backToTop) } } }
    : source;
  return { id: block.id, type: block.type, content } as LoadedContentBlock;
}

export function composePages(input: PageCompositionInput): ComposedPages {
  const definitions = getPageCompositions(input.definitions);
  if (definitions.length === 0) return { pages: input.pages, pathToPageMap: input.pathToPageMap };
  const routePages = new Map(input.pages.map((page) => [page.id, page]));
  const compositions = definitions.filter((definition) => !routePages.has(definition.id)).map((definition): LoadedPage => ({
    id: definition.id,
    authorization: definition.authorization,
    blocks: definition.blocks.flatMap((block) => {
      const resolved = resolveBlock(block, routePages.get(block.routeId));
      return resolved ? [resolved] : [];
    }),
  }));
  const pages = [...input.pages, ...compositions].sort((left, right) => left.id - right.id);
  const indexes = new Map(pages.map((page, index) => [page.id, index]));
  const pathToPageMap: Record<string, PathToPageEntry> = {};
  for (const [path, entry] of Object.entries(input.pathToPageMap)) {
    const originalPage = input.pages[entry.pageIndex];
    const pageIndex = originalPage ? indexes.get(originalPage.id) : undefined;
    if (pageIndex !== undefined) pathToPageMap[path] = { ...entry, pageIndex };
  }
  for (const page of compositions) {
    const pageIndex = indexes.get(page.id);
    if (pageIndex !== undefined) pathToPageMap[`page:${page.id}`] = { pageIndex, contentType: page.blocks?.[0]?.type ?? "md" };
  }
  return { pages, pathToPageMap };
}
