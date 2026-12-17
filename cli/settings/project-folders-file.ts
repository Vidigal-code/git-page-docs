import fs from "node:fs/promises";
import path from "node:path";
import {
  ConfigurationError,
  PROJECT_FILE_NAMES,
  STANDARD_DOCS_DIR,
  STANDARD_LAYOUTS_DIR,
  locateProjectFolders,
  type ProjectFileName,
} from "@gitpagedocs/tools";
import { isMissingFileError } from "./missing-file-error";
import { DEFAULT_PROJECT_STRUCTURE, type ProjectStructure } from "./project-settings";

/** The format the CLI writes; the other ones are read only. */
const WRITTEN_FILE = PROJECT_FILE_NAMES[0];

export interface DeclaredFolders {
  file: ProjectFileName;
  structure: ProjectStructure;
}

/** The declaration of a project after it was asked for. */
export interface Declaration extends DeclaredFolders {
  /** False when the project already had one, which may name other folders. */
  created: boolean;
}

function isSameStructure(first: ProjectStructure, second: ProjectStructure): boolean {
  return first.docsDir === second.docsDir && first.layoutsDir === second.layoutsDir;
}

/**
 * `gitpagedocsconfig`, the file at the root of a project that tells the site
 * where the documentation is. Only folders with another name need it.
 */
export class ProjectFoldersFile {
  constructor(private readonly projectDir: string) {}

  /** The folders the project declares; null when it has no such file. */
  async read(): Promise<DeclaredFolders | null> {
    const located = await locateProjectFolders((fileName) => this.readText(fileName));
    if ("issue" in located) throw new ConfigurationError(`${located.issue}. Fix the file and run the command again.`);
    const { file, folders } = located;
    if (folders.layoutsIssue) throw new ConfigurationError(`${file}: ${folders.layoutsIssue.message}. Fix the file and run the command again.`);
    return file ? { file, structure: { docsDir: folders.docsDir, layoutsDir: folders.layoutsDir ?? STANDARD_LAYOUTS_DIR } } : null;
  }

  /** Declares the folders of a project that has no declaration yet. Null when none is needed. */
  async declare(structure: ProjectStructure): Promise<Declaration | null> {
    const declared = await this.read();
    if (declared) return { ...declared, created: false };
    if (isSameStructure(structure, DEFAULT_PROJECT_STRUCTURE)) return null;
    await this.writeJson(structure, {});
    return { file: WRITTEN_FILE, structure, created: true };
  }

  /** Brings the declaration to `structure`. One written as a script or as XML belongs to its author. */
  async update(structure: ProjectStructure): Promise<void> {
    const declared = await this.read();
    if (!declared) {
      await this.declare(structure);
      return;
    }
    if (isSameStructure(declared.structure, structure)) return;
    if (declared.file !== WRITTEN_FILE) {
      throw new ConfigurationError(`The folders of this project are set in ${declared.file}: change them there.`);
    }
    await this.writeJson(structure, JSON.parse((await this.readText(WRITTEN_FILE)) ?? "{}") as Record<string, unknown>);
  }

  private async readText(fileName: ProjectFileName): Promise<string | null> {
    try {
      return await fs.readFile(path.join(this.projectDir, fileName), "utf-8");
    } catch (error) {
      if (isMissingFileError(error)) return null;
      throw error;
    }
  }

  /** The standard layouts folder is written only where it was already named: naming it makes the site expect layouts there. */
  private async writeJson({ docsDir, layoutsDir }: ProjectStructure, current: Record<string, unknown>): Promise<void> {
    const namesLayouts = layoutsDir !== STANDARD_LAYOUTS_DIR || STANDARD_LAYOUTS_DIR in current;
    const content = { ...current, [STANDARD_DOCS_DIR]: docsDir, ...(namesLayouts ? { [STANDARD_LAYOUTS_DIR]: layoutsDir } : {}) };
    await fs.writeFile(path.join(this.projectDir, WRITTEN_FILE), `${JSON.stringify(content, null, 2)}\n`, "utf-8");
  }
}
