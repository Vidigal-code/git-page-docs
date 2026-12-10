import path from "node:path";
import type { CliOptions } from "../../domain/models/cli-options";
import { parseCliOptions } from "./parser";
import {
  shouldRunInteractive,
  promptConfigOnlyOptions,
  promptHomeOptions,
  promptDeployOptions,
  ensureGitRepoInteractive,
  interactivePromptsAvailable,
} from "../ui/prompts";
import { DEFAULTS } from "./schema";
import { UsageError } from "./usage-error";
import { assertUsage } from "./usage";
import { resolveProjectFolder } from "../../contracts/project-folder.mjs";
import { ProjectSettingsStore } from "../../settings/project-settings-store";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { detectRepoFromGit } from "../../runtime/git-ops.mjs";

/** Folders the command line leaves out come from the settings file of the project. */
async function applyProjectStructure(parsed: CliOptions): Promise<CliOptions> {
  if (parsed.mode === "home") return parsed;
  const { structure } = await new ProjectSettingsStore().read();
  return {
    ...parsed,
    outputDir: parsed.explicit.outputDir ? parsed.outputDir : structure.docsDir,
    layoutsDir: parsed.explicit.layoutsDir ? parsed.layoutsDir : structure.layoutsDir,
  };
}

/** A folder given on the command line, as the folder of the project it names. */
function projectFolder(option: string, value: string): string {
  const resolved = resolveProjectFolder(value, process.cwd());
  if ("problem" in resolved) throw new UsageError(`${option} "${value}": ${resolved.problem}`);
  return resolved.folder;
}

/**
 * The home is built wherever it is asked for: a full path is kept as the way
 * to it from the current folder, which is how every step joins it.
 */
function fromHere(folder: string): string {
  if (!path.isAbsolute(folder)) return folder;
  return path.relative(process.cwd(), folder).split(path.sep).join("/") || ".";
}

/**
 * Both folders are written inside the project and stored in its configuration
 * relative to it, so a full path given for either is brought to that form, or
 * refused, before anything is written.
 */
function settleProjectFolders(parsed: CliOptions): CliOptions {
  if (parsed.mode === "home") return { ...parsed, outputDir: fromHere(parsed.outputDir) };
  return {
    ...parsed,
    outputDir: parsed.explicit.outputDir ? projectFolder("--output", parsed.outputDir) : parsed.outputDir,
    layoutsDir: parsed.explicit.layoutsDir ? projectFolder("--layouts-dir", parsed.layoutsDir) : parsed.layoutsDir,
  };
}

/**
 * Pushing needs the owner and the repository. Where nobody can be asked, they
 * come from the origin of the clone; without one, the command stops here,
 * before anything is generated.
 */
function withRepository(parsed: CliOptions): CliOptions {
  if (parsed.githubOwner && parsed.githubRepo) return parsed;
  const detected = detectRepoFromGit(process.cwd()) as { owner: string; repo: string } | null;
  if (!detected) {
    throw new UsageError('Pushing needs the GitHub owner and repository: pass "--owner <owner> --repo <repo>", or run it in a clone whose origin is on GitHub.');
  }
  return { ...parsed, githubOwner: parsed.githubOwner || detected.owner, githubRepo: parsed.githubRepo || detected.repo };
}

export async function resolveOptions(argv: string[], env: NodeJS.ProcessEnv): Promise<CliOptions> {
  assertUsage(argv.slice(2));
  const parsed = settleProjectFolders(await applyProjectStructure(parseCliOptions(argv, env)));

  if (parsed.mode === "home") {
    parsed.repositorySearch = parsed.repositorySearch ?? DEFAULTS.home.repositorySearch;
    parsed.basePath = parsed.basePath ?? parsed.docsPath ?? DEFAULTS.home.basePath;
  }

  // `deploy` / `--push` need owner + repo AND a git repo. If anything is
  // missing, prompt interactively (owner/repo pre-filled from the git origin
  // remote; offer to `git init`) instead of throwing. In CI/non-TTY the origin
  // of the clone answers, or the command stops before generating anything.
  if (parsed.shouldPush && !interactivePromptsAvailable()) return withRepository(parsed);
  if (parsed.shouldPush) {
    let resolved = parsed;
    if (!parsed.githubOwner || !parsed.githubRepo) {
      const detected = detectRepoFromGit(process.cwd()) as { owner: string; repo: string } | null;
      resolved = await promptDeployOptions(parsed, detected);
    }
    await ensureGitRepoInteractive(process.cwd());
    return resolved;
  }

  // Every command prompts in a real terminal; shouldRunInteractive owns the
  // CI / piped-stdin / --no-interactive opt-outs, and each prompt asks only for
  // what the command line left unanswered.
  if (!shouldRunInteractive(argv)) return parsed;

  if (parsed.mode === "home") return settleProjectFolders(await promptHomeOptions(parsed));
  if (parsed.mode === "config-only") {
    const answered = await promptConfigOnlyOptions(parsed);
    // Publishing was chosen at the prompts: it needs a git repository, as the push option does.
    if (answered.shouldPush) await ensureGitRepoInteractive(process.cwd());
    return answered;
  }

  return parsed;
}
