import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CancelledError, UsageError } from "../../src/errors";
import { RecordedPrograms } from "../support/recorded-programs";
import { inTurn } from "../support/scripted-prompter";
import { readJson, readText } from "../support/temp-folder";
import { type Scene, run, testContext } from "../support/test-context";

const SITE = { "gitpagedocs/config.json": JSON.stringify({ site: { name: "Engine", defaultTheme: "aurora" }, versionControl: { versions: [] } }) };
const CLONE = { ...SITE, ".git/HEAD": "ref: refs/heads/main" };

/** A clone of the example repository where there is something to commit, on a machine with the GitHub CLI. */
function clone(replies: ConstructorParameters<typeof RecordedPrograms>[0] = {}): RecordedPrograms {
  return new RecordedPrograms({
    "git remote get-url origin": "https://github.com/Vidigal-code/git-page-docs-example.git",
    "git diff --cached --quiet": new Error("there are staged changes"),
    "git branch --show-current": "main",
    ...replies,
  });
}

const DEPLOY_ANSWERS = {
  "GitHub owner:": "",
  "GitHub repository:": "",
  "Folder of the site to publish under": "docs",
  "Publish gitpagedocs/ to https://vidigal-code.github.io/git-page-docs-example/docs/?": true,
};

describe.each([[["deploy"]], [["pages", "deploy"]], [["pages"]]])("gitpagedocs %j", (command) => {
  it("asks where to publish, offering the origin of the clone, and publishes the documentation the project has", async () => {
    const context = await testContext({ programs: clone(), files: CLONE, answers: DEPLOY_ANSWERS });

    await run(context, ...command);

    expect(context.prompter.asked).toEqual(Object.keys(DEPLOY_ANSWERS).map((start) => expect.stringContaining(start)));
    expect(context.startingSites).toEqual([]);
    expect(context.programs.commands).toEqual(
      expect.arrayContaining([
        "git -c core.safecrlf=false add -- gitpagedocs .github/workflows/gitpagedocs-pages.yml",
        "git -c core.safecrlf=false commit --quiet -m docs: publish the documentation site -- gitpagedocs .github/workflows/gitpagedocs-pages.yml",
        "git push -u origin main",
        "gh api -X PUT repos/Vidigal-code/git-page-docs-example/pages -f build_type=workflow",
      ]),
    );
    expect(await readText(context.cwd, ".github/workflows/gitpagedocs-pages.yml")).toContain('GITPAGEDOCS_PATH: "docs"');
    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/git-page-docs-example/docs/");
  });
});

