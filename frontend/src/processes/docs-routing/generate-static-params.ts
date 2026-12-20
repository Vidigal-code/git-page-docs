import { loadRootConfig } from "@/entities/docs/server";
import { parseOwnerRepoFromUrl } from "@/shared/lib/runtime/parse-owner-repo";
import { getRepoFromPackage } from "@/shared/config/repo-from-package";
import { isGithubPagesBuild, isRepositorySearchEnabled } from "@/shared/lib/repository-search";
import packageJson from "../../../package.json";

const PACKAGE_VERSION = packageJson.version;
const DEFAULT_VERSIONS = [PACKAGE_VERSION];
const FALLBACK_OWNER = "Vidigal-code";
const FALLBACK_REPO = "git-page-docs";

export async function generateDocsStaticParams(): Promise<{ repo: string[] }[]> {
  const params: { repo: string[] }[] = [{ repo: [] }];
  let versions: string[] = [...DEFAULT_VERSIONS];

  const addVersionPaths = (versionIds: string[]) => {
    for (const versionId of versionIds) {
      if (!params.some((entry) => entry.repo?.length >= 2 && entry.repo[0] === "v" && entry.repo[1] === versionId)) {
        params.push({ repo: ["v", versionId] });
      }
    }
  };

  const addRepoWithVersions = (owner: string, repo: string, versionIds: string[]) => {
    // GitHub Pages answers the address of a repository with the 404 page, which reads it:
    // prerendering it would store every version of the documentation again.
    if (isGithubPagesBuild()) return;
    if (!params.some((entry) => entry.repo?.length >= 2 && entry.repo[0] === owner && entry.repo[1] === repo)) {
      params.push({ repo: [owner, repo] });
    }
    for (const versionId of versionIds) {
      if (
        !params.some(
          (entry) =>
            entry.repo?.length >= 4 &&
            entry.repo[0] === owner &&
            entry.repo[1] === repo &&
            entry.repo[2] === "v" &&
            entry.repo[3] === versionId,
        )
      ) {
        params.push({ repo: [owner, repo, "v", versionId] });
      }
    }
  };

  if (isRepositorySearchEnabled()) {
    return params;
  }

  try {
    const config = await loadRootConfig<{
      versionControl?: { versions?: { id: string }[] };
      site?: { projectLink?: string };
    }>();
    versions = config?.versionControl?.versions?.map((version) => version.id) ?? DEFAULT_VERSIONS;
    addVersionPaths(versions);

    if (config?.site?.projectLink) {
      const fromProjectLink = parseOwnerRepoFromUrl(config.site.projectLink);
      if (fromProjectLink.owner && fromProjectLink.repo) {
        addRepoWithVersions(fromProjectLink.owner, fromProjectLink.repo, versions);
      }
    }

    const fromPackage = await getRepoFromPackage();
    if (fromPackage?.fromRepository) {
      addRepoWithVersions(fromPackage.fromRepository.owner, fromPackage.fromRepository.repo, versions);
    }
    if (fromPackage?.fromHomepage) {
      addRepoWithVersions(fromPackage.fromHomepage.owner, fromPackage.fromHomepage.repo, versions);
    }
  } catch {
    addVersionPaths(versions);
    try {
      const fromPackage = await getRepoFromPackage();
      if (fromPackage?.fromRepository) {
        addRepoWithVersions(fromPackage.fromRepository.owner, fromPackage.fromRepository.repo, versions);
      }
      if (fromPackage?.fromHomepage) {
        addRepoWithVersions(fromPackage.fromHomepage.owner, fromPackage.fromHomepage.repo, versions);
      }
    } catch {
      addRepoWithVersions(FALLBACK_OWNER, FALLBACK_REPO, versions);
    }
  }

  return params;
}
