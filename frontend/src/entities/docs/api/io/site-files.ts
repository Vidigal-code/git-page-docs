import { fetchWithTimeout } from "@/shared/api/fetch-client";
import { SITE_FILES_PATH } from "@/shared/config/constants";
import { getBasePath } from "@/shared/lib/base-path";
import { resolveSiteCommit, type RepositoryName } from "@/shared/lib/site-repository";
import { isRecord } from "../../lib/config/config-value-reader";

/** The files of a repository by their path: the text of each, and null for one the repository does not have. */
export type KeptFiles = Record<string, string | null>;

/**
 * What a site keeps of the repository it was built from: every file its
 * documentation asks for while it loads, as the commit of the build holds it.
 */
export interface SiteFiles {
  commit: string;
  files: KeptFiles;
}

/** The files a site kept at a commit, when what it answers is what a build writes for that commit. */
function keptFilesOf(answer: unknown, commit: string): KeptFiles | null {
  if (!isRecord(answer) || answer.commit !== commit || !isRecord(answer.files)) return null;
  const { files } = answer;
  return Object.values(files).every((text) => text === null || typeof text === "string") ? (files as KeptFiles) : null;
}

/** Asks the site for what it kept at a commit; null when it kept nothing that can be used. */
async function askSite(commit: string): Promise<KeptFiles | null> {
  try {
    // The commit in the address tells what one build kept from what the next one keeps.
    const response = await fetchWithTimeout(`${getBasePath()}${SITE_FILES_PATH}?commit=${commit}`);
    return response.ok ? keptFilesOf(await response.json(), commit) : null;
  } catch {
    // The site cannot be reached, or answers with what no build writes: the hosts of the repository are asked.
    return null;
  }
}

/** What the site answered, asked once for as long as its page is open. */
let asked: Promise<KeptFiles | null> | undefined;

/**
 * A file of the repository the site was built from, as its build kept it: the
 * text, or null when the repository has no such file. Undefined when the build
 * kept no answer for the path, or the repository is another one: its hosts are
 * asked then.
 */
export async function readSiteFile(repository: RepositoryName, path: string): Promise<string | null | undefined> {
  const commit = resolveSiteCommit(repository);
  if (!commit) return undefined;
  asked ??= askSite(commit);
  const files = await asked;
  return files && Object.hasOwn(files, path) ? files[path] : undefined;
}
