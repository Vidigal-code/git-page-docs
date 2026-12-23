import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openCommit } from "@/entities/docs/api/io/commit-files";

const AUTHOR = ["-c", "user.name=Test", "-c", "user.email=test@example.test"];
const UNKNOWN_COMMIT = "0123456789abcdef0123456789abcdef01234567";
const MARK = "\uFEFF";
/** A clone is made by several runs of git, each of which takes a while on a busy machine. */
const CLONES_TIMEOUT_MS = 60_000;

const git = (cwd: string, ...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

function write(root: string, file: string, text: string): void {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text, "utf8");
}

/** A clone with one commit of `files`, as they are written; the folder may hold anything else afterwards. */
function createClone(files: Record<string, string>): { root: string; commit: string } {
  const root = mkdtempSync(path.join(tmpdir(), "gpd-commit-"));
  git(root, "init", "-q");
  // The files are committed with the line ends they are written with, on every system.
  git(root, "config", "core.autocrlf", "false");
  for (const [file, text] of Object.entries(files)) write(root, file, text);
  git(root, "add", "-A");
  // A link is committed by its entry, so the test needs no right to make one.
  const target = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: root, input: "docs/guide.md", encoding: "utf8" }).trim();
  git(root, "update-index", "--add", "--cacheinfo", `120000,${target},docs/link.md`);
  git(root, ...AUTHOR, "commit", "-q", "-m", "first");
  return { root, commit: git(root, "rev-parse", "HEAD") };
}

const FILES = {
  "gitpagedocs/config.json": "{\"site\":{\"name\":\"Committed\"}}",
  "docs/guide.md": "# Guide\r\nsecond line\n",
  "docs/marked.md": `${MARK}# Marked`,
  "docs/with space.md": "# Space",
  "docs/ação.md": "# Ação",
};

let clone: { root: string; commit: string };
let other: { root: string; commit: string };
let outside: string;

beforeAll(() => {
  clone = createClone(FILES);
  other = createClone({ "readme.md": "# Other" });
  outside = mkdtempSync(path.join(tmpdir(), "gpd-no-clone-"));
  // What the folder holds after the commit is not what the commit holds.
  write(clone.root, "gitpagedocs/config.json", "{\"site\":{\"name\":\"Rewritten\"}}");
  write(clone.root, "docs/later.md", "# Later");
}, CLONES_TIMEOUT_MS);

afterAll(() => {
  for (const folder of [clone.root, other.root, outside]) rmSync(folder, { recursive: true, force: true });
});

async function reader(): Promise<(path: string) => Promise<string | null | undefined>> {
  const read = await openCommit([clone.root], clone.commit);
  if (!read) throw new Error("The clone does not answer for its own commit.");
  return read;
}

describe("the files of a commit, read from a clone that has it", () => {
  it("reads a file as the commit holds it, whatever the folder holds now", async () => {
    const read = await reader();

    expect(await read("gitpagedocs/config.json")).toBe(FILES["gitpagedocs/config.json"]);
  });

  it.each(["docs/missing.md", "docs", "gitpagedocs", "docs/guide.md/more", "docs/later.md", "Docs/guide.md"])("says %s is not in the commit", async (file) => {
    const read = await reader();

    expect(await read(file)).toBeNull();
  });

  it("reads a text the way a response gives it: the line ends it was committed with, without the mark at its start", async () => {
    const read = await reader();

    expect(await read("docs/guide.md")).toBe("# Guide\r\nsecond line\n");
    expect(await read("docs/marked.md")).toBe("# Marked");
  });

  it.each(["docs/with space.md", "docs/ação.md"])("reads a file by a name an address can write: %s", async (file) => {
    const read = await reader();

    expect(await read(file)).toBe(FILES[file as keyof typeof FILES]);
  });

  it.each([
    "", "/docs/guide.md", "./docs/guide.md", "docs/../docs/guide.md", "docs//guide.md", "docs/", "docs/guide.md?raw", "docs/guide.md#top",
    "docs/with%20space.md", "docs\\guide.md", " docs/guide.md", "docs/guide.md ", "docs/gui\tde.md",
  ])("does not answer for %j, which an address reads another way", async (file) => {
    const read = await reader();

    expect(await read(file)).toBeUndefined();
  });

  it("does not answer for a link, which a host may follow", async () => {
    const read = await reader();

    expect(await read("docs/link.md")).toBeUndefined();
  });

  it("takes the first folder whose clone has the commit, even from inside the clone", async () => {
    const read = await openCommit([outside, path.join(outside, "missing"), other.root, path.join(clone.root, "docs")], clone.commit);

    expect(await read?.("docs/guide.md")).toBe(FILES["docs/guide.md"]);
  });

  it.each([
    ["no folder is a clone", () => [outside], () => clone.commit],
    ["no clone has the commit", () => [other.root], () => clone.commit],
    ["there is no folder to look in", () => [], () => clone.commit],
    ["the commit is not named in whole", () => [clone.root], () => clone.commit.slice(0, 12)],
    ["the commit is named by a branch", () => [clone.root], () => "HEAD"],
    ["the commit is unknown", () => [clone.root], () => UNKNOWN_COMMIT],
  ])("has no answer when %s", async (_reason, folders, commit) => {
    expect(await openCommit(folders(), commit())).toBeNull();
  });
});
