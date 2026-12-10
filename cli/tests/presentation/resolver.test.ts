import { describe, it, expect, beforeEach, vi } from "vitest";
import type { CliOptions } from "../../domain/models/cli-options";

const prompts = vi.hoisted(() => ({
  shouldRunInteractive: vi.fn<(argv: string[]) => boolean>(),
  promptConfigOnlyOptions: vi.fn<(parsed: CliOptions) => Promise<CliOptions>>(),
  promptHomeOptions: vi.fn<(parsed: CliOptions) => Promise<CliOptions>>(),
  promptDeployOptions: vi.fn<(parsed: CliOptions, detected: unknown) => Promise<CliOptions>>(),
  ensureGitRepoInteractive: vi.fn<(root: string) => Promise<void>>(),
  interactivePromptsAvailable: vi.fn<() => boolean>(),
}));
vi.mock("../../presentation/ui/prompts", () => prompts);

const gitOps = vi.hoisted(() => ({
  detectRepoFromGit: vi.fn<(root: string) => { owner: string; repo: string } | null>(),
}));
vi.mock("../../runtime/git-ops.mjs", () => gitOps);

import { resolveOptions } from "../../presentation/options/resolver";
import { DEFAULTS } from "../../presentation/options/schema";

const NO_ENV = {} as NodeJS.ProcessEnv;

function argv(...args: string[]): string[] {
  return ["node", "gitpagedocs", ...args];
}

beforeEach(() => {
  for (const mock of [...Object.values(prompts), gitOps.detectRepoFromGit]) mock.mockReset();
  prompts.interactivePromptsAvailable.mockReturnValue(false);
  prompts.shouldRunInteractive.mockReturnValue(false);
  prompts.ensureGitRepoInteractive.mockResolvedValue(undefined);
});

