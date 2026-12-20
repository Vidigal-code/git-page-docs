import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { GitWorkspace, configurePagesForActions, isRepositoryName } from "../../src/publish/git";
import { WORKFLOW_FILE, publishSite } from "../../src/publish/publish";
import { readSitePath, siteUrl } from "../../src/publish/site-address";
import { RecordedPrograms } from "../support/recorded-programs";
import { readText, tempFolder, writeFiles } from "../support/temp-folder";

const REPOSITORY = { owner: "Vidigal-code", repo: "git-page-docs-example" };
const FAILED = new Error("exit 1");

async function clone(files: Record<string, string> = {}): Promise<string> {
  const projectDir = await tempFolder();
  await writeFiles(projectDir, { ".git/HEAD": "ref: refs/heads/main\n", "gitpagedocs/config.json": "{}", ...files });
  return projectDir;
}

describe("the address of a site", () => {
  it("is served by GitHub Pages under the owner in lower case, at the root or in a folder", () => {
    expect(siteUrl(REPOSITORY, "")).toBe("https://vidigal-code.github.io/git-page-docs-example/");
    expect(siteUrl(REPOSITORY, "docs")).toBe("https://vidigal-code.github.io/git-page-docs-example/docs/");
  });

  it("has no folder for the repository named after its owner, which GitHub Pages serves at the root", () => {
    expect(siteUrl({ owner: "Ada", repo: "ada.github.io" }, "")).toBe("https://ada.github.io/");
    expect(siteUrl({ owner: "ada", repo: "Ada.GitHub.io" }, "docs")).toBe("https://ada.github.io/docs/");
    expect(siteUrl({ owner: "Ada", repo: "someone.github.io" }, "")).toBe("https://ada.github.io/someone.github.io/");
  });

  it("reads the folder as it was written, and refuses what the workflow cannot serve", () => {
    expect(readSitePath("")).toEqual({ path: "" });
    expect(readSitePath(" /docs/ ")).toEqual({ path: "docs" });
    expect(readSitePath("\\docs")).toEqual({ path: "docs" });
    expect(readSitePath("docs/api")).toHaveProperty("problem");
    expect(readSitePath("..")).toHaveProperty("problem");
    expect(readSitePath("my docs")).toHaveProperty("problem");
  });

  it("knows what GitHub accepts as the name of an owner or of a repository", () => {
    expect(isRepositoryName("Vidigal-code")).toBe(true);
    expect(isRepositoryName("energy_bill.parser")).toBe(true);
    expect(isRepositoryName("two words")).toBe(false);
    expect(isRepositoryName("a/b")).toBe(false);
  });
});

describe("GitWorkspace", () => {
  it("names the branch main where git cannot tell", () => {
    expect(new GitWorkspace("/project", new RecordedPrograms({ "git branch": FAILED })).currentBranch()).toBe("main");
    expect(new GitWorkspace("/project", new RecordedPrograms({ "git branch": "docs" })).currentBranch()).toBe("docs");
  });

  it("commits only the given paths and pushes the branch", async () => {
    const programs = new RecordedPrograms({ "git diff --cached --quiet": FAILED, "git branch --show-current": "main" });

    const result = new GitWorkspace(await clone(), programs).push(["gitpagedocs", WORKFLOW_FILE], REPOSITORY);

    expect(result).toEqual({ branch: "main", committed: true });
    expect(programs.commands).toEqual([
      "git branch --show-current",
      "git remote get-url origin",
      `git -c core.safecrlf=false add -- gitpagedocs ${WORKFLOW_FILE}`,
      `git diff --cached --quiet -- gitpagedocs ${WORKFLOW_FILE}`,
      `git -c core.safecrlf=false commit --quiet -m docs: publish the documentation site -- gitpagedocs ${WORKFLOW_FILE}`,
      "git push -u origin main",
    ]);
  });

  it("adds the origin of a repository that has none, and still pushes when nothing changed", async () => {
    const programs = new RecordedPrograms({ "git remote get-url origin": FAILED, "git branch --show-current": "main" });

    const result = new GitWorkspace(await clone(), programs).push(["gitpagedocs"], REPOSITORY);

    expect(result.committed).toBe(false);
    expect(programs.commands).toContain("git remote add origin https://github.com/Vidigal-code/git-page-docs-example.git");
    expect(programs.commands.some((command) => command.startsWith("git commit"))).toBe(false);
    expect(programs.commands.at(-1)).toBe("git push -u origin main");
  });

  it("brings in what the remote has when the first push is refused", async () => {
    const programs = new RecordedPrograms({ "git push": [FAILED, ""], "git branch --show-current": "main" });

    new GitWorkspace(await clone(), programs).push(["gitpagedocs"], REPOSITORY);

    expect(programs.commands.slice(-3)).toEqual(["git push -u origin main", "git pull --rebase --autostash origin main", "git push -u origin main"]);
  });

  it("says what to do when the push is refused again, and when the folder is not a repository", async () => {
    const refused = new RecordedPrograms({ "git push": FAILED, "git branch --show-current": "main" });
    const repository = new GitWorkspace(await clone(), refused);
    const plainFolder = new GitWorkspace(await tempFolder(), new RecordedPrograms());

    expect(() => repository.push(["gitpagedocs"], REPOSITORY)).toThrow(/git push -u origin main/);
    expect(() => plainFolder.push(["gitpagedocs"], REPOSITORY)).toThrow(UsageError);
  });
});

