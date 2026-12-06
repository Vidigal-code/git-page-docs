/** Build root config for gitpagedocs */
import { OFFICIAL_LAYOUTS_CONFIG_URL, OFFICIAL_LAYOUTS_TEMPLATES_URL } from "../data/urls.mjs";
import {
  resolveProjectLink,
  resolveRenderingUrl,
  resolveSourceViewerPath,
  resolveLayoutsLinks,
} from "./project-links.mjs";
import { DOC_VERSIONS } from "../data/version-constants.mjs";
import { getDefaultSiteConfig } from "../data/default-site-config.mjs";

export function buildRootConfig(options = {}) {
  const useLocalLayoutConfig = Boolean(options.useLocalLayoutConfig);
  const useOfficialLayouts = !useLocalLayoutConfig;
  const githubOwner = options.githubOwner;
  const githubRepo = options.githubRepo;
  const repositorySearchHome = true;
  const renderingUrl = resolveRenderingUrl(githubOwner, githubRepo);
  const projectLink = resolveProjectLink(githubOwner, githubRepo);
  const sourceViewerPath = resolveSourceViewerPath(githubOwner, githubRepo);
  const layoutsLinks = resolveLayoutsLinks(githubOwner, githubRepo, options.layoutsDir);

  const versionEntries = DOC_VERSIONS.map((id) => ({
    id,
    projectLink,
    path: `gitpagedocs/docs/versions/${id}/config.json`,
    previewProject: "",
    updateDate: "",
    branch: "",
    release: "",
    commit: "",
    sourceViewer: true,
    sourceViewerPath,
  }));

  const baseSiteConfig = getDefaultSiteConfig(projectLink, options.languageToggles);

  return {
    site: {
      ...baseSiteConfig,
      layoutsConfigPathOfficial: useOfficialLayouts,
      layoutsConfigPathTemplatesOfficial: useOfficialLayouts ? OFFICIAL_LAYOUTS_TEMPLATES_URL : "",
      layoutsConfigPathOfficialUrl: useOfficialLayouts ? OFFICIAL_LAYOUTS_CONFIG_URL : "",
      layoutsConfigPath: useLocalLayoutConfig ? layoutsLinks.config : "",
      layoutsConfigPathTemplates: useLocalLayoutConfig ? layoutsLinks.templates : "",
      repositorySearchHome,
      rendering: renderingUrl,
      aiChatEnabled: true,
      docsAccess: { enabled: false, publicKey: "" },
    },
    versionControl: {
      versions: versionEntries,
    },
  };
}
