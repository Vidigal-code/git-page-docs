import type { GitPageDocsConfig, LoadedDocsData } from "@/entities/docs/model/types";
import { loadRootConfig } from "./io/config-loader";
import { readLocalText, tryReadJsonFile } from "./io/file-reader";
import { localizeConfig } from "./config/localize-config";
import { getLanguages } from "./utils/route-utils";
import { resolveActiveVersionId, loadVersionConfigResult } from "./version/resolve-version";
import { loadLayoutsAndThemes } from "./layouts/load-layouts";
import { loadPages } from "./content/load-pages";
import { resolveDocsSource } from "./resolve-docs-source";
import { isLocalRuntime } from "@/shared/lib/runtime";
import { mergeVersionConfig } from "./config/merge-version-config";
import { buildEffectiveConfig } from "./config/build-effective-config";
import { dedupeVersionEntriesById } from "../lib/dedupe-version-entries";

export async function loadDocsData(slug: string[] | undefined, selectedVersionId?: string): Promise<LoadedDocsData> {
  const localConfig = await localizeConfig(await loadRootConfig<GitPageDocsConfig>(), { readJson: tryReadJsonFile, readText: readLocalText });
  const {
    source,
    owner,
    repo,
    config: baseConfig,
    configError: rootConfigError,
    hasGitPageDocs,
    showRepositorySearchHome,
    isRepositoryRouteRequest,
  } = await resolveDocsSource(slug, localConfig, selectedVersionId);

  const local = isLocalRuntime();

  const availableVersions = dedupeVersionEntriesById(baseConfig.versionControl?.versions ?? []);
  const activeVersionId = resolveActiveVersionId(availableVersions, selectedVersionId, baseConfig.site.docsVersion);
  const activeVersion = activeVersionId
    ? availableVersions.find((version) => version.id === activeVersionId)
    : undefined;

  const baseConfigForMerge: GitPageDocsConfig = {
    ...baseConfig,
    routesMd:
      showRepositorySearchHome || (isRepositoryRouteRequest && !hasGitPageDocs)
        ? []
        : (baseConfig.routesMd ?? baseConfig.routes ?? []),
  };

  const { config: versionConfig, configError: versionConfigError } =
    activeVersionId && activeVersion && !rootConfigError
      ? await loadVersionConfigResult({ versionEntry: activeVersion, source, owner, repo })
      : {};

  const merged = mergeVersionConfig(baseConfigForMerge, versionConfig);
  const { effectiveConfig, sortedIds } = buildEffectiveConfig(baseConfig, merged);
  const previewLocalLayouts = process.env.NODE_ENV === "development"
    && process.env.GITPAGEDOCS_LAYOUTS_SOURCE === "local";

  const { layoutsConfig, themes } = await loadLayoutsAndThemes({
    isLocal: local,
    owner,
    repo,
    useOfficialLayouts: !previewLocalLayouts && effectiveConfig.site.layoutsConfigPathOfficial === true,
    officialLayoutsConfigPath: effectiveConfig.site.layoutsConfigPathOfficialUrl,
    officialLayoutsTemplatesPath: effectiveConfig.site.layoutsConfigPathTemplatesOfficial,
    layoutsConfigPath: effectiveConfig.site.layoutsConfigPath,
    layoutsConfigPathTemplates: effectiveConfig.site.layoutsConfigPathTemplates,
  });

  const languages = getLanguages(effectiveConfig, merged);

  const { pages, pathToPageMap } = await loadPages({
    pageCompositions: merged.pageCompositions,
    sortedIds,
    routesMd: merged.routesMd,
    routesSourceViewer: merged.routesSourceViewer,
    routesHtml: merged.routesHtml,
    routesVideo: merged.routesVideo,
    routesAudio: merged.routesAudio,
    routesPdf: merged.routesPdf,
    routesMmd: merged.routesMmd,
    routesCode: merged.routesCode,
    routesDownloads: merged.routesDownloads,
    routesHome: merged.routesHome,
    languages,
    source,
    owner,
    repo,
  });

  const docs = pages
    .filter((p) => p.md)
    .map((p) => ({
      routeId: p.id,
      markdownByLanguage: p.md!.markdownByLanguage,
    }));

  return {
    config: effectiveConfig,
    docs,
    pages,
    pathToPageMap,
    showRepositorySearchHome,
    availableVersions,
    activeVersionId,
    activeVersion,
    activeRepository: {
      owner,
      repo,
      requested: isRepositoryRouteRequest,
      hasGitPageDocs,
      source,
    },
    availableLanguages: languages,
    layoutsConfig,
    themes,
    configError: rootConfigError ?? versionConfigError,
  };
}
