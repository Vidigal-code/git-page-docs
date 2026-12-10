import { existsSync } from "node:fs";
import path from "node:path";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { runExecutable } from "../../runtime/exec.mjs";
import type { CliOptions } from "../../domain/models/cli-options";
import { DEFAULTS } from "../options/schema";
import { askText, askConfirm, note } from "./clack";
import { interactivePromptsAvailable, promptingEnabled } from "./tty";
import { askLayoutsSource, askLayoutsDir } from "./layouts-prompts";
import { askPublishToPages } from "./publish-prompts";

export { interactivePromptsAvailable };

/**
 * Every command prompts when it runs in a real terminal, so a bare invocation
 * reflects what the user actually needs instead of silently taking defaults.
 * CI, a piped stdin, and an explicit `--no-interactive` / `--yes` / `-y` opt out;
 * `--interactive` / `-i` remains accepted and reads the same either way.
 */
export function shouldRunInteractive(argv: string[]): boolean {
  return promptingEnabled(argv.slice(2));
}

export async function promptHomeOptions(parsed: CliOptions): Promise<CliOptions> {
  const outputDir = await askText({
    message: "Output directory:",
    defaultValue: parsed.outputDir ?? DEFAULTS.home.outputDir,
    validate: (v) => (v?.trim() ? undefined : "Required"),
  });
  const repositorySearch = await askConfirm(
    "Enable repository search home?",
    parsed.repositorySearch ?? DEFAULTS.repositorySearch,
  );
  const basePath = await askText({
    message: "Base path (e.g. git-page-docs, empty for root):",
    defaultValue: parsed.basePath ?? DEFAULTS.basePath,
  });

  return {
    ...parsed,
    outputDir: outputDir.trim(),
    repositorySearch,
    basePath: basePath?.trim() ?? "",
  };
}

/**
 * Deploy/--push needs a GitHub owner + repo. When they are missing, prompt for
 * them (pre-filled from the git `origin` remote when available) instead of
 * crashing with "`--push` requires owner and repo".
 */
export async function askOwnerRepo(
  detected: { owner: string; repo: string } | null,
  defaults?: { owner?: string; repo?: string },
): Promise<{ owner: string; repo: string }> {
  const owner = await askText({
    message: "GitHub owner (user or organization):",
    defaultValue: defaults?.owner || detected?.owner || "",
    validate: (v) => (v?.trim() ? undefined : "Owner is required."),
  });
  const repo = await askText({
    message: "GitHub repository name:",
    defaultValue: defaults?.repo || detected?.repo || "",
    validate: (v) => (v?.trim() ? undefined : "Repository is required."),
  });
  return { owner: owner.trim(), repo: repo.trim() };
}

export async function promptDeployOptions(
  parsed: CliOptions,
  detected: { owner: string; repo: string } | null,
): Promise<CliOptions> {
  note(
    "Deploy publishes gitpagedocs to GitHub Pages and needs the target\nrepository (owner/repo). Press Enter to accept a detected value.",
    "GitHub Pages deploy",
  );
  const { owner, repo } = await askOwnerRepo(detected, {
    owner: parsed.githubOwner,
    repo: parsed.githubRepo,
  });

  return {
    ...parsed,
    githubOwner: owner,
    githubRepo: repo,
  };
}

/**
 * Deploy/--push needs a git repository in the current folder. When there isn't
 * one, offer to run `git init` instead of crashing with "not a git repository".
 * In CI/non-TTY this is a no-op so the downstream guard still reports clearly.
 */
export async function ensureGitRepoInteractive(root: string): Promise<void> {
  if (existsSync(path.join(root, ".git"))) return;
  if (!interactivePromptsAvailable()) return;
  const init = await askConfirm(
    "This folder is not a git repository yet. Initialize one here (git init)?",
    true,
  );
  if (!init) {
    note("Deploy needs a git repository. Run `git init`, then retry.", "Heads up");
    return;
  }
  try {
    runExecutable("git", ["init"], { cwd: root, stdio: "ignore" });
    note("Initialized an empty git repository.", "git");
  } catch {
    note("Could not run `git init`. Initialize git manually, then retry.", "git");
  }
}

/**
 * Ask only for what the command line did not already answer, so an explicit
 * flag is never second-guessed by a prompt.
 */
const AI_QUESTION = "GitHub config I.A (optional):";
const AI_PROMPT_QUESTION = "GitHub Generate Documentation (optional):";
const AI_PROMPT_PLACEHOLDER = "Place your prompt here";

export async function promptConfigOnlyOptions(parsed: CliOptions): Promise<CliOptions> {
  const useLocalLayoutConfig = parsed.explicit.useLocalLayoutConfig
    ? parsed.useLocalLayoutConfig
    : await askLayoutsSource(parsed.useLocalLayoutConfig ?? false);

  const layoutsDir =
    useLocalLayoutConfig && !parsed.explicit.layoutsDir
      ? await askLayoutsDir(parsed.layoutsDir)
      : parsed.layoutsDir;

  const githubOwner = parsed.explicit.githubOwner
    ? parsed.githubOwner
    : await askText({
        message: "GitHub owner (optional):",
        defaultValue: parsed.githubOwner ?? "",
      });

  const githubRepo = parsed.explicit.githubRepo
    ? parsed.githubRepo
    : await askText({
        message: "GitHub repo (optional):",
        defaultValue: parsed.githubRepo ?? "",
      });

  const owner = githubOwner?.trim() ?? "";
  const repo = githubRepo?.trim() ?? "";
  const answered = { ...parsed, useLocalLayoutConfig, layoutsDir, githubOwner: owner, githubRepo: repo };
  // Writing with AI and publishing are offered only once the repository is known; every answer can be skipped.
  if (!owner || !repo) return answered;
  const useAi = await askConfirm(AI_QUESTION, false);
  const prompt = useAi ? await askText({ message: AI_PROMPT_QUESTION, placeholder: AI_PROMPT_PLACEHOLDER }) : "";
  const { publish, path: sitePath } = await askPublishToPages({ owner, repo, path: parsed.docsPath ?? "" });
  const published = publish ? { ...answered, docsPath: sitePath, basePath: sitePath } : answered;
  // The AI questions (provider, model, what to read) come next; they publish when their work is done.
  if (useAi) {
    const target = sitePath ? { owner, repo, path: sitePath } : { owner, repo };
    return { ...published, mode: "ai", aiAnswers: { prompt: prompt?.trim() ?? "", publish: publish ? target : undefined } };
  }
  return { ...published, shouldPush: publish };
}
