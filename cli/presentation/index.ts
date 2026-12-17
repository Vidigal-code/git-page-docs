#!/usr/bin/env node
import type { PublishTarget } from "../ai/core/models/ai-cli-config";
import { pagesSiteUrl } from "./ui/publish-prompts";

import path from "node:path";
import { fileURLToPath } from "node:url";
import { printBanner, printCredits } from "./ui/banner";
import { resolveOptions } from "./options/resolver";
import { runNewCommand } from "./commands/run-command";
import { dispatchMode } from "../application/use-cases/dispatch-mode";
import type {
  CliRuntimeParams,
  CliCommandContext,
  ConfigOnlyRuntimePort,
  HomeRuntimePort,
} from "../application/ports/cli-runtime-ports";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { buildConfigArtifacts } from "../builders/config-orchestrator.mjs";
import { ProjectFoldersFile } from "../settings/project-folders-file";
import { ProjectSettingsStore } from "../settings/project-settings-store";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { createThemeTemplate } from "../builders/theme-template.mjs";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { LAYOUTS } from "../data/layouts.mjs";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { executeConfigOnly, publishGeneratedArtifacts } from "../application/config-only/handler.mjs";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { detectRepoFromGit } from "../runtime/git-ops.mjs";
import { ConfigurationError, toErrorMessage } from "@gitpagedocs/tools";
import { isUsageError } from "./options/usage-error";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { executeHome } from "../application/home/handler.mjs";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { createConfigOnlyRuntime } from "../infrastructure/config-only/runtime.mjs";
// @ts-expect-error .mjs modules are runtime-only in this package.
import { createHomeRuntime } from "../infrastructure/home/runtime.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = process.cwd();
// cli/ is the published package root (bin = cli/index.mjs). scriptDir is
// cli/presentation, so pkgRoot = cli/ and the bundled prebuilt/ ships at
// cli/prebuilt — works identically in-repo and when installed via npm.
const pkgRoot = path.join(scriptDir, "..");
const prebuiltDir = path.join(pkgRoot, "prebuilt");

const params: CliRuntimeParams = {
  root,
  pkgRoot,
  prebuiltDir,
  buildConfigArtifacts,
  createThemeTemplate,
  layouts: LAYOUTS,
};

/** Tells the site where the documentation is when its folders are not the standard ones; before a push, which publishes the file. */
async function declareFolders(options: { outputDir: string; layoutsDir: string }): Promise<void> {
  const declaration = await new ProjectFoldersFile(root).declare({ docsDir: options.outputDir, layoutsDir: options.layoutsDir });
  if (!declaration) return;
  const { file, created, structure } = declaration;
  if (created) {
    console.log(`[gitpagedocs] Folders declared in ${file}: commit it, the site reads it to find the documentation.`);
  } else if (structure.docsDir !== options.outputDir) {
    console.log(`[gitpagedocs] ${file} points the site to ${structure.docsDir}/, not to ${options.outputDir}/: change it to show this documentation.`);
  }
}

/** A project always carries its settings file: the first generation records the folders in use. */
async function rememberStructure(): Promise<void> {
  const store = new ProjectSettingsStore();
  if (await store.locate()) return;
  const location = await store.ensure();
  console.log(`[gitpagedocs] Settings saved to ${path.basename(location.path)} (edit them with "gitpagedocs config").`);
}

