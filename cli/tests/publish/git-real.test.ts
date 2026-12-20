import { mkdirSync, realpathSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { GitWorkspace } from "../../src/publish/git";
import { type ProgramRunner, programsIn } from "../../src/publish/programs";
import { type Publication, WORKFLOW_FILE, publishSite } from "../../src/publish/publish";
import { readText, tempFolder, writeFiles } from "../support/temp-folder";

const COMMIT_MESSAGE = "docs: publish the documentation site";
const REPOSITORY = { owner: "Vidigal-code", repo: "git-page-docs-example" };
const PUBLICATION: Publication = { repository: REPOSITORY, sitePath: "docs", docsFolder: "gitpagedocs", layoutsFolder: "gitpagelayouts" };

/**
 * The git of this machine, run in a folder, and nothing else: the GitHub CLI
 * is refused, so a test never reaches GitHub. What git prints is kept out of
 * the test output.
 */
function gitIn(cwd: string): ProgramRunner {
  const real = programsIn(cwd);
  const onlyGit = (program: string): void => {
    if (program !== "git") throw new Error(`${program} is not run in this test.`);
  };
  return {
    capture: (program, args) => {
      onlyGit(program);
      return real.capture(program, args);
    },
    run: (program, args) => {
      onlyGit(program);
      real.capture(program, args);
    },
  };
}

function git(cwd: string, ...args: string[]): string {
  return gitIn(cwd).capture("git", args);
}

function identify(repository: string, name: string): void {
  git(repository, "config", "user.email", `${name}@example.com`);
  git(repository, "config", "user.name", name);
  git(repository, "config", "commit.gpgsign", "false");
}

interface Clone {
  base: string;
  /** The project, a repository whose origin is the bare one. */
  work: string;
  origin: string;
}

/** A project with documentation that was never committed, and the bare repository it pushes to. */
async function cloneWithOrigin(): Promise<Clone> {
  const base = await tempFolder("gitpagedocs-git-");
  const origin = path.join(base, "origin.git");
  const work = path.join(base, "work");
  mkdirSync(work);
  git(base, "init", "--bare", "-b", "main", origin);
  git(work, "init", "-b", "main");
  identify(work, "writer");
  git(work, "remote", "add", "origin", origin);
  await writeFiles(work, { "gitpagedocs/config.json": '{ "marker": "v1" }\n' });
  return { base, work, origin };
}

/** Someone else commits to the origin, as happens between two publications. */
async function commitFromAnotherClone({ base, origin }: Clone, files: Record<string, string>, message: string): Promise<void> {
  const other = path.join(base, "other");
  git(base, "clone", "-b", "main", origin, other);
  identify(other, "other");
  await writeFiles(other, files);
  git(other, "add", "--all");
  git(other, "commit", "-m", message);
  git(other, "push", "origin", "main");
}

function originLog(origin: string): string[] {
  return git(origin, "log", "--format=%s", "main").split(/\r?\n/).filter(Boolean);
}

function publishedFiles(origin: string): string[] {
  return git(origin, "ls-tree", "-r", "--name-only", "main").split(/\r?\n/);
}

describe("the repository of a project, with the git of this machine", { timeout: 60_000 }, () => {
  it("reads the owner and the repository from the origin, however its address is written", async () => {
    const { work } = await cloneWithOrigin();
    const workspace = new GitWorkspace(work, gitIn(work));

    git(work, "remote", "set-url", "origin", "https://github.com/Vidigal-code/git-page-docs-example.git");
    const overHttps = workspace.originRepository();
    git(work, "remote", "set-url", "origin", "git@github.com:ada/engine.git");
    const overSsh = workspace.originRepository();

    expect(overHttps).toEqual(REPOSITORY);
    expect(overSsh).toEqual({ owner: "ada", repo: "engine" });
    expect(workspace.currentBranch()).toBe("main");
  });

  it("knows nothing about a folder that is not a repository, and names its first branch main", async () => {
    const folder = await tempFolder("gitpagedocs-git-");
    const workspace = new GitWorkspace(folder, gitIn(folder));

    expect(workspace.exists()).toBe(false);
    expect(workspace.originRepository()).toBeUndefined();
    expect(workspace.currentBranch()).toBe("main");
    expect(workspace.enclosingRepository()).toBeUndefined();
  });

  it("finds the repository around a folder, and none around its root", async () => {
    const { work } = await cloneWithOrigin();
    const inside = path.join(work, "gitpagedocs");

    const enclosing = new GitWorkspace(inside, gitIn(inside)).enclosingRepository();

    expect(realpathSync.native(enclosing as string)).toBe(realpathSync.native(work));
    expect(new GitWorkspace(work, gitIn(work)).enclosingRepository()).toBeUndefined();
  });
});

describe("publishing with the git of this machine", { timeout: 60_000 }, () => {
  it("commits the documentation with its workflow and pushes the branch", async () => {
    const { work, origin } = await cloneWithOrigin();

    const result = await publishSite(work, PUBLICATION, gitIn(work));

    expect(result).toEqual({ url: "https://vidigal-code.github.io/git-page-docs-example/docs/", branch: "main", committed: true, workflowReplaced: false, pages: "github-cli-missing" });
    expect(originLog(origin)).toEqual([COMMIT_MESSAGE]);
    expect(publishedFiles(origin)).toEqual([WORKFLOW_FILE, "gitpagedocs/config.json"]);
    expect(git(work, "rev-parse", "--abbrev-ref", "main@{upstream}")).toBe("origin/main");
  });

  it("commits what it publishes and nothing else the person has changed or staged", async () => {
    const { work, origin } = await cloneWithOrigin();
    await writeFiles(work, { "src/app.ts": "export {};\n", "notes.txt": "mine\n" });
    git(work, "add", "src/app.ts");

    await publishSite(work, PUBLICATION, gitIn(work));

    expect(publishedFiles(origin)).toEqual([WORKFLOW_FILE, "gitpagedocs/config.json"]);
    expect(git(work, "status", "--porcelain").split(/\r?\n/)).toEqual(["A  src/app.ts", "?? notes.txt"]);
  });

  it("pushes without a new commit when the documentation is what the repository already has", async () => {
    const { work, origin } = await cloneWithOrigin();
    await publishSite(work, PUBLICATION, gitIn(work));

    const again = await publishSite(work, PUBLICATION, gitIn(work));

    expect(again.committed).toBe(false);
    expect(originLog(origin)).toEqual([COMMIT_MESSAGE]);
  });

  it("commits and pushes nothing from a clone that is on no branch", async () => {
    const { work, origin } = await cloneWithOrigin();
    await publishSite(work, PUBLICATION, gitIn(work));
    git(work, "checkout", "--detach");
    await writeFiles(work, { "gitpagedocs/config.json": '{ "marker": "v2" }\n' });

    await expect(publishSite(work, PUBLICATION, gitIn(work))).rejects.toThrow("This clone is on no branch (detached HEAD)");

    expect(new GitWorkspace(work, gitIn(work)).currentBranch()).toBeUndefined();
    expect(git(work, "status", "--porcelain").trim()).toBe("M gitpagedocs/config.json");
    expect(originLog(origin)).toEqual([COMMIT_MESSAGE]);
  });

  it("commits folders with other names together with the file that declares them", async () => {
    const { work, origin } = await cloneWithOrigin();
    await writeFiles(work, {
      "docs/config.json": "{}\n",
      "layouts/config.json": "{}\n",
      "gitpagedocsconfig.json": '{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }\n',
    });

    await publishSite(work, { ...PUBLICATION, docsFolder: "docs", layoutsFolder: "layouts" }, gitIn(work));

    expect(publishedFiles(origin)).toEqual([WORKFLOW_FILE, "docs/config.json", "gitpagedocsconfig.json", "layouts/config.json"]);
  });

  it("brings in what the remote received meanwhile and pushes again", async () => {
    const clone = await cloneWithOrigin();
    await publishSite(clone.work, PUBLICATION, gitIn(clone.work));
    await commitFromAnotherClone(clone, { "README.md": "hello\n" }, "unrelated change");
    await writeFiles(clone.work, { "gitpagedocs/config.json": '{ "marker": "v2" }\n' });

    const result = await publishSite(clone.work, PUBLICATION, gitIn(clone.work));

    expect(result.committed).toBe(true);
    expect(originLog(clone.origin)).toEqual([COMMIT_MESSAGE, "unrelated change", COMMIT_MESSAGE]);
  });

  it("brings it in also while another file of the project is being changed, and leaves that file as it is", async () => {
    const clone = await cloneWithOrigin();
    await writeFiles(clone.work, { "notes.txt": "one\n" });
    git(clone.work, "add", "notes.txt");
    git(clone.work, "commit", "-m", "notes");
    await publishSite(clone.work, PUBLICATION, gitIn(clone.work));
    await commitFromAnotherClone(clone, { "README.md": "hello\n" }, "unrelated change");
    await writeFiles(clone.work, { "notes.txt": "mine\n", "gitpagedocs/config.json": '{ "marker": "v2" }\n' });

    await publishSite(clone.work, PUBLICATION, gitIn(clone.work));

    expect(originLog(clone.origin)).toEqual([COMMIT_MESSAGE, "unrelated change", COMMIT_MESSAGE, "notes"]);
    expect(git(clone.work, "status", "--porcelain").trim()).toBe("M notes.txt");
    // Git may write the file back with the line endings of the machine.
    expect((await readText(clone.work, "notes.txt")).trimEnd()).toBe("mine");
  });

  it("stops, saying what to do, when the same page changed here and on the remote", async () => {
    const clone = await cloneWithOrigin();
    await publishSite(clone.work, PUBLICATION, gitIn(clone.work));
    await commitFromAnotherClone(clone, { "gitpagedocs/config.json": '{ "marker": "theirs" }\n' }, "remote edit");
    await writeFiles(clone.work, { "gitpagedocs/config.json": '{ "marker": "mine" }\n' });

    const failure = await publishSite(clone.work, PUBLICATION, gitIn(clone.work)).then(
      () => new Error("The publication did not fail."),
      (caught: unknown) => caught as Error,
    );

    expect(failure).toBeInstanceOf(UsageError);
    expect(failure.message).toContain('The documentation was committed, but "main" could not be pushed, also after bringing in what the remote has');
    expect(originLog(clone.origin)).toEqual(["remote edit", COMMIT_MESSAGE]);
  });
});
