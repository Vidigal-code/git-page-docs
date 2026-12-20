import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach } from "vitest";

const created: string[] = [];

afterEach(async () => {
  await Promise.all(created.splice(0).map((folder) => rm(folder, { recursive: true, force: true })));
});

/** A new empty folder, deleted when the test ends. */
export async function tempFolder(prefix = "gitpagedocs-"): Promise<string> {
  const folder = await mkdtemp(path.join(tmpdir(), prefix));
  created.push(folder);
  return folder;
}

/** Writes files into a folder, creating the folders they are in. Keys are paths with forward slashes. */
export async function writeFiles(folder: string, files: Record<string, string>): Promise<void> {
  for (const [relativePath, content] of Object.entries(files)) {
    const filePath = path.join(folder, relativePath);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, content, "utf-8");
  }
}

export async function readJson(folder: string, relativePath: string): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(path.join(folder, relativePath), "utf-8")) as Record<string, unknown>;
}

export async function readText(folder: string, relativePath: string): Promise<string> {
  return readFile(path.join(folder, relativePath), "utf-8");
}