describe("resolveOptions", () => {
  it("returns the parsed options untouched in a non-interactive run", async () => {
    const options = await resolveOptions(argv("--build", "--owner", "acme"), NO_ENV);
    expect(options).toMatchObject({ mode: "config-only", isBuild: true, githubOwner: "acme" });
    expect(prompts.promptConfigOnlyOptions).not.toHaveBeenCalled();
  });

  it("takes a full path inside the project, given for a folder, as the folder it names there", async () => {
    const inside = `${process.cwd()}/temas/escuros`;
    const options = await resolveOptions(argv("--layoutconfig", "--layouts-dir", inside, "--output", "./site/"), NO_ENV);
    expect(options).toMatchObject({ layoutsDir: "temas/escuros", outputDir: "site" });
  });

  it("reads a full path the same way where paths start with a slash", async () => {
    const cwd = vi.spyOn(process, "cwd").mockReturnValue("/home/dev/site");
    try {
      const options = await resolveOptions(argv("--layouts-dir", "/home/dev/site/temas/", "--output", "/home/dev/site/docs"), NO_ENV);
      expect(options).toMatchObject({ layoutsDir: "temas", outputDir: "docs" });
      await expect(resolveOptions(argv("--layouts-dir", "/home/dev/site"), NO_ENV)).rejects.toThrow(/inside the project/);
      // A name written with a slash in front is still a folder of the project.
      expect((await resolveOptions(argv("--layouts-dir", "/temas/"), NO_ENV)).layoutsDir).toBe("temas");
    } finally {
      cwd.mockRestore();
    }
  });

  it("refuses the project folder itself and a folder outside it, naming the option", async () => {
    await expect(resolveOptions(argv("--layouts-dir", process.cwd()), NO_ENV)).rejects.toThrow(/^--layouts-dir .*inside the project/);
    await expect(resolveOptions(argv("--output", "../site"), NO_ENV)).rejects.toThrow(/^--output "\.\.\/site": .*outside the project/);
    await expect(resolveOptions(argv("--output", "../site"), NO_ENV)).rejects.toMatchObject({ name: "UsageError" });
  });

  it("keeps a full path given for the home as the way to it from the current folder", async () => {
    const inside = await resolveOptions(argv("--home", "--output", `${process.cwd()}/site/home`), NO_ENV);
    expect(inside.outputDir).toBe("site/home");
    const here = await resolveOptions(argv("--home", "--output", process.cwd()), NO_ENV);
    expect(here.outputDir).toBe(".");
    const relative = await resolveOptions(argv("--home", "--output", "gitpagedocshome"), NO_ENV);
    expect(relative.outputDir).toBe("gitpagedocshome");
  });

  it("fills the home defaults from the parsed path", async () => {
    const options = await resolveOptions(argv("--home", "--path", "/site/"), NO_ENV);
    expect(options.repositorySearch).toBe(DEFAULTS.home.repositorySearch);
    expect(options.basePath).toBe("/site/");

    const bare = await resolveOptions(argv("--home"), NO_ENV);
    expect(bare.basePath).toBe(DEFAULTS.home.basePath);
  });

  it("prompts for a missing owner/repo on deploy, pre-filled from git, then ensures a repo", async () => {
    prompts.interactivePromptsAvailable.mockReturnValue(true);
    gitOps.detectRepoFromGit.mockReturnValue({ owner: "detected", repo: "remote" });
    prompts.promptDeployOptions.mockImplementation(async (parsed) => ({
      ...parsed,
      githubOwner: "acme",
      githubRepo: "docs",
    }));

    const options = await resolveOptions(argv("deploy"), NO_ENV);

    expect(gitOps.detectRepoFromGit).toHaveBeenCalledWith(process.cwd());
    expect(prompts.promptDeployOptions).toHaveBeenCalledWith(
      expect.objectContaining({ shouldPush: true }),
      { owner: "detected", repo: "remote" },
    );
    expect(prompts.ensureGitRepoInteractive).toHaveBeenCalledWith(process.cwd());
    expect(options).toMatchObject({ shouldPush: true, githubOwner: "acme", githubRepo: "docs" });
    expect(prompts.shouldRunInteractive).not.toHaveBeenCalled();
  });

  it("skips the owner/repo prompt when both were given on the command line", async () => {
    prompts.interactivePromptsAvailable.mockReturnValue(true);

    const options = await resolveOptions(argv("--push", "--owner", "acme", "--repo", "docs"), NO_ENV);

    expect(gitOps.detectRepoFromGit).not.toHaveBeenCalled();
    expect(prompts.promptDeployOptions).not.toHaveBeenCalled();
    expect(prompts.ensureGitRepoInteractive).toHaveBeenCalledTimes(1);
    expect(options).toMatchObject({ githubOwner: "acme", githubRepo: "docs" });
  });

  it("takes the repository of a non-interactive deploy from the origin of the clone", async () => {
    gitOps.detectRepoFromGit.mockReturnValue({ owner: "detected", repo: "remote" });

    const options = await resolveOptions(argv("deploy"), NO_ENV);

    expect(prompts.ensureGitRepoInteractive).not.toHaveBeenCalled();
    expect(options).toMatchObject({ shouldPush: true, githubOwner: "detected", githubRepo: "remote" });
    const named = await resolveOptions(argv("--push", "--owner", "acme"), NO_ENV);
    expect(named).toMatchObject({ githubOwner: "acme", githubRepo: "remote" });
  });

  it("stops a non-interactive deploy that has no repository before anything is generated", async () => {
    gitOps.detectRepoFromGit.mockReturnValue(null);

    await expect(resolveOptions(argv("--push"), NO_ENV)).rejects.toMatchObject({
      name: "UsageError",
      message: expect.stringContaining("--owner <owner> --repo <repo>"),
    });
  });

  it("refuses a command or an option that does not exist", async () => {
    await expect(resolveOptions(argv("foo"), NO_ENV)).rejects.toMatchObject({ name: "UsageError", message: expect.stringContaining('Unknown command "foo"') });
    await expect(resolveOptions(argv("--hlep"), NO_ENV)).rejects.toThrow('Unknown option "--hlep"');
  });

  it("runs the home prompt for an interactive --home", async () => {
    prompts.shouldRunInteractive.mockReturnValue(true);
    prompts.promptHomeOptions.mockImplementation(async (parsed) => ({ ...parsed, outputDir: "answered" }));

    const options = await resolveOptions(argv("--home"), NO_ENV);

    expect(prompts.shouldRunInteractive).toHaveBeenCalledWith(argv("--home"));
    expect(options.outputDir).toBe("answered");
    expect(prompts.promptConfigOnlyOptions).not.toHaveBeenCalled();
  });

  it("runs the config-only prompt for an interactive bare invocation", async () => {
    prompts.shouldRunInteractive.mockReturnValue(true);
    prompts.promptConfigOnlyOptions.mockImplementation(async (parsed) => ({ ...parsed, githubOwner: "asked" }));

    const options = await resolveOptions(argv(), NO_ENV);

    expect(options.githubOwner).toBe("asked");
    expect(prompts.promptHomeOptions).not.toHaveBeenCalled();
  });

  it("makes sure there is a git repository when publishing was chosen at the prompts", async () => {
    prompts.shouldRunInteractive.mockReturnValue(true);
    prompts.promptConfigOnlyOptions.mockImplementation(async (parsed) => ({ ...parsed, githubOwner: "acme", githubRepo: "docs", shouldPush: true, docsPath: "git-docs" }));

    const options = await resolveOptions(argv(), NO_ENV);

    expect(prompts.ensureGitRepoInteractive).toHaveBeenCalledWith(process.cwd());
    expect(options).toMatchObject({ shouldPush: true, docsPath: "git-docs" });
  });

  it("leaves other interactive modes to their own flows", async () => {
    prompts.shouldRunInteractive.mockReturnValue(true);

    const options = await resolveOptions(argv("ai"), NO_ENV);

    expect(options.mode).toBe("ai");
    expect(prompts.promptHomeOptions).not.toHaveBeenCalled();
    expect(prompts.promptConfigOnlyOptions).not.toHaveBeenCalled();
  });
});
