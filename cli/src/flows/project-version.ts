import path from "node:path";
import { isConfigRecord } from "@gitpagedocs/tools/config-format";
import { toErrorMessage } from "@gitpagedocs/tools/errors";
import { UsageError } from "../errors";
import { readTextIfPresent } from "../files";

const PACKAGE_FILE = "package.json";
/** The version a documentation gets when the project does not say its own. */
const FIRST_VERSION = "1.0.0";
/** Letters, numbers and what a version joins them with: nothing that leads to another folder. */
const VERSION_FOLDER = /^[A-Za-z0-9][A-Za-z0-9.+_-]*$/;

function parseManifest(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new UsageError(`${PACKAGE_FILE} is not valid JSON (${toErrorMessage(error)}). Fix it, then run the command again.`, { cause: error });
  }
}

/**
 * The version of the project, as its `package.json` gives it. The pages are
 * written to a folder named after it, so one that cannot name a folder is
 * refused.
 */
export async function projectVersion(projectDir: string): Promise<string> {
  const text = await readTextIfPresent(path.join(projectDir, PACKAGE_FILE));
  const manifest = text === undefined ? undefined : parseManifest(text);
  const written = isConfigRecord(manifest) && typeof manifest.version === "string" ? manifest.version.trim() : "";
  if (written === "") return FIRST_VERSION;
  if (!VERSION_FOLDER.test(written)) {
    throw new UsageError(`The version of ${PACKAGE_FILE}, "${written}", cannot name a folder of the documentation: write one such as 1.2.3.`);
  }
  return written;
}
