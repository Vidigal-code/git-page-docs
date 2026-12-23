import type { SiteFiles } from "@/entities/docs";
import { openCommit, recordRepositoryFiles } from "@/entities/docs/server";
import { siteRepository } from "@/shared/lib/site-repository";

/** Where a clone that has the commit of the build may be: the checkout of the workflow that builds the site, then the folder the site is built in. */
function cloneFolders(): string[] {
  return [process.env.GITHUB_WORKSPACE?.trim(), process.cwd()].filter((folder): folder is string => Boolean(folder));
}

/**
 * What a site keeps of the repository it was built from, read once while it is
 * built: every file the documentation of that repository asks for, as the
 * commit of the build holds it. The page of that repository then loads with
 * one request to the site in place of one to a host for each file.
 *
 * Nothing is kept by a site built from no repository, or where no clone has
 * the commit of the build: that page asks the hosts of the repository, as the
 * page of any other repository does.
 */
export async function recordSiteFiles(): Promise<SiteFiles> {
  const site = siteRepository();
  if (!site) return { commit: "", files: {} };
  const read = await openCommit(cloneFolders(), site.commit);
  return { commit: site.commit, files: read ? await recordRepositoryFiles(site, read) : {} };
}
