import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PROJECT_FILE_NAMES } from "@gitpagedocs/tools/config-format";
import { ensureGitHubPagesWorkflow } from "../../generator.mjs";
import { readTextIfPresent } from "../files";
import { GitWorkspace, type PagesOutcome, type Repository, configurePagesForActions } from "./git";
import type { ProgramRunner } from "./programs";
import { siteUrl } from "./site-address";

export const WORKFLOW_FILE = ".github/workflows/gitpagedocs-pages.yml";

/** What is published and where. */
export interface Publication {
  repository: Repository;
  /** Folder of the site the documentation is served under; empty for its root. */
  sitePath: string;
  /** Documentation folder, relative to the project. */
  docsFolder: string;
  layoutsFolder: string;
}

export interface PublicationResult {
  url: string;
  branch: string;
  /** False when the repository already had what was generated. */
  committed: boolean;
  /** The project had a workflow of that name that said something else. */
  workflowReplaced: boolean;
  pages: PagesOutcome;
}

/** The files and folders a publication commits: the site, its workflow, and what tells the site where they are. */
function publishedPaths(projectDir: string, { docsFolder, layoutsFolder }: Publication): string[] {
  const present = (relativePath: string): boolean => existsSync(path.join(projectDir, relativePath));
  return [docsFolder, WORKFLOW_FILE, ...PROJECT_FILE_NAMES.filter(present), ...(present(layoutsFolder) ? [layoutsFolder] : [])];
}

/** Writes the workflow that builds the site on each push to `branch`. Returns whether it took the place of one that said something else. */
async function writeWorkflow(projectDir: string, branch: string, { sitePath, docsFolder, layoutsFolder }: Publication): Promise<boolean> {
  let replaced = false;
  const writeProjectFile = async (relativePath: string, content: string): Promise<void> => {
    const filePath = path.join(projectDir, relativePath);
    const earlier = await readTextIfPresent(filePath);
    // Git may have given the file the line endings of this machine.
    replaced = earlier !== undefined && earlier.replaceAll("\r\n", "\n") !== content;
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, content, "utf-8");
  };
  await ensureGitHubPagesWorkflow(() => branch, writeProjectFile, sitePath, { docsDir: docsFolder, layoutsDir: layoutsFolder });
  return replaced;
}

/**
 * Publishes the documentation of a project to GitHub Pages: writes the
 * workflow that builds the site, commits it with the documentation, pushes the
 * branch and sets Pages of the repository to be built by GitHub Actions.
 */
export async function publishSite(projectDir: string, publication: Publication, programs: ProgramRunner): Promise<PublicationResult> {
  const git = new GitWorkspace(projectDir, programs);
  const workflowReplaced = await writeWorkflow(projectDir, git.branchToPublish(), publication);
  const { branch, committed } = git.push(publishedPaths(projectDir, publication), publication.repository);
  return {
    url: siteUrl(publication.repository, publication.sitePath),
    branch,
    committed,
    workflowReplaced,
    pages: configurePagesForActions(programs, publication.repository, branch),
  };
}
