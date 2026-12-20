import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { GitWorkspace } from "../../src/publish/git";
import { RecordedPrograms } from "../support/recorded-programs";
import { run, testContext } from "../support/test-context";

function originAt(address: string): GitWorkspace {
  return new GitWorkspace("/project", new RecordedPrograms({ "git remote get-url origin": address }));
}

describe("the repository on GitHub an origin points to", () => {
  it.each([
    "https://github.com/Ada/engine.git",
    "https://github.com/Ada/engine",
    "https://github.com/Ada/engine/",
    "http://github.com/Ada/engine.git",
    "https://www.github.com/Ada/engine.git",
    "https://GitHub.com/Ada/engine.git",
    "https://ada:ghp_0123456789@github.com/Ada/engine.git",
    "git@github.com:Ada/engine.git",
    "git@github.com:Ada/engine",
    "ssh://git@github.com/Ada/engine.git",
    "ssh://git@ssh.github.com:443/Ada/engine.git",
    "git://github.com/Ada/engine.git",
  ])("is read from %s", (address) => {
    expect(originAt(address).originRepository()).toEqual({ owner: "Ada", repo: "engine" });
  });

  it("keeps the dots of a name and drops only the .git at its end", () => {
    expect(originAt("https://github.com/Ada/engine.io.git").originRepository()).toEqual({ owner: "Ada", repo: "engine.io" });
  });

  it.each([
    "C:/work/scn/origin.git",
    "C:\\work\\scn\\origin.git",
    "/srv/git/scn/origin.git",
    "../scn/origin.git",
    "file:///srv/git/scn/origin.git",
    "https://gitlab.com/Ada/engine.git",
    "git@gitlab.com:Ada/engine.git",
    "https://github.com.example.org/Ada/engine.git",
    "https://example.org/github.com/Ada/engine.git",
    "https://github.com/Ada",
    "https://github.com/Ada/engine/extra",
    "git@github.com:Ada",
  ])("is none for %s", (address) => {
    const workspace = originAt(address);

    expect(workspace.originRepository()).toBeUndefined();
    expect(workspace.origin()).toEqual({ kind: "elsewhere" });
  });

  it("tells a clone without an origin from one whose origin is somewhere else", () => {
    const none = new GitWorkspace("/project", new RecordedPrograms({ "git remote get-url origin": new Error("No such remote 'origin'") }));

    expect(none.origin()).toEqual({ kind: "none" });
    expect(originAt("https://github.com/Ada/engine.git").origin()).toEqual({ kind: "github", repository: { owner: "Ada", repo: "engine" } });
  });
});

describe("publishing from a clone whose origin is not the repository that was named", () => {
  const CLONE = { ".git/HEAD": "ref: refs/heads/main" };

  function cloneOf(address: string): RecordedPrograms {
    return new RecordedPrograms({
      "git remote get-url origin": address,
      "git diff --cached --quiet": new Error("there are staged changes"),
      "git branch --show-current": "main",
      "gh --version": "gh version 2.60.0",
    });
  }

  it("stops before anything is written when the origin is another repository on GitHub", async () => {
    const context = await testContext({ terminal: false, programs: cloneOf("https://github.com/Ada/other.git"), files: CLONE });

    const attempt = run(context, "--push", "--owner", "Ada", "--repo", "engine");

    await expect(attempt).rejects.toThrow(UsageError);
    await expect(attempt).rejects.toThrow('The origin of this clone is Ada/other on GitHub, not Ada/engine: publish with "--owner Ada --repo other"');
    expect(context.programs.changes).toEqual([]);
    expect(context.startingSites).toEqual([]);
  });

  it("stops when the origin is not on GitHub, and keeps its address to itself", async () => {
    const context = await testContext({ terminal: false, programs: cloneOf("https://ada:glpat-secret@gitlab.com/Ada/engine.git"), files: CLONE });

    const failure = await run(context, "deploy", "--owner", "Ada", "--repo", "engine").then(
      () => new Error("The publication did not fail."),
      (caught: unknown) => caught as Error,
    );

    expect(failure).toBeInstanceOf(UsageError);
    expect(failure.message).toContain("The origin of this clone is not a repository on GitHub");
    expect(failure.message).toContain("git remote set-url origin https://github.com/Ada/engine.git");
    expect(failure.message).not.toContain("glpat-secret");
    expect(context.programs.changes).toEqual([]);
  });

  it("does not take a clone of something else for a repository on GitHub", async () => {
    const context = await testContext({ terminal: false, programs: cloneOf("C:/work/scn/origin.git"), files: CLONE });

    await expect(run(context, "--push")).rejects.toThrow('pass "--owner <owner> --repo <repo>"');
    expect(context.programs.changes).toEqual([]);
  });

  it("takes the names as GitHub does, whatever their case", async () => {
    const context = await testContext({ terminal: false, programs: cloneOf("https://github.com/Vidigal-code/git-page-docs-example.git"), files: CLONE });

    await run(context, "--push", "--owner", "vidigal-code", "--repo", "Git-Page-Docs-Example", "--path", "docs");

    expect(context.programs.commands).toContain("git push -u origin main");
    expect(context.out.text).toContain("Site: https://vidigal-code.github.io/Git-Page-Docs-Example/docs/");
  });

  it("publishes from a repository that has no origin yet, which gets the one that was named", async () => {
    const programs = new RecordedPrograms({ "git remote get-url origin": new Error("No such remote 'origin'"), "git branch --show-current": "main" });
    const context = await testContext({ terminal: false, programs, files: CLONE });

    await run(context, "--push", "--owner", "Ada", "--repo", "engine");

    expect(context.programs.commands).toContain("git remote add origin https://github.com/Ada/engine.git");
    expect(context.programs.commands).toContain("git push -u origin main");
  });
});