async function main(): Promise<void> {
  // Commands that own stdout get no banner/credits: `mcp start` (the MCP stdio
  // channel) and `chat` (streamed model output must be the only thing on stdout).
  const jsonRequested = process.argv[2] === "info" && process.argv.includes("--json");
  const stdoutOwnedByCommand = process.argv[2] === "mcp" || process.argv[2] === "chat" || jsonRequested;
  if (!stdoutOwnedByCommand) printBanner();

  // New informational/utility commands (version, doctor, provider, models,
  // config, mcp, update) are handled before the legacy flag flow. Alias verbs
  // (init, document, deploy, pages) are mapped in the parser and fall through.
  if (await runNewCommand(process.argv, pkgRoot)) {
    if (!stdoutOwnedByCommand) printCredits();
    return;
  }

  const options = await resolveOptions(process.argv, process.env);

  const configOnlyRuntime = createConfigOnlyRuntime() as ConfigOnlyRuntimePort;
  const homeRuntime = createHomeRuntime() as HomeRuntimePort;
  await dispatchMode(options, params, {
    runConfigOnly: async (context) => {
      const safePrebuiltDir =
        typeof context.prebuiltDir === "string"
          ? context.prebuiltDir
          : path.join(String(context.pkgRoot ?? process.cwd()), "prebuilt");
      await declareFolders(context.options);
      await executeConfigOnly(
        {
          ...context,
          prebuiltDir: safePrebuiltDir,
        },
        configOnlyRuntime,
      );
      await rememberStructure();
    },
    runHome: async (context) => {
      await executeHome(context, homeRuntime);
    },
    runAi: async (context) => {
      console.log("[gitpagedocs] Starting AI CLI...");
      const safePrebuiltDir =
        typeof context.prebuiltDir === "string"
          ? context.prebuiltDir
          : path.join(String(context.pkgRoot ?? process.cwd()), "prebuilt");
      // @ts-ignore
      const { runAiCliCommand } = await import("../ai/application/run-ai-cli-command.ts");
      const result = await runAiCliCommand({
        cwd: process.cwd(),
        onInfo: (message: string) => console.log(message),
        // Scaffold the base gitpagedocs/ structure before AI pages are wired in.
        detectRepository: () => knownRepository(context.options),
        answered: context.options.aiAnswers,
        onScaffold: async (target?: PublishTarget) => {
          await declareFolders(context.options);
          await executeConfigOnly({ ...context, options: publishOptions(context.options, target), prebuiltDir: safePrebuiltDir }, configOnlyRuntime);
        },
      });

      if (result.summary.scannedFilesCount === 0) {
        console.log("[gitpagedocs:ai] No eligible files were found in the specified paths.");
        return;
      }

      const pages = result.summary.pages ?? [];
      console.log(
        `\nGeneration complete. GitPageDocs pages: ${pages.join(", ") || "(none)"}`,
      );
      const outputCount = result.summary.outputs.length;
      console.log(
        `[gitpagedocs:ai] ${outputCount} Markdown ${outputCount === 1 ? "file" : "files"} generated and linked to the latest version's config.json.`,
      );

      if (result.summary.contextLimited) {
        console.log(
          "[gitpagedocs:ai] The sources exceeded the context size, so the most relevant passages were sent. Set GITPAGEDOCS_AI_CONTEXT_CHARS to send more.",
        );
      }

      if (result.publish && outputCount > 0) {
        await publishDocumentation(result.publish, context, configOnlyRuntime);
      }
    },
  });
  printCredits();
}

/** The run options pointed at the repository, and the path of its site, the user chose to publish to. */
function publishOptions<T extends { githubOwner: string; githubRepo: string; docsPath: string; basePath: string }>(options: T, target?: PublishTarget): T {
  if (!target) return options;
  const sitePath = target.path ?? options.docsPath;
  return { ...options, githubOwner: target.owner, githubRepo: target.repo, docsPath: sitePath, basePath: sitePath };
}

/** The repository answered at the prompts of this run, or the one of the git remote. */
function knownRepository(options: { githubOwner: string; githubRepo: string }): PublishTarget | null {
  if (options.githubOwner && options.githubRepo) return { owner: options.githubOwner, repo: options.githubRepo };
  return detectRepoFromGit(process.cwd());
}

/**
 * Commits and pushes the generated documentation. A failure keeps the generated
 * files, is reported with its cause and marks the run as failed.
 */
async function publishDocumentation(
  target: PublishTarget,
  context: CliCommandContext,
  runtime: ConfigOnlyRuntimePort,
): Promise<void> {
  console.log(`[gitpagedocs:ai] Publishing to ${target.owner}/${target.repo}...`);
  try {
    await publishGeneratedArtifacts({ options: publishOptions(context.options, target), root: context.root }, runtime);
  } catch (error) {
    console.error(`[gitpagedocs:ai] Publishing failed: ${toErrorMessage(error)}`);
    console.error(`[gitpagedocs:ai] The generated files were kept. Fix the problem and run: gitpagedocs deploy --owner ${target.owner} --repo ${target.repo}`);
    process.exitCode = 1;
    return;
  }
  console.log(`[gitpagedocs:ai] Published. The site will be available at ${pagesSiteUrl(target.owner, target.repo, target.path ?? context.options.docsPath ?? "")} once the Pages workflow finishes.`);
}

main().catch((err: unknown) => {
  // What the user can put right is said in one line; anything else keeps its stack to be reported.
  if (isUsageError(err) || err instanceof ConfigurationError) console.error(`[gitpagedocs] ${err.message}`);
  else console.error("Failed to create Git Page Docs scaffold.", err);
  process.exitCode = 1;
});
