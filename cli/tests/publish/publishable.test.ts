import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { GitWorkspace } from "../../src/publish/git";
import { RecordedPrograms } from "../support/recorded-programs";
import { type Scene, type TestContext, run, testContext } from "../support/test-context";

const INSIDE_A_REPOSITORY = { "git rev-parse --show-toplevel": "/work/engine" };
const ON_NO_BRANCH = { "git branch --show-current": "" };
const CLONE = { ".git/HEAD": "ref: refs/heads/main" };

/** A project a model can document, with an origin on GitHub; `replies` say what its git answers besides that. */
function project(replies: Record<string, string>, files: Scene["files"] = {}): Promise<TestContext> {
  return testContext({
    terminal: false,
    config: { projects: [{ project: "my-project", provider: "Anthropic (Claude)" }] },
    env: { ANTHROPIC_API_KEY: "sk-ant-test-0123456789abcdef" },
    files: { "README.md": "# Engine", ...files },
    programs: new RecordedPrograms({ "git remote get-url origin": "https://github.com/Ada/engine.git", "git branch --show-current": "main", ...replies }),
  });
}

/** Nothing was written, sent to a model, committed or pushed. */
function expectUntouched(context: TestContext): void {
  expect(context.programs.changes).toEqual([]);
  expect(context.startingSites).toEqual([]);
  expect(context.provider.requests).toEqual([]);
}

describe.each([[["--push"]], [["document", "--push"]], [["deploy"]]])("a publication that could not end well, with gitpagedocs %j", (command) => {
  it("stops in a folder inside a repository: GitHub only runs the workflow at the root", async () => {
    const context = await project(INSIDE_A_REPOSITORY);

    const attempt = run(context, ...command);

    await expect(attempt).rejects.toThrow(UsageError);
    await expect(attempt).rejects.toThrow('This folder is inside the git repository /work/engine: GitHub only runs the workflow at its root. Publish from there; "--output <folder>" keeps the documentation in a folder of it.');
    expectUntouched(context);
  });

  it("stops in a clone that is on no branch, which has nothing to push", async () => {
    const context = await project(ON_NO_BRANCH, CLONE);

    const attempt = run(context, ...command);

    await expect(attempt).rejects.toThrow(UsageError);
    await expect(attempt).rejects.toThrow('switch to the one the site is published from with "git switch <branch>"');
    expectUntouched(context);
  });
});

describe("the repository around a folder", () => {
  it("is known from a folder inside it, and there is none around its root or where git finds no repository", async () => {
    const inside = new GitWorkspace("/work/engine/docs", new RecordedPrograms(INSIDE_A_REPOSITORY));
    const nowhere = new GitWorkspace("/work/engine/docs", new RecordedPrograms({ "git rev-parse": new Error("not a git repository") }));
    const { cwd: root } = await testContext({ files: CLONE });

    expect(inside.enclosingRepository()).toBe("/work/engine");
    expect(nowhere.enclosingRepository()).toBeUndefined();
    expect(new GitWorkspace(root, new RecordedPrograms(INSIDE_A_REPOSITORY)).enclosingRepository()).toBeUndefined();
  });
});
