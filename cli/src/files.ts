import { readFile } from "node:fs/promises";
import { isMissingFileError } from "./errors";

/** The text of a file; nothing when the file does not exist. */
export async function readTextIfPresent(filePath: string): Promise<string | undefined> {
  try {
    return await readFile(filePath, "utf-8");
  } catch (error) {
    if (isMissingFileError(error)) return undefined;
    throw error;
  }
}
