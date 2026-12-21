import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createContainerPageResolver,
  getLangMenuLabelFromMenu,
  type ContainerPageSelection,
  type ContainerPaginationOptions,
  type LoadedDocsData,
  type ResolvedContainerPages,
  type RouteAuthorizationConfig,
} from "@/entities/docs";

export interface ContainerPaginationState extends ResolvedContainerPages {
  defaults?: ContainerPaginationOptions;
  select: (selection: ContainerPageSelection) => void;
}

interface ContainerPaginationInput {
  data: LoadedDocsData;
  language: string;
  canAccess: (authorization: RouteAuthorizationConfig | undefined) => boolean;
}

/** UI string of each pagination label; a label set in the configuration wins over it. */
const LABEL_KEYS = { pages: "paginationPages", first: "paginationFirst", previous: "paginationPrevious", next: "paginationNext", last: "paginationLast" } as const;

type SiteConfig = LoadedDocsData["config"]["site"];

function resolvePaginationDefaults(site: SiteConfig, language: string): SiteConfig["containerPagination"] {
  const translated = Object.fromEntries(
    Object.entries(LABEL_KEYS)
      .map(([action, key]) => [action, getLangMenuLabelFromMenu(site.langmenu, language, key, "")] as const)
      .filter(([, label]) => label),
  );
  return { ...site.containerPagination, labels: { ...translated, ...site.containerPagination?.labels } };
}

export function useContainerPagination({ data, language, canAccess }: ContainerPaginationInput): ContainerPaginationState {
  const context = `${data.config.site.name}:${data.activeVersionId ?? ""}:${language}`;
  const [selection, setSelection] = useState<{ context: string; positions: Record<string, number> }>({ context, positions: {} });
  if (selection.context !== context) setSelection({ context, positions: {} });
  const { site } = data.config;
  const defaults = useMemo(() => resolvePaginationDefaults(site, language), [site, language]);
  const resolvePages = useMemo(() => createContainerPageResolver({
    pages: data.pages ?? [], defaults, canAccess,
  }), [data.pages, defaults, canAccess]);
  const resolved = useMemo(() => resolvePages(selection.context === context ? selection.positions : {}), [resolvePages, selection, context]);
  useEffect(() => {
    // eslint-disable-next-line no-console -- Report invalid public configuration to site authors.
    for (const issue of resolved.issues) console.warn(`[pagination] ${issue}`);
  }, [resolved.issues]);
  const select = useCallback(({ key, index }: ContainerPageSelection): void => {
    const container = resolved.containers.find((item) => item.key === key);
    if (!container || !Number.isSafeInteger(index) || index < 0 || index >= container.items.length) return;
    setSelection((previous) => {
      const positions = previous.context === context ? previous.positions : {};
      return positions[key] === index ? previous : { context, positions: { ...positions, [key]: index } };
    });
  }, [resolved.containers, context]);
  return { ...resolved, defaults, select };
}
