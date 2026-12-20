import { writeFile } from "node:fs/promises";
import path from "node:path";
import { ConfigurationError } from "@gitpagedocs/tools/errors";
import {
  PROJECT_FILE_NAMES,
  STANDARD_DOCS_DIR,
  STANDARD_LAYOUTS_DIR,
  locateProjectFolders,
  type ProjectFileName,
} from "@gitpagedocs/tools/config-format";
import { resolveProjectFolder } from "../../contracts/project-folder.mjs";
import { UsageError } from "../errors";
import { readTextIfPresent } from "../files";

/** The folders of a project the site is read from, relative to the project. */
export interface SiteFolders {
  /** Holds `config.json`, `langs/`, `docs/` and `icon.svg`. */
  docsFolder: string;
  layoutsFolder: string;
}

export const STANDARD_FOLDERS: Readonly<SiteFolders> = Object.freeze({ docsFolder: STANDARD_DOCS_DIR, layoutsFolder: STANDARD_LAYOUTS_DIR });

/** The format the CLI writes; the other ones are read only. */
const WRITTEN_FILE = PROJECT_FILE_NAMES[0];

export interface DeclaredFolders {
  file: ProjectFileName;
  folders: SiteFolders;
}

/** What `declare` did: the file it wrote, or nothing when the declaration already said so or none was needed. */
export type DeclarationChange = { file: ProjectFileName; change: "created" | "updated" } | undefined;

function sameFolders(first: SiteFolders, second: SiteFolders): boolean {
  return first.docsFolder === second.docsFolder && first.layoutsFolder === second.layoutsFolder;
}

/**
 * A folder written in an option or in the configuration, as the folder of the
 * project it names: relative to it, with forward slashes. One outside the
 * project is refused.
 */
export function projectFolder(written: string, projectDir: string, source: string): string {
  const resolved = resolveProjectFolder(written, projectDir);
  if ("problem" in resolved) throw new UsageError(`${source} "${written}": ${resolved.problem}`);
  return resolved.folder;
}

/**
 * `gitpagedocsconfig`, the file at the root of a project that tells the site
 * where the documentation is. Only folders with another name need it.
 */
export class FoldersDeclaration {
  constructor(private readonly projectDir: string) {}

  /** The folders the project declares; nothing when it has no such file. */
  async read(): Promise<DeclaredFolders | undefined> {
    const located = await locateProjectFolders((fileName) => this.readText(fileName));
    if ("issue" in located) throw new ConfigurationError(`${located.issue}. Fix the file and run the command again.`);
    const { file, folders } = located;
    if (folders.layoutsIssue) throw new ConfigurationError(`${file}: ${folders.layoutsIssue.message}. Fix the file and run the command again.`);
    if (!file) return undefined;
    return { file, folders: { docsFolder: folders.docsDir, layoutsFolder: folders.layoutsDir ?? STANDARD_LAYOUTS_DIR } };
  }

  /**
   * The declaration a run finds, once it is known that it can be brought to
   * the folders in use. One written as a script or as XML belongs to its author
   * and is not rewritten: when it names other folders, the command stops.
   */
  async readFor(folders: SiteFolders): Promise<DeclaredFolders | undefined> {
    const declared = await this.read();
    if (declared && declared.file !== WRITTEN_FILE && !sameFolders(declared.folders, folders)) {
      throw new ConfigurationError(`${declared.file} points the site to ${declared.folders.docsFolder}/ and ${declared.folders.layoutsFolder}/, not to ${folders.docsFolder}/ and ${folders.layoutsFolder}/: change the folders there.`);
    }
    return declared;
  }

  /** Brings the declaration to the folders in use, so the site finds them. The standard folders need none. */
  async declare(folders: SiteFolders): Promise<DeclarationChange> {
    const declared = await this.readFor(folders);
    if (!declared) {
      if (sameFolders(folders, STANDARD_FOLDERS)) return undefined;
      await this.write(folders, {});
      return { file: WRITTEN_FILE, change: "created" };
    }
    if (sameFolders(declared.folders, folders)) return undefined;
    await this.write(folders, JSON.parse((await this.readText(WRITTEN_FILE)) ?? "{}") as Record<string, unknown>);
    return { file: WRITTEN_FILE, change: "updated" };
  }

  private async readText(fileName: ProjectFileName): Promise<string | null> {
    return (await readTextIfPresent(path.join(this.projectDir, fileName))) ?? null;
  }

  /** The standard layouts folder is written only where it was already named: naming it makes the site expect layouts there. */
  private async write({ docsFolder, layoutsFolder }: SiteFolders, current: Record<string, unknown>): Promise<void> {
    const namesLayouts = layoutsFolder !== STANDARD_LAYOUTS_DIR || STANDARD_LAYOUTS_DIR in current;
    const content = { ...current, [STANDARD_DOCS_DIR]: docsFolder, ...(namesLayouts ? { [STANDARD_LAYOUTS_DIR]: layoutsFolder } : {}) };
    await writeFile(path.join(this.projectDir, WRITTEN_FILE), `${JSON.stringify(content, null, 2)}\n`, "utf-8");
  }
}
