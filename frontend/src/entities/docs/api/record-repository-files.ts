import type { ProjectRepository } from "./io/project-repository";
import type { CommitFileReader } from "./io/commit-files";
import type { KeptFiles } from "./io/site-files";
import { loadRepositoryDocsData } from "./load-remote-docs-data-client";

/**
 * What the documentation of a repository asks for while it loads, with the
 * answer of a commit to each: the text of a file, or null for a file the commit
 * does not hold. The documentation is loaded as its page loads it, so what is
 * kept is what that page reads; what the commit cannot answer for is left out,
 * and so is every version but the one the documentation opens with.
 *
 * A documentation that cannot be loaded to its end keeps what was read until
 * then: its page reads the same files, stops where the build stopped and says
 * why to its reader, and the site is built all the same.
 */
export async function recordRepositoryFiles(repository: Pick<ProjectRepository, "owner" | "repo">, read: CommitFileReader): Promise<KeptFiles> {
  const kept = new Map<string, string | null>();
  const keep = async (path: string): Promise<string | null> => {
    const answer = await read(path);
    if (answer !== undefined) kept.set(path, answer);
    return answer ?? null;
  };
  try {
    // Layouts kept at an address are in another place than the commit: nothing of them is kept, and no address is asked for them.
    await loadRepositoryDocsData(repository, { readFile: keep, readFreshFile: keep, readAddress: async () => null });
  } catch {
    // What stopped the load stops it in the page too, where it is reported: here it only ends what is kept.
  }
  return Object.fromEntries(kept);
}
