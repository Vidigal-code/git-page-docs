import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { limitConcurrency } from "@/shared/lib/limit-concurrency";
import { isCommitName } from "@/shared/lib/site-repository";

const run = promisify(execFile);

/** The program a clone is read with. */
const GIT = "git";
/** How many files are read from a clone at a time: each one is a run of the program. */
const READS_AT_ONCE = 8;
/** The modes of a file a host gives as it is committed: a plain one, and one that can be run. */
const FILE_MODES: ReadonlySet<string> = new Set(["100644", "100755"]);
/** An entry of a tree as it is listed: its mode, its kind, the name of what it holds and, after a tab, its path. */
const TREE_ENTRY = /^(\d+) (\w+) ([0-9a-f]+)\t([\s\S]+)$/;
/** What an address reads as something other than a part of a path: an escape, a query, a fragment, and what it drops or rewrites. */
const ADDRESS_SYNTAX = /[\\%?#\p{Cc}]/u;

/**
 * What a commit holds at a path: the text of a file, null where it holds no
 * file, and undefined for a path it cannot answer for, which is left to the
 * hosts of the repository.
 */
export type CommitFileReader = (path: string) => Promise<string | null | undefined>;

/** What the program answers about the clone a folder is in. It fails when there is no clone, no program, or no such thing in the clone. */
async function git(folder: string, args: readonly string[]): Promise<Buffer> {
  const { stdout } = await run(GIT, ["-C", folder, ...args], { encoding: "buffer", maxBuffer: Infinity, windowsHide: true });
  return stdout;
}

/** A path as a tree names it, which an address reads the same way. */
function isTreePath(path: string): boolean {
  return path.trim() === path && !ADDRESS_SYNTAX.test(path) && path.split("/").every((segment) => segment !== "" && segment !== "." && segment !== "..");
}

async function hasCommit(folder: string, commit: string): Promise<boolean> {
  try {
    await git(folder, ["cat-file", "-e", `${commit}^{commit}`]);
    return true;
  } catch {
    // No clone in this folder, no such commit in it, or no program to ask: the next folder may have it.
    return false;
  }
}

/** The files of a commit by their path: the name of the text of each, or nothing for what a host may not give as it is committed. */
async function listFiles(folder: string, commit: string): Promise<Map<string, string | undefined>> {
  // The whole tree, by paths from its root, wherever in the clone the folder is.
  const listing = (await git(folder, ["ls-tree", "-r", "-z", "--full-tree", commit])).toString("utf8");
  const files = new Map<string, string | undefined>();
  for (const line of listing.split("\0")) {
    const [, mode, kind, name, path] = TREE_ENTRY.exec(line) ?? [];
    if (path !== undefined) files.set(path, kind === "blob" && FILE_MODES.has(mode) ? name : undefined);
  }
  return files;
}

function readerOf(folder: string, commit: string): CommitFileReader {
  const limited = limitConcurrency(READS_AT_ONCE);
  let listed: Promise<Map<string, string | undefined>> | undefined;
  return async (path) => {
    if (!isTreePath(path)) return undefined;
    try {
      listed ??= listFiles(folder, commit);
      const files = await listed;
      if (!files.has(path)) return null;
      const name = files.get(path);
      if (name === undefined) return undefined;
      // Read as a response is: in UTF-8, without the mark a file may start with.
      return new TextDecoder().decode(await limited(() => git(folder, ["cat-file", "blob", name])));
    } catch {
      // The clone stopped answering: the hosts of the repository are asked for this file.
      return undefined;
    }
  };
}

/**
 * Reads the files of a commit from the first of `folders` whose clone has it;
 * null when none has, or the commit is not named in whole. What is read is
 * what the hosts of the repository give at that commit, whatever the folder
 * holds now.
 */
export async function openCommit(folders: readonly string[], commit: string): Promise<CommitFileReader | null> {
  if (!isCommitName(commit)) return null;
  for (const folder of folders) {
    if (await hasCommit(folder, commit)) return readerOf(folder, commit);
  }
  return null;
}
