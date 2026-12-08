/** Write .env, Dockerfile, README to home output directory */

import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { getEnvTemplate, getDockerfileTemplate, getReadmeTemplate } from "./templates.mjs";

/**
 * @param {string} root
 * @param {string} outputDir - e.g. gitpagedocshome, . or a full path
 * @param {{ repositorySearch?: boolean; basePath?: string }} opts
 */
export async function writeHomeFiles(root, outputDir, opts = {}) {
  // Resolved against the root: "." is the root itself, and a full path is the folder it names.
  const basePath = path.resolve(root, outputDir);
  await mkdir(basePath, { recursive: true });

  await writeFile(path.join(basePath, ".env"), getEnvTemplate(opts), "utf-8");
  await writeFile(path.join(basePath, "Dockerfile"), getDockerfileTemplate(), "utf-8");
  await writeFile(path.join(basePath, "README.md"), getReadmeTemplate(), "utf-8");
}
