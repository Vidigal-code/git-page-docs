/**
 * The site of this repository, `gitpagedocs/`: the output of the generator,
 * with no author of its own. Runs under `node --import tsx`.
 */
import { rmSync } from "node:fs";
import path from "node:path";
import { STANDARD_FOLDERS } from "../cli/src/site/folders.ts";
import { writeSiteJsonContext } from "../cli/src/site/json-context.ts";
import { writeTemplateSite } from "../cli/src/site/template-site.ts";

/** What the generator creates once and then leaves to the author of a site. */
const LEFT_TO_THE_AUTHOR = ["langs", "icon.svg"];

/**
 * Writes the site again as in a project that has none yet, so a change to the
 * settings, the texts or the icon the generator ships reaches it: the command
 * itself keeps the ones of a site that is already there. Its JSON context is
 * written from it, as the command does.
 */
export async function writeRepositorySite(root = process.cwd()) {
  for (const name of LEFT_TO_THE_AUTHOR) rmSync(path.join(root, STANDARD_FOLDERS.docsFolder, name), { recursive: true, force: true });
  await writeTemplateSite({ projectDir: root, packageDir: path.join(root, "cli"), folders: STANDARD_FOLDERS });
  await writeSiteJsonContext(root, STANDARD_FOLDERS);
}