describe("gitpagedocs deploy", () => {
  it("publishes without a question with the options of the command line", async () => {
    const context = await testContext({ programs: clone({ "git remote get-url origin": "git@github.com:ada/engine.git" }), files: CLONE });

    await run(context, "deploy", "--owner", "ada", "--repo", "engine", "--path", "manual", "-y");

    expect(context.prompter.asked).toEqual([]);
    expect(context.programs.commands).toContain("git push -u origin main");
    expect(context.out.text).toContain("Site: https://ada.github.io/engine/manual/");
  });

  it("publishes under the path saved for the project where nobody can answer", async () => {
    const config = { projects: [{ project: "my-project", publishPath: "guide" }] };
    const context = await testContext({ terminal: false, programs: clone(), files: CLONE, config });

    await run(context, "deploy");

    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/git-page-docs-example/guide/");
  });

  it("writes the starting site first in a project that has no documentation", async () => {
    const context = await testContext({ terminal: false, programs: clone(), files: { ".git/HEAD": "ref: refs/heads/main" } });

    await run(context, "deploy");

    expect(context.startingSites).toHaveLength(1);
    expect(context.programs.commands).toContain("git push -u origin main");
  });

  it("publishes at the root of the site for a slash, also when a folder is saved", async () => {
    const answers = { ...DEPLOY_ANSWERS, "Folder of the site to publish under": "/", "Publish gitpagedocs/ to https://vidigal-code.github.io/git-page-docs-example/?": true };
    const context = await testContext({ programs: clone(), files: CLONE, answers, config: { global: { publishPath: "docs" } } });

    await run(context, "deploy");

    expect(context.prompter.asked).toContain('Folder of the site to publish under ("/" is its root):');
    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/git-page-docs-example/\n");
  });

  it("publishes a site that lists its pages in its own configuration, without a version", async () => {
    const config = JSON.stringify({ site: { name: "Engine" }, routesMd: [{ id: 1, path: { en: "docs/guide.md" } }] });
    const context = await testContext({ terminal: false, programs: clone(), files: { ...CLONE, "gitpagedocs/config.json": config } });

    await run(context, "deploy");

    expect(context.startingSites).toEqual([]);
    expect(context.programs.commands).toContain("git push -u origin main");
  });

  it.each([
    [
      "in an earlier format",
      {
        "gitpagedocs/config.json": JSON.stringify({ site: { ThemeDefault: "aurora-dark" }, VersionControl: { versions: [{ id: "1.0.0", PathConfig: "gitpagedocs/docs/versions/1.0.0/config.json" }] } }),
        "gitpagedocs/docs/versions/1.0.0/config.json": "{}",
      },
    ],
    ["whose versions are gone", { "gitpagedocs/config.json": JSON.stringify({ site: {}, versionControl: { versions: [{ id: "1.0.0", path: "gitpagedocs/docs/versions/1.0.0/config.json" }] } }) }],
    ["without a configuration", { "gitpagedocs/docs/versions/1.0.0/config.json": "{}" }],
  ])("stops before it asks or changes anything over a documentation the site cannot show: %s", async (_which, files) => {
    const context = await testContext({ programs: clone(), files: { ".git/HEAD": "ref: refs/heads/main", ...files } });

    await expect(run(context, "deploy")).rejects.toThrow(
      'The site cannot show what gitpagedocs/ holds: it is in the format of an earlier version, or its files are missing. Write it again with "gitpagedocs", then publish.',
    );

    expect(context.prompter.asked).toEqual([]);
    expect(context.programs.changes).toEqual([]);
    expect(context.startingSites).toEqual([]);
  });

  it("tells when its workflow takes the place of one of the project, and where that one can be read", async () => {
    const workflow = ".github/workflows/gitpagedocs-pages.yml";
    const replacing = await testContext({ terminal: false, programs: clone(), files: { ...CLONE, [workflow]: "name: Mine\n" } });
    const fresh = await testContext({ terminal: false, programs: clone(), files: CLONE });

    await run(replacing, "deploy");
    await run(fresh, "deploy");

    expect(replacing.out.text).toContain(`Replaced ${workflow}: "git log -p -- ${workflow}" shows what it said before.`);
    expect(fresh.out.text).not.toContain("Replaced");
  });

  it("pushes nothing when the person says no", async () => {
    const answers = { "GitHub owner:": "", "GitHub repository:": "", "Folder of the site to publish under": "docs", "Publish gitpagedocs/": false };
    const context = await testContext({ programs: clone(), files: CLONE, answers });

    await expect(run(context, "deploy")).rejects.toThrow(CancelledError);

    expect(context.programs.commands.some((command) => command.startsWith("git push"))).toBe(false);
    expect(existsSync(path.join(context.cwd, ".github"))).toBe(false);
  });

  it("stops where the repository is not known and nobody can name it", async () => {
    const context = await testContext({ terminal: false, files: CLONE });

    await expect(run(context, "deploy")).rejects.toThrow('pass "--owner <owner> --repo <repo>"');
  });

  it("offers to create the git repository a folder lacks", async () => {
    const answers = { ...DEPLOY_ANSWERS, "This folder is not a git repository. Create one here (git init)?": true };
    const programs = clone();
    const context = await testContext({ programs, files: SITE, answers });
    programs.replies["git init"] = () => {
      mkdirSync(path.join(context.cwd, ".git"));
      return "";
    };

    await run(context, "deploy");

    expect(context.programs.commands).toContain("git init");
    expect(context.programs.commands).toContain("git push -u origin main");
  });

  it.each([
    ["the GitHub CLI is not installed", "gh --version", "because the GitHub CLI (gh) is not installed"],
    ["GitHub refuses the change", "gh api", "GitHub refused to set up GitHub Pages for this account"],
  ])("tells how to finish by hand when %s, down to running again the workflow that could not publish", async (_why, command, reason) => {
    const context = await testContext({ terminal: false, programs: clone({ [command]: new Error("no") }), files: CLONE });
    const repository = "https://github.com/Vidigal-code/git-page-docs-example";

    await run(context, "deploy");

    expect(context.out.notices).toContain(`${reason}: open ${repository}/settings/pages, choose "GitHub Actions" as the source, then run the workflow again in ${repository}/actions.`);
    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/git-page-docs-example/");
  });
});

