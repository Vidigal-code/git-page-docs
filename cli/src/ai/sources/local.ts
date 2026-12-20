import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { UsageError, isMissingFileError } from "../../errors";
import { MAX_SOURCE_FILE_BYTES, type SourceFile, isSecretFile, isSourceFile, isSourceFolder } from "./source-file";

/** The project whose files are read. */
export interface LocalProject {
  projectDir: string;
  /** Folders of the project that are never read, such as the one the documentation is written to. Relative, with forward slashes. */
  excludedFolders: readonly string[];
}

/** The path of a file as it is named to the model: from the project folder, with forward slashes. */
function nameOf(filePath: string, projectDir: string): string {
  return path.relative(projectDir, filePath).split(path.sep).join("/");
}

function sourceOf(filePath: string, projectDir: string, size: number): SourceFile {
  return { name: nameOf(filePath, projectDir), size, read: () => readFile(filePath, "utf-8") };
}

/** The files of a folder and of the folders inside it. Links are not followed, so a walk cannot leave the folder or go round. */
async function walk(directory: string, project: LocalProject): Promise<SourceFile[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((first, second) => first.name.localeCompare(second.name));
  const files: SourceFile[] = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    const name = nameOf(entryPath, project.projectDir);
    if (entry.isDirectory()) {
      const read = isSourceFolder(entry.name) && !project.excludedFolders.includes(name);
      if (read) files.push(...(await walk(entryPath, project)));
    } else if (entry.isFile()) {
      const { size } = await stat(entryPath);
      if (isSourceFile(name, size)) files.push(sourceOf(entryPath, project.projectDir, size));
    }
  }
  return files;
}

/** The files a path of the project names: the file itself, or every source file under a folder. */
export async function localSources(written: string, project: LocalProject): Promise<SourceFile[]> {
  const { projectDir } = project;
  const target = path.resolve(projectDir, written);
  let info;
  try {
    info = await stat(target);
  } catch (error) {
    if (isMissingFileError(error)) throw new UsageError(`"${written}" was not found in ${projectDir}. Check the paths of the project with "gitpagedocs config".`, { cause: error });
    throw error;
  }
  if (info.isDirectory()) return walk(target, project);
  // A file named on purpose is read whatever its extension, unless it holds credentials or is too large to send.
  if (isSecretFile(nameOf(target, projectDir))) throw new UsageError(`"${written}" holds credentials: it is never sent to a model. Remove it from the paths of the project.`);
  if (info.size > MAX_SOURCE_FILE_BYTES) throw new UsageError(`"${written}" is larger than ${MAX_SOURCE_FILE_BYTES} bytes: it cannot be sent to a model.`);
  return [sourceOf(target, projectDir, info.size)];
}
