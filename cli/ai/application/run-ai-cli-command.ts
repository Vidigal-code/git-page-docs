import { AiCommandService } from "./ai-command";
import { createAiProvider } from "./ai-provider-factory";
import { purgeStoredKeys } from "./purge-stored-keys";
import { FileSystemAdapter, type FilePayload } from "../infrastructure/file-system-adapter";
import {
  AiConfigFileRepository,
} from "../infrastructure/ai-config-file";
import type { AiCliRunPlan, AiCliRunSummary, AiGuidedAnswers, PublishTarget } from "../core/models/ai-cli-config";
import { promptMissingDirectories, runAiInteractivePrompt } from "../presentation/ai-prompts";
import { retrieveContext } from "@gitpagedocs/tools";
import { DOCUMENTATION_RETRIEVAL_FOCUS, GITPAGEDOCS_DOC_SYSTEM_PROMPT, resolveAiContextChars } from "../config";
import { parseAiPages, type AiDocPage } from "./docs-pattern";
import { writeVersionDocs } from "../infrastructure/version-docs-writer";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { PACKAGE_VERSION } from "../../contracts/doc-versions.mjs";

const LANGUAGE_TO_LABEL: Record<string, string> = {
  pt: "Portuguese",
  en: "English",
  es: "Español",
};

function aggregateFilesPayload(files: FilePayload[]): string {
  return files
    .map((file) => `\n\n--- FILE: ${file.filePath} ---\n\n${file.content}`)
    .join("");
}

interface GenerationPayload {
  readonly text: string;
  /** True when the sources did not fit and only the most relevant passages were kept. */
  readonly limited: boolean;
}

/**
 * The source text sent to the model. Sources that fit the context are sent
 * whole; larger ones are reduced to the passages most relevant to the
 * documentation being written, so a big repository does not overflow the model.
 */
function buildGenerationPayload(files: FilePayload[], guidance: string, maxChars: number): GenerationPayload {
  const whole = aggregateFilesPayload(files);
  if (whole.length <= maxChars) return { text: whole, limited: false };

  const documents = files.map((file) => ({ path: file.filePath, content: file.content }));
  const query = `${DOCUMENTATION_RETRIEVAL_FOCUS} ${guidance}`;
  return { text: retrieveContext(documents, query, { maxChars }).context, limited: true };
}

function buildLanguagePrompt(basePrompt: string, language: "pt" | "en" | "es"): string {
  const languageLabel = LANGUAGE_TO_LABEL[language] ?? language;
  const authorGuidance = basePrompt?.trim() ? `Additional author guidance:\n${basePrompt.trim()}\n\n` : "";
  return (
    `${GITPAGEDOCS_DOC_SYSTEM_PROMPT}\n\n` +
    authorGuidance +
    `Output language: write every page Title and body 100% in ${languageLabel}. ` +
    `Keep each page slug lowercase-kebab and in English so the languages line up.`
  );
}

async function collectFilesWithInteractiveFallback(
  fileSystem: FileSystemAdapter,
  initialPaths: string[],
): Promise<{ files: FilePayload[]; scanned: string[]; skipped: string[] }> {
  let queue = [...initialPaths];
  let scanned: string[] = [];
  let skipped: string[] = [];
  const files: FilePayload[] = [];

  while (queue.length > 0) {
    const { existing, missing } = fileSystem.splitExistingDirectories(queue);
    scanned = [...scanned, ...existing];

    for (const directory of existing) {
      const directoryFiles = await fileSystem.readDirectoryRecursively(directory);
      files.push(...directoryFiles);
    }

    if (!missing.length) break;

    const fallback = await promptMissingDirectories(missing);
    if (fallback.abort) {
      skipped = [...skipped, ...missing];
      break;
    }

    if (!fallback.replacementPaths.length) {
      skipped = [...skipped, ...missing];
      break;
    }

    queue = fallback.replacementPaths;
  }

  return {
    files,
    scanned,
    skipped,
  };
}

/** Factory seam so tests can inject a deterministic provider (DIP). */
export type AiProviderFactory = typeof createAiProvider;

