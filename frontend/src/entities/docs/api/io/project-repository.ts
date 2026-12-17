import { locateProjectFolders, type LocatedProjectFolders, type ProjectFolders } from "@gitpagedocs/tools/config-format";
import { buildGithubHeadCandidates } from "@/shared/lib/remote/github-url";

const HTTP_NOT_FOUND = 404;

/** A GitHub repository and the folders its documentation is in. */
export interface ProjectRepository {
  owner: string;
  repo: string;
  folders: ProjectFolders;
}

/** Performs one request; the browser and the build each bring their own, since they cache differently. */
export type ResponseReader = (url: string) => Promise<Response>;

/**
 * The text of a file of the default branch; null when it does not exist or no
 * host answers. "Not found" is an answer, so the next host is asked only when
 * the current one is unreachable or refuses.
 */
export async function readRepositoryFile({ owner, repo }: Pick<ProjectRepository, "owner" | "repo">, path: string, request: ResponseReader): Promise<string | null> {
  for (const url of buildGithubHeadCandidates(owner, repo, path)) {
    try {
      const response = await request(url);
      if (response.ok) return await response.text();
      if (response.status === HTTP_NOT_FOUND) return null;
    } catch {
      // This host is unreachable: the next one may answer.
    }
  }
  return null;
}

/** The folders of a repository, or the problem of the project file that names them. */
export function locateRepositoryFolders(owner: string, repo: string, request: ResponseReader): Promise<LocatedProjectFolders> {
  return locateProjectFolders((fileName) => readRepositoryFile({ owner, repo }, fileName, request));
}
