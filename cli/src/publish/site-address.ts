import { resolveRenderingUrl } from "../../generator.mjs";
import type { Repository } from "./git";

const PATH_SEGMENT = /^[A-Za-z0-9._-]+$/;
const NOT_A_FOLDER: ReadonlySet<string> = new Set([".", ".."]);
export const SITE_PATH_PROBLEM = 'Use one folder name of letters, numbers, ".", "_" and "-", such as "docs"; leave it empty for the root of the site.';

/** Whether a text can be the name of one folder of an address. */
export function isFolderName(segment: string): boolean {
  return PATH_SEGMENT.test(segment) && !NOT_A_FOLDER.has(segment);
}

/** The address GitHub Pages serves a repository at: its root, or a folder of it. */
export function siteUrl({ owner, repo }: Repository, sitePath: string): string {
  const folder = sitePath ? `${sitePath}/` : "";
  return `${resolveRenderingUrl(owner.toLowerCase(), repo)}${folder}`;
}

/**
 * The folder of the site a documentation is published under, as it was
 * written: slashes around it are dropped and nothing means the root. The
 * workflow serves one folder, so a path with several is refused.
 */
export function readSitePath(written: string): { path: string } | { problem: string } {
  const segments = written.trim().replaceAll("\\", "/").split("/").filter(Boolean);
  if (segments.length === 0) return { path: "" };
  const [segment] = segments;
  const usable = segments.length === 1 && isFolderName(segment);
  return usable ? { path: segment } : { problem: SITE_PATH_PROBLEM };
}
