import { askConfirm, askText, note } from "./clack";

const PATH_SEGMENT = /^[A-Za-z0-9._-]+$/;
const PATH_PROBLEM = 'Use letters, numbers, ".", "_" and "-", with "/" between folders; leave it empty for the root of the site.';

/** Address GitHub Pages serves a repository at: its root, or a folder of it. */
export function pagesSiteUrl(owner: string, repo: string, path: string): string {
  const folder = path ? `${path}/` : "";
  return `https://${owner.toLowerCase()}.github.io/${repo}/${folder}`;
}

/** The path of the site as it was written, without the slashes around it; nothing is the root. */
export function readSitePath(value: string): { path: string } | { problem: string } {
  const segments = value.trim().replaceAll("\\", "/").split("/").filter(Boolean);
  const usable = segments.every((segment) => PATH_SEGMENT.test(segment) && segment !== "..");
  return usable ? { path: segments.join("/") } : { problem: PATH_PROBLEM };
}

export interface PublishAnswer {
  publish: boolean;
  /** Folder of the site the documentation is served from; empty for its root. */
  path: string;
}

export const PUBLISH_QUESTION = "GitHub public (optional):";
export const PUBLISH_PATH_QUESTION = "GitHub public path (optional):";
const PUBLISH_PATH_PLACEHOLDER = "docs";

/** Asks at which path of the site the documentation is served; nothing is its root. */
export async function askSitePath(): Promise<string> {
  const answer = await askText({
    message: PUBLISH_PATH_QUESTION,
    placeholder: PUBLISH_PATH_PLACEHOLDER,
    validate: (value) => {
      const read = readSitePath(value);
      return "problem" in read ? read.problem : undefined;
    },
  });
  const read = readSitePath(answer ?? "");
  return "path" in read ? read.path : "";
}

/**
 * With the repository known, offers to publish to GitHub Pages: whether to and
 * at which path of the site, then shows the address the site will have. Both
 * questions can be skipped: no publishing, and the root of the site. A path
 * given on the command line is kept and not asked for.
 */
export async function askPublishToPages(target: { owner: string; repo: string; path: string }): Promise<PublishAnswer> {
  const { owner, repo } = target;
  if (!(await askConfirm(PUBLISH_QUESTION, false))) return { publish: false, path: target.path };
  const path = target.path || (await askSitePath());
  note(pagesSiteUrl(owner, repo, path), "Site address");
  return { publish: true, path };
}