describe("gitpagedocs pages actions", () => {
  it("sets GitHub Pages to be built by GitHub Actions, and nothing else", async () => {
    const answers = { "GitHub owner:": "", "GitHub repository:": "", "Set GitHub Pages of Vidigal-code/git-page-docs-example to be built by GitHub Actions?": true };
    const context = await testContext({ programs: clone(), files: CLONE, answers });

    await run(context, "pages", "actions");

    expect(context.programs.commands).toContain("gh api -X PUT repos/Vidigal-code/git-page-docs-example/pages -f build_type=workflow");
    expect(context.programs.commands.some((command) => command.startsWith("git push") || command.startsWith("git commit"))).toBe(false);
    expect(context.out.text).toContain("GitHub Pages is set to be built by GitHub Actions.");
  });

  it("says what to do when the GitHub CLI is missing or GitHub refuses", async () => {
    const missing = await testContext({ terminal: false, programs: clone({ "gh --version": new Error("not found") }), files: CLONE });
    const refused = await testContext({ terminal: false, programs: clone({ "gh api": new Error("403") }), files: CLONE });

    await expect(run(missing, "pages", "actions")).rejects.toThrow("the GitHub CLI (gh) is not installed");
    await expect(run(refused, "pages", "actions")).rejects.toThrow("GitHub refused the change for this account");
  });
});

describe("gitpagedocs password", () => {
  const PASSWORD = "open sesame";
  const answers = { "Documentation password:": PASSWORD, "Confirm the password:": PASSWORD };

  it("protects the documentation: saves the public key and shows the private one once", async () => {
    const context = await testContext({ files: SITE, answers });

    await run(context, "password");

    const site = (await readJson(context.cwd, "gitpagedocs/config.json")).site as { docsAccess: { publicKey: string } };
    expect(site).toMatchObject({ name: "Engine", defaultTheme: "aurora", docsAccess: { enabled: true } });
    expect(site.docsAccess.publicKey).toMatch(/^[0-9a-f]{32,}$/);
    const shown = /Private key[^\n]*\n\n\s+(\S+)/.exec(context.out.text)?.[1];
    expect(shown).toMatch(/^[0-9a-f]{32,}$/);
    expect(shown).not.toBe(site.docsAccess.publicKey);
    expect(context.out.text).toContain("set site.docsAccess.enabled to false in gitpagedocs/config.json");
  });

  it("never writes or shows the password", async () => {
    const context = await testContext({ files: SITE, answers });

    await run(context, "password");

    expect(await readText(context.cwd, "gitpagedocs/config.json")).not.toContain(PASSWORD);
    expect(context.out.text + context.out.notices).not.toContain(PASSWORD);
  });

  it("asks again for a password that is too short", async () => {
    const context = await testContext({ files: SITE, answers: { ...answers, "Documentation password:": inTurn("abc", PASSWORD) } });

    await run(context, "password");

    expect(context.prompter.rejected).toEqual(["Use at least 4 characters."]);
  });

  it("changes nothing when the two passwords differ", async () => {
    const context = await testContext({ files: SITE, answers: { ...answers, "Confirm the password:": "open sesame!" } });

    await expect(run(context, "password")).rejects.toThrow("The two passwords are not the same: nothing was changed.");

    expect(await readText(context.cwd, "gitpagedocs/config.json")).toBe(SITE["gitpagedocs/config.json"]);
  });

  it("needs a terminal and a site", async () => {
    const silent = await testContext({ terminal: false, files: SITE });
    const empty = await testContext({ answers });

    await expect(run(silent, "password")).rejects.toThrow(UsageError);
    await expect(run(empty, "password")).rejects.toThrow('There is no site in gitpagedocs/ yet: run "gitpagedocs" first.');
    expect(empty.prompter.asked).toEqual([]);
  });
});

