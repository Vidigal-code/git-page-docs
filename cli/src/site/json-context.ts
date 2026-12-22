import { FileService, RepositoryError, ValidationError } from "@gitpagedocs/tools";
import { type JsonContextReport, writeJsonContexts } from "@gitpagedocs/tools/json-context";
import type { SiteFolders } from "./folders";

/** The most a file of the documentation may weigh to be read: a larger one is listed without what it says. */
const MAX_SOURCE_BYTES = 4 * 1024 * 1024;

/** What a file the context cannot carry is refused with: one that is not there, leaves the project, keeps a secret or is too large. */
function isLeftOut(error: unknown): boolean {
  return error instanceof ValidationError || error instanceof RepositoryError;
}

/**
 * Writes the JSON context of the site of a project: its whole documentation
 * in one file for each language, from the files as they are on disk. Only
 * files of the project are read, and none that keeps a secret: a page that
 * names another one is listed without what it says. The pages are linked from
 * `siteAddress`, the address the site is published at, when it is known.
 */
export async function writeSiteJsonContext(projectDir: string, { docsFolder, layoutsFolder }: SiteFolders, siteAddress?: string): Promise<JsonContextReport> {
  const files = new FileService(projectDir);
  return writeJsonContexts({
    docsDir: docsFolder,
    layoutsDir: layoutsFolder,
    siteAddress,
    readText: async (file) => {
      try {
        return await files.read(file, MAX_SOURCE_BYTES);
      } catch (error) {
        if (isLeftOut(error)) return null;
        throw error;
      }
    },
    writeText: async (file, text) => {
      await files.write(file, text);
    },
  });
}
