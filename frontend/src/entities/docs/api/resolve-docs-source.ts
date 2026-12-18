import { STANDARD_PROJECT_FOLDERS, findMainConfigFile, resolveProjectPath, settlePathStyle, type ProjectFolders } from "@gitpagedocs/tools/config-format";
import type { ConfigError, GitPageDocsConfig } from "@/entities/docs/model/types";
import { readRemoteJsonFromRepo, readRemoteText } from "./io/remote-fetcher";
import { locateRepositoryFolders, readRepositoryFile, type ProjectRepository } from "./io/project-repository";
import { parseOwnerRepoFromRenderingUrl } from "./utils/url-utils";
import { CONFIG_BASE, DEFAULT_CONFIG_PATH } from "@/shared/config/constants";
import { withConfigDefaults } from "../lib/with-config-defaults";
import { keepOwnAiChatSettings } from "../lib/ai-chat-settings";
import { findConfigError } from "../lib/config-error";
import { localizeConfig } from "./config/localize-config";
import { joinConfigParts } from "./config/join-config-parts";
import { isRepositorySearchEnabled, isGithubPagesBuild as isGithubPagesBuildFn } from "@/shared/lib/repository-search";

export interface ResolvedDocsSource {
  source: "local" | "remote";
  owner: string | undefined;
  repo: string | undefined;
  /** Folders of the requested repository; the standard ones for the local documentation. */
  folders: ProjectFolders;
  config: GitPageDocsConfig;
  /** Set when the root configuration is in an outdated format. */
  configError?: ConfigError;
  hasGitPageDocs: boolean;
  showRepositorySearchHome: boolean;
  isRepositoryRouteRequest: boolean;
}

interface RequestedDocs {
  folders: ProjectFolders;
  config: GitPageDocsConfig | null;
  configError?: ConfigError;
}

/** The plain request: the build prerenders these pages, which an uncached one would prevent. */
const request = (url: string): Promise<Response> => fetch(url);

/** The configuration of a repository, and its folders with the way its paths are read settled. */
async function readRemoteConfig({ owner, repo, folders: named }: ProjectRepository): Promise<RequestedDocs> {
  // The main file can be written in any accepted format; the JSON one is asked for first.
  const found = await findMainConfigFile(CONFIG_BASE, (path) => readRemoteText(owner, repo, resolveProjectPath(path, named)));
  const stored = found?.config as GitPageDocsConfig | null | undefined;
  if (!found || !stored) return { folders: named, config: null };
  const { config: remoteConfig, configError } = await joinConfigParts(stored, found.path, (path) => readRemoteText(owner, repo, resolveProjectPath(path, named)));
  const folders = await settlePathStyle(named, remoteConfig, (path) => readRepositoryFile({ owner, repo }, path, request));
  const config = await localizeConfig(remoteConfig, {
    readJson: (path) => readRemoteJsonFromRepo(owner, repo, resolveProjectPath(path, folders)),
    readText: (path) => readRemoteText(owner, repo, resolveProjectPath(path, folders)),
  });
  return { folders, config, configError };
}

/** The folders and the configuration of a requested repository; no configuration when it has no usable documentation. */
async function readRequestedRepository(owner: string, repo: string): Promise<RequestedDocs> {
  const located = await locateRepositoryFolders(owner, repo, request);
  if ("issue" in located) {
    // eslint-disable-next-line no-console -- the author of the repository has to know why it is not shown.
    console.warn(`[gitpagedocs] ${owner}/${repo} cannot be rendered. ${located.issue}`);
    return { folders: STANDARD_PROJECT_FOLDERS, config: null };
  }
  return readRemoteConfig({ owner, repo, folders: located.folders });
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
  let folders: ProjectFolders = STANDARD_PROJECT_FOLDERS;
  let partError: ConfigError | undefined;

  if (isLocalRepo) {
    source = "local";
    owner = requestedOwner;
    repo = requestedRepo;
  }
  if (owner && repo) {
    const requested = await readRequestedRepository(owner, repo);
    folders = requested.folders;
    partError = requested.configError;
    if (requested.config) {
      config = isLocalRepo ? keepOwnAiChatSettings(requested.config, localConfig.site) : requested.config;
    } else if (isRepositoryRouteRequest) {
      hasGitPageDocs = false;
      config = localConfig;
    }
  }

  return {
    source,
    owner,
    repo,
    folders,
    // Backfill the `site` section so OLD config.json files inherit the current
    // config.json defaults (header control icons, en/pt/es langmenu, language).
    config: withConfigDefaults(config),
    configError: partError ?? findConfigError(DEFAULT_CONFIG_PATH, config),
    hasGitPageDocs,
    showRepositorySearchHome,
    isRepositoryRouteRequest,
  };
}