describe("gitpagedocs docs", () => {
  it("writes the managed sections of README, CONTRIBUTING and SECURITY, keeping what the person wrote around them", async () => {
    const context = await testContext({ files: { "README.md": "# Engine\n\nMy own words.\n" } });

    await run(context, "docs");

    const readme = await readText(context.cwd, "README.md");
    expect(readme.startsWith("# Engine\n\nMy own words.\n")).toBe(true);
    expect(readme).toContain("<!-- gitpagedocs:start -->");
    expect(readme).toContain("gitpagedocs config");
    expect(await readText(context.cwd, "SECURITY.md")).toContain("API key");
    expect(context.out.text).toContain("README.md: managed region added.");
    expect(context.out.text).toContain("CONTRIBUTING.md: managed region added.");
  });

  it("says so when there is nothing to change", async () => {
    const context = await testContext();
    await run(context, "docs");

    await run(context, "docs");

    expect(context.out.text).toContain("README.md: already up to date.");
  });
});

describe("gitpagedocs mcp", () => {
  it.each([[["mcp", "start"]], [["mcp"]]])("starts the MCP server of the project with %j, keeping the standard output for the protocol", async (command) => {
    const context = await testContext();

    await run(context, ...command);

    expect(context.mcpStarts).toEqual([context.cwd]);
    expect(context.out.text).toBe("");
    expect(context.out.notices).toContain("Starting the MCP server over stdio (Ctrl+C stops it)");
  });
});

describe("gitpagedocs --home", () => {
  /** A checkout of the source, whose build writes the static site to frontend/out. */
  async function checkout(scene: Scene = {}) {
    const programs = new RecordedPrograms({});
    const context = await testContext({ terminal: false, files: { "frontend/package.json": "{}", ...scene.files }, ...scene, programs });
    programs.replies["npx next build frontend"] = () => {
      mkdirSync(path.join(context.cwd, "frontend/out"), { recursive: true });
      writeFileSync(path.join(context.cwd, "frontend/out/index.html"), "<html>home</html>");
      return "";
    };
    return context;
  }

  it("builds the site as static files with what is needed to serve them", async () => {
    const context = await checkout();

    await run(context, "--home");

    expect(context.startingSites).toHaveLength(1);
    expect(await readText(context.cwd, "gitpagedocshome/index.html")).toBe("<html>home</html>");
    expect(existsSync(path.join(context.cwd, "gitpagedocshome/gitpagedocs/config.json"))).toBe(true);
    expect(await readText(context.cwd, "gitpagedocshome/.env")).toContain("GITPAGEDOCS_REPOSITORY_SEARCH=false");
    for (const file of ["Dockerfile", "README.md", ".nojekyll"]) expect(existsSync(path.join(context.cwd, "gitpagedocshome", file))).toBe(true);
    expect(context.out.text).toContain("Home written to gitpagedocshome/");
  });

  it("builds with the search and the base path of the command line, into the folder of --output", async () => {
    const context = await checkout();

    await run(context, "--home", "--search", "true", "--path", "/portal/", "--output", "site");

    expect(context.programs.environments["npx next build frontend"]).toMatchObject({
      GITHUB_ACTIONS: "true",
      GITPAGEDOCS_REPOSITORY_SEARCH: "true",
      GITPAGEDOCS_BASE_PATH: "/portal",
      GITPAGEDOCS_PATH: "portal",
    });
    expect(await readText(context.cwd, "site/.env")).toContain("GITPAGEDOCS_PATH=portal");
    expect(existsSync(path.join(context.cwd, "site/index.html"))).toBe(true);
  });

  it("writes over an earlier home, and over nothing else", async () => {
    const context = await checkout({ files: { "frontend/package.json": "{}", "mine/notes.txt": "keep me" } });
    await run(context, "--home");

    await run(context, "--home");
    await expect(run(context, "--home", "--output", "mine")).rejects.toThrow("mine/ already holds files that are not an earlier home");

    expect(await readText(context.cwd, "mine/notes.txt")).toBe("keep me");
  });

  it("says where it can run when the source of the site is not here", async () => {
    const context = await testContext({ terminal: false });

    await expect(run(context, "--home")).rejects.toThrow("--home builds the site from its source: run it in a checkout of https://github.com/Vidigal-code/git-page-docs");
    expect(context.startingSites).toEqual([]);
  });

  it("refuses a folder outside the project, and the project itself", async () => {
    const context = await checkout();

    await expect(run(context, "--home", "--output", "../elsewhere")).rejects.toThrow(UsageError);
    await expect(run(context, "--home", "--output", ".")).rejects.toThrow(UsageError);
  });
});