export async function executeAiRunPlan(
  plan: AiCliRunPlan,
  cwd: string,
  createProvider: AiProviderFactory = createAiProvider,
): Promise<AiCliRunSummary> {
  const provider = createProvider({
    provider: plan.config.ai.provider,
    model: plan.config.ai.model,
    apiKey: plan.apiKey,
    baseUrl: plan.config.ai.baseUrl,
  });

  const aiService = new AiCommandService(provider);
  const fileSystem = new FileSystemAdapter(cwd);

  const { files, scanned, skipped } = await collectFilesWithInteractiveFallback(
    fileSystem,
    plan.config.ai.paths,
  );

  if (!files.length) {
    return {
      scannedDirectories: scanned,
      skippedDirectories: skipped,
      scannedFilesCount: 0,
      outputs: [],
    };
  }

  const payload = buildGenerationPayload(files, plan.config.ai.contextPrompt, resolveAiContextChars());
  const pagesByLang: Partial<Record<"pt" | "en" | "es", AiDocPage[]>> = {};

  for (const language of plan.config.ai.languages) {
    const prompt = buildLanguagePrompt(plan.config.ai.contextPrompt, language);
    const markdown = await aiService.runGeneration(payload.text, prompt);
    pagesByLang[language] = parseAiPages(markdown);
  }

  // Wire the AI pages into the latest documentation version (gitpagedocs pattern).
  const versionId = PACKAGE_VERSION as string;
  const result = await writeVersionDocs({ cwd, versionId, pagesByLang });

  return {
    scannedDirectories: scanned,
    skippedDirectories: skipped,
    scannedFilesCount: files.length,
    outputs: result.files,
    pages: result.slugs,
    ...(payload.limited ? { contextLimited: true } : {}),
  };
}

export interface RunAiCliCommandOptions {
  cwd: string;
  onInfo?: (message: string) => void;
  /** Provided by the composition root to scaffold the base gitpagedocs/ tree
   * (so the version config.json exists before AI pages are wired into it). */
  onScaffold?: (publish?: PublishTarget) => Promise<void>;
  /** The GitHub repository of the working directory, suggested when asking where to publish. */
  detectRepository?: () => PublishTarget | null;
  /** What the guided flow already asked: the instructions and where to publish. */
  answered?: AiGuidedAnswers;
}

export interface RunAiCliCommandResult {
  summary: AiCliRunSummary;
  runConfigScaffold: boolean;
  /** The repository the user chose to publish to; absent keeps the files local. */
  publish?: PublishTarget;
}

/**
 * Folders corrected while running replace the ones first typed in the saved
 * configuration, so the next run starts from folders that exist.
 */
async function rememberScannedPaths(repository: AiConfigFileRepository, config: AiCliRunPlan["config"], scanned: string[]): Promise<void> {
  const typed = config.ai.paths;
  const unchanged = scanned.length === typed.length && scanned.every((folder, index) => folder === typed[index]);
  if (unchanged || scanned.length === 0) return;
  await repository.write({ ...config, ai: { ...config.ai, paths: scanned } });
}

export async function runAiCliCommand(options: RunAiCliCommandOptions): Promise<RunAiCliCommandResult> {
  const logInfo = options.onInfo ?? (() => undefined);
  const configRepo = new AiConfigFileRepository({ projectDir: options.cwd });
  await purgeStoredKeys(configRepo, logInfo);

  const plan = await runAiInteractivePrompt(await configRepo.read(), options.detectRepository?.() ?? null, options.answered);
  try {
    if (plan.saveConfig) {
      await configRepo.write(plan.config);
      logInfo(`[gitpagedocs:ai] Configuration saved to ${configRepo.getConfigPath()} (the API key is not saved)`);
    }

    // Build the base gitpagedocs structure BEFORE generation so the version
    // config.json exists and the AI pages can be wired into it.
    if (plan.runConfigScaffold && options.onScaffold) {
      logInfo("[gitpagedocs] Generating base gitpagedocs structure...");
      await options.onScaffold(plan.publish);
    }

    const summary = await executeAiRunPlan(plan, options.cwd);
    if (plan.saveConfig) await rememberScannedPaths(configRepo, plan.config, summary.scannedDirectories);
    return { summary, runConfigScaffold: plan.runConfigScaffold, publish: plan.publish };
  } finally {
    plan.apiKey?.destroy();
  }
}
