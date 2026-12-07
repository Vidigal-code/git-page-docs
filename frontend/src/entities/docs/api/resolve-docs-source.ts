import type { ConfigError, GitPageDocsConfig } from "@/entities/docs/model/types";
import { readRemoteJsonFromRepo, readRemoteText } from "./io/remote-fetcher";
import { parseOwnerRepoFromRenderingUrl } from "./utils/url-utils";
import { DEFAULT_CONFIG_PATH } from "@/shared/config/constants";
import { withConfigDefaults } from "../lib/with-config-defaults";
import { findConfigError } from "../lib/config-error";
import { localizeConfig } from "./config/localize-config";
import { isRepositorySearchEnabled, isGithubPagesBuild as isGithubPagesBuildFn } from "@/shared/lib/repository-search";

export interface ResolvedDocsSource {
  source: "local" | "remote";
  owner: string | undefined;
  repo: string | undefined;
  config: GitPageDocsConfig;
  /** Set when the root configuration is in an outdated format. */
  configError?: ConfigError;
  hasGitPageDocs: boolean;
  showRepositorySearchHome: boolean;
  isRepositoryRouteRequest: boolean;
}

export async function resolveDocsSource(
  slug: string[] | undefined,
  localConfig: GitPageDocsConfig,
  selectedVersionId?: string,
): Promise<ResolvedDocsSource> {
  const isGithubPagesBuild = isGithubPagesBuildFn();
  const repositorySearchEnabled = isRepositorySearchEnabled();
  const renderingRef = parseOwnerRepoFromRenderingUrl(localConfig.site.rendering);
  const projectRef = parseOwnerRepoFromRenderingUrl(localConfig.site.projectLink || "");
  const buildRepositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1]?.toLowerCase();
  const isOfficialSearchAggregatorRepo =
    renderingRef.repo?.toLowerCase() === "git-page-docs" ||
    projectRef.repo?.toLowerCase() === "git-page-docs" ||
    buildRepositoryName === "git-page-docs";

  const requestedOwner = slug?.[0];
  const requestedRepo = slug?.[1];
  const isRepositoryRouteRequest = Boolean(repositorySearchEnabled && requestedOwner && requestedRepo);
  const repositorySearchHomeEnabled = (() => {
    if (isGithubPagesBuild && !isOfficialSearchAggregatorRepo) {
      return false;
    }
    if (typeof localConfig.site.repositorySearchHome === "boolean") {
      return localConfig.site.repositorySearchHome;
    }
    if (isGithubPagesBuild) {
      return isOfficialSearchAggregatorRepo;
    }
    return true;
  })();
  const showRepositorySearchHome = Boolean(
    repositorySearchEnabled && repositorySearchHomeEnabled && !requestedOwner && !requestedRepo && !selectedVersionId,
  );
  const renderingFallback = parseOwnerRepoFromRenderingUrl(localConfig.site.rendering);
  const projectLinkFallback = parseOwnerRepoFromRenderingUrl(localConfig.site.projectLink || "");

  let source: "local" | "remote" = "local";
  let owner: string | undefined;
  let repo: string | undefined;

  const isLocalRepo = Boolean(
    requestedOwner &&
    requestedRepo &&
    ((requestedOwner.toLowerCase() === projectLinkFallback.owner?.toLowerCase() &&
      requestedRepo.toLowerCase() === projectLinkFallback.repo?.toLowerCase()) ||
      (requestedOwner.toLowerCase() === renderingFallback.owner?.toLowerCase() &&
        requestedRepo.toLowerCase() === renderingFallback.repo?.toLowerCase())),
  );

  if (repositorySearchEnabled && requestedOwner && requestedRepo && !isLocalRepo) {
    source = "remote";
    owner = requestedOwner;
    repo = requestedRepo;
  }

  let config = localConfig;
  let hasGitPageDocs = true;

  if (isLocalRepo) {
    source = "local";
    owner = requestedOwner;
    repo = requestedRepo;
  }
  if (owner && repo) {
    const remoteConfig = await readRemoteJsonFromRepo<GitPageDocsConfig>(owner, repo, DEFAULT_CONFIG_PATH);
    if (remoteConfig) {
      config = await localizeConfig(remoteConfig, {
        readJson: (relativePath) => readRemoteJsonFromRepo(owner, repo, relativePath),
        readText: (relativePath) => readRemoteText(owner, repo, relativePath),
      });
    } else if (isRepositoryRouteRequest) {
      hasGitPageDocs = false;
      config = localConfig;
    }
  }

  return {
    source,
    owner,
    repo,
    // Backfill the `site` section so OLD config.json files inherit the current
    // config.json defaults (header control icons, en/pt/es langmenu, language).
    config: withConfigDefaults(config),
    configError: findConfigError(DEFAULT_CONFIG_PATH, config),
    hasGitPageDocs,
    showRepositorySearchHome,
    isRepositoryRouteRequest,
  };
}
