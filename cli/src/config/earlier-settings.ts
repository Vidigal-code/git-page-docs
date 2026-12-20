import path from "node:path";
import { readTextIfPresent } from "../files";
import { CONFIG_FILE_NAME } from "./model";
import { isSection } from "./settings";

/** What is known of the settings file an earlier version kept at the root of a project. */
export interface EarlierSettings {
  /** The docs folder that file named; nothing when it names none or cannot be read. */
  docsFolder?: string;
}

function docsFolderOf(text: string): string | undefined {
  let written: unknown;
  try {
    written = JSON.parse(text);
  } catch {
    // A file that is not JSON names no folder.
    return undefined;
  }
  const structure = isSection(written) ? written.structure : undefined;
  const folder = isSection(structure) ? structure.docsDir : undefined;
  return typeof folder === "string" && folder.trim() !== "" ? folder.trim() : undefined;
}

/**
 * The settings file earlier versions kept at the root of a project, which is
 * no longer read. Nothing when the project has none, or when the file of that
 * folder is the configuration in use.
 */
export async function findEarlierSettings(projectDir: string, fileInUse: string): Promise<EarlierSettings | undefined> {
  const file = path.join(projectDir, CONFIG_FILE_NAME);
  if (path.relative(file, fileInUse) === "") return undefined;
  const text = await readTextIfPresent(file);
  return text === undefined ? undefined : { docsFolder: docsFolderOf(text) };
}