describe("configurePagesForActions", () => {
  it("says that the GitHub CLI is missing", () => {
    expect(configurePagesForActions(new RecordedPrograms({ "gh --version": FAILED }), REPOSITORY, "main")).toBe("github-cli-missing");
  });

  it("tries each form of the request until one is accepted", () => {
    const programs = new RecordedPrograms({ "gh api -X PUT repos/Vidigal-code/git-page-docs-example/pages -f build_type=workflow": FAILED });

    expect(configurePagesForActions(programs, REPOSITORY, "main")).toBe("configured");
    expect(programs.commands).toHaveLength(3);
  });

  it("says that GitHub refused every form", () => {
    expect(configurePagesForActions(new RecordedPrograms({ "gh api": FAILED }), REPOSITORY, "main")).toBe("refused");
  });
});

describe("publishSite", () => {
  it("writes the workflow, commits the site with what declares its folders, and returns the address", async () => {
    const projectDir = await clone({ "gitpagedocsconfig.json": "{}", "gitpagelayouts/config.json": "{}" });
    const programs = new RecordedPrograms({ "git diff --cached --quiet": FAILED, "git branch --show-current": "main" });

    const result = await publishSite(projectDir, { repository: REPOSITORY, sitePath: "docs", docsFolder: "gitpagedocs", layoutsFolder: "gitpagelayouts" }, programs);

    expect(result).toEqual({ url: "https://vidigal-code.github.io/git-page-docs-example/docs/", branch: "main", committed: true, workflowReplaced: false, pages: "configured" });
    expect(programs.commands).toContain(`git -c core.safecrlf=false add -- gitpagedocs ${WORKFLOW_FILE} gitpagedocsconfig.json gitpagelayouts`);
    const workflow = await readText(projectDir, WORKFLOW_FILE);
    expect(workflow).toContain('GITPAGEDOCS_PATH: "docs"');
    expect(workflow).toContain('branches: ["main"]');
  });

  it("tells whether the workflow took the place of one that said something else, whatever the endings of its lines", async () => {
    const projectDir = await clone({ [WORKFLOW_FILE]: "name: Mine\n" });
    const publish = async (): Promise<boolean> => {
      const programs = new RecordedPrograms({ "git branch --show-current": "main" });
      return (await publishSite(projectDir, { repository: REPOSITORY, sitePath: "", docsFolder: "gitpagedocs", layoutsFolder: "gitpagelayouts" }, programs)).workflowReplaced;
    };

    expect(await publish()).toBe(true);
    await writeFiles(projectDir, { [WORKFLOW_FILE]: (await readText(projectDir, WORKFLOW_FILE)).replaceAll("\n", "\r\n") });
    expect(await publish()).toBe(false);
  });

  it("leaves out the layouts folder a project does not have", async () => {
    const projectDir = await clone();
    const programs = new RecordedPrograms({ "git branch --show-current": "main" });

    await publishSite(projectDir, { repository: REPOSITORY, sitePath: "", docsFolder: "gitpagedocs", layoutsFolder: "gitpagelayouts" }, programs);

    expect(programs.commands).toContain(`git -c core.safecrlf=false add -- gitpagedocs ${WORKFLOW_FILE}`);
    expect(existsSync(path.join(projectDir, WORKFLOW_FILE))).toBe(true);
  });
});
