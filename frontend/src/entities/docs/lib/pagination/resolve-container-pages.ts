import type { LoadedContentBlock, LoadedPage } from "../../model/types/content";
import type { ContainerPaginationItem, ContainerPaginationOptions } from "../../model/types/container-pagination";
import type { ContentTypeRouteConfig, PageBlockType, RouteAuthorizationConfig } from "../../model/types/config";

export interface ResolvedContainerItem {
  block: LoadedContentBlock;
  title: Record<string, string> | undefined;
}

export interface PaginatedContainer {
  key: string;
  ownerPageId: number;
  type: PageBlockType;
  index: number;
  items: ResolvedContainerItem[];
  options: ContainerPaginationOptions;
}

export interface ContainerPagesOptions {
  pages: LoadedPage[];
  positions: Readonly<Record<string, number>>;
  defaults?: ContainerPaginationOptions;
  canAccess: (authorization: RouteAuthorizationConfig | undefined) => boolean;
}

export interface ResolvedContainerPages {
  pages: LoadedPage[];
  containers: PaginatedContainer[];
  issues: string[];
}

export function getPageContentBlocks(page: LoadedPage): LoadedContentBlock[] {
  if (page.blocks) return page.blocks;
  const blocks: LoadedContentBlock[] = [];
  if (page.md) blocks.push({ id: "md", type: "md", content: page.md });
  if (page.html) blocks.push({ id: "html", type: "html", content: page.html });
  if (page.video) blocks.push({ id: "video", type: "video", content: page.video });
  if (page.audio) blocks.push({ id: "audio", type: "audio", content: page.audio });
  if (page.pdf) blocks.push({ id: "pdf", type: "pdf", content: page.pdf });
  if (page.mmd) blocks.push({ id: "mmd", type: "mmd", content: page.mmd });
  if (page.code) blocks.push({ id: "code", type: "code", content: page.code });
  if (page.downloads) blocks.push({ id: "downloads", type: "downloads", content: page.downloads });
  if (page.home) blocks.push({ id: "home", type: "home", content: page.home });
  if (page.links) blocks.push({ id: "links", type: "links", content: page.links });
  return blocks;
}

function isOptionalTranslation(value: unknown): boolean {
  return value === undefined || (value !== null && typeof value === "object" && !Array.isArray(value)
    && Object.values(value).every(text => typeof text === "string"));
}

function isPaginationItem(value: unknown): value is ContainerPaginationItem {
  return value !== null && typeof value === "object" && "routeId" in value && Number.isSafeInteger(value.routeId)
    && (!("title" in value) || isOptionalTranslation(value.title))
    && (!("description" in value) || isOptionalTranslation(value.description));
}

function resolveItem(owner: LoadedContentBlock, item: unknown, options: BlockResolutionOptions): { item?: ResolvedContainerItem; issue?: string } {
  if (!isPaginationItem(item)) return { issue: `${owner.type} pagination item requires an integer routeId and localized text` };
  const source = options.sources.get(`${owner.type}:${item.routeId}`);
  if (!source) return { issue: `${owner.type} route ${item.routeId} was not found` };
  const sourceConfig: ContentTypeRouteConfig = source.content.config;
  if (!options.canAccess(sourceConfig.authorization)) return {};
  const ownerConfig: ContentTypeRouteConfig = owner.content.config;
  // The file brings its own markers; the way back to the top belongs to the container, so it stays the one of the route that owns it.
  const config = {
    ...ownerConfig, ...sourceConfig,
    markdownMarkers: sourceConfig.markdownMarkers, backToTop: ownerConfig.backToTop,
    pagination: undefined, browseAll: false,
    ...item.title && { title: item.title }, ...item.description && { description: item.description },
  };
  return { item: { block: { ...source, content: { ...source.content, config } } as LoadedContentBlock, title: config.title } };
}

type PaginationInput = Omit<ContainerPagesOptions, "positions">;
type ContainerPageResolver = (positions: ContainerPagesOptions["positions"]) => ResolvedContainerPages;

interface BlockResolutionOptions extends Pick<PaginationInput, "defaults" | "canAccess"> {
  sources: ReadonlyMap<string, LoadedContentBlock>;
}

interface ContainerOwner {
  pageIndex: number;
  blockIndex: number;
  block: LoadedContentBlock;
}

interface ContainerResolution {
  container?: Omit<PaginatedContainer, "index">;
  issues: string[];
}

function resolveBlock(owner: LoadedContentBlock, ownerPageId: number, options: BlockResolutionOptions): ContainerResolution {
  const config: ContentTypeRouteConfig = owner.content.config;
  const pagination = config.pagination;
  if (!pagination || (pagination.enabled ?? options.defaults?.enabled) === false || !options.canAccess(config.authorization)) return { issues: [] };
  if (!Array.isArray(pagination.items)) return { issues: [`${owner.type} pagination.items must be an array`] };
  const items: ResolvedContainerItem[] = [];
  const issues: string[] = [];
  for (const entry of pagination.items) {
    const { item, issue } = resolveItem(owner, entry, options);
    if (item) items.push(item);
    if (issue) issues.push(issue);
  }
  if (!items.length) return { issues };
  const settings = {
    ...options.defaults, ...pagination,
    controls: { ...options.defaults?.controls, ...pagination.controls },
    icons: { ...options.defaults?.icons, ...pagination.icons },
    labels: { ...options.defaults?.labels, ...pagination.labels },
  };
  const key = `page-${ownerPageId}-${owner.id}`;
  return { container: { key, ownerPageId, type: owner.type, items, options: settings }, issues };
}

function indexBlocks({ pages, canAccess }: PaginationInput) {
  const sources = new Map<string, LoadedContentBlock>();
  const owners: ContainerOwner[] = [];
  pages.forEach((page, pageIndex) => {
    if (!canAccess(page.authorization)) return;
    getPageContentBlocks(page).forEach((block, blockIndex) => {
      const key = `${block.type}:${block.content.routeId}`;
      if (!sources.has(key)) sources.set(key, block);
      const config: ContentTypeRouteConfig = block.content.config;
      if (config.pagination) owners.push({ pageIndex, blockIndex, block });
    });
  });
  return { sources, owners };
}

export function createContainerPageResolver(input: PaginationInput): ContainerPageResolver {
  const { pages, defaults, canAccess } = input;
  const { sources, owners } = indexBlocks(input);
  const issues: string[] = [];
  const entries = owners.flatMap(({ pageIndex, blockIndex, block }) => {
    const result = resolveBlock(block, pages[pageIndex].id, { sources, defaults, canAccess });
    for (const issue of result.issues) issues.push(issue);
    return result.container ? [{ pageIndex, blockIndex, container: result.container }] : [];
  });

  return (positions) => {
    const selected = entries.length ? pages.slice() : pages;
    const containers = entries.map(({ pageIndex, blockIndex, container }) => {
      const position = positions[container.key] ?? 0;
      const index = Number.isSafeInteger(position) ? Math.min(Math.max(position, 0), container.items.length - 1) : 0;
      const block = container.items[index].block;
      const page = selected[pageIndex];
      if (page.blocks) {
        const blocks = page === pages[pageIndex] ? page.blocks.slice() : page.blocks;
        blocks[blockIndex] = { ...block, id: blocks[blockIndex].id };
        selected[pageIndex] = { ...page, blocks };
      } else {
        selected[pageIndex] = { ...page, [block.type]: block.content };
      }
      return { ...container, index };
    });
    return { pages: selected, containers, issues };
  };
}

export function resolveContainerPages(options: ContainerPagesOptions): ResolvedContainerPages {
  return createContainerPageResolver(options)(options.positions);
}
