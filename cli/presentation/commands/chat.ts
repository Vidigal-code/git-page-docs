import readline from "node:readline";
import { createDefaultFactory } from "@gitpagedocs/tools/ai";
import {
  buildGroundedPrompt,
  FileService,
  formatSource,
  GROUNDED_ANSWER_SYSTEM,
  PROVIDER_CATALOG,
  redactSecrets,
  toErrorMessage,
  type SessionSecret,
} from "@gitpagedocs/tools";
import type { AIProvider, AiProviderId, ProviderConfig } from "@gitpagedocs/tools/ports";
import { ChatSession } from "../../ai/core/chat-session";
import { purgeStoredKeys } from "../../ai/application/purge-stored-keys";
import { resolveChatCredentials, type ResolvedChatCredentials } from "../../ai/application/resolve-chat-credentials";
import { AiConfigFileRepository } from "../../ai/infrastructure/ai-config-file";
import { clackApiKeyPrompt } from "../../ai/presentation/api-key-prompt";
import {
  ElapsedSpinner,
  accent,
  danger,
  writeChrome,
  writeContent,
} from "../ui/terminal-stream";
import type { CommandContext } from "./run-command";

/** Positions the model as a documentation assistant for the current project. */
const DEFAULT_CHAT_SYSTEM_PROMPT = [
  "You are a concise documentation and coding assistant embedded in the gitpagedocs CLI.",
  "Answer questions about the user's project, source code and documentation.",
  "Prefer short, correct, actionable answers; use GitHub-flavored markdown for code.",
].join(" ");

const EXIT_REARM_MS = 3000;

interface ChatFlags {
  provider?: string;
  model?: string;
  system?: string;
  question?: string;
  /** Answer from the files of the working directory. */
  project?: boolean;
}

/** Turns what the user typed into the text sent to the model. */
type TurnPreparer = (input: string) => Promise<string>;

const sendAsTyped: TurnPreparer = async (input) => input;

/**
 * Prepares each turn with the passages of the project most relevant to it and
 * tells the user which files they came from.
 */
function groundOnProject(root: string): TurnPreparer {
  const files = new FileService(root);
  return async (input) => {
    const grounded = buildGroundedPrompt(input, await files.readTextFiles());
    const sources = grounded.sources.map(formatSource).join(", ");
    writeChrome(sources ? `Sources: ${sources}` : "No readable project files were found.");
    return grounded.prompt;
  };
}

/** Flags that take the next argument as their value. */
const VALUE_FLAGS: ReadonlyMap<string, "provider" | "model" | "system"> = new Map([
  ["--provider", "provider"],
  ["--model", "model"],
  ["--system", "system"],
]);

function parseChatArgs(args: readonly string[]): ChatFlags {
  // args[0] is the verb ("chat"); parse flags and collect the free-text question.
  const flags: ChatFlags = {};
  const positional: string[] = [];
  for (let i = 1; i < args.length; i += 1) {
    const arg = args[i];
    const valueFlag = VALUE_FLAGS.get(arg);
    if (valueFlag) {
      // A flag without a value is ignored; otherwise its value is consumed.
      const value = args[i + 1];
      if (value !== undefined) {
        flags[valueFlag] = value;
        i += 1;
      }
    } else if (arg === "--project") {
      flags.project = true;
    } else if (!arg.startsWith("--")) {
      positional.push(arg);
    }
  }
  const question = positional.join(" ").trim();
  if (question) flags.question = question;
  return flags;
}

async function readPipedStdin(): Promise<string> {
  if (process.stdin.isTTY) return "";
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf-8").trim();
}

/** Where a chat turn is sent: the provider, its settings and the key of this run. */
interface ChatConnection {
  readonly provider: AIProvider;
  /** Settings without the key; the key is revealed only while a request is sent. */
  readonly config: ProviderConfig;
  readonly apiKey?: SessionSecret;
}

/** The error text for the terminal, with the session key removed if a provider echoed it. */
function describeTurnError(error: unknown, apiKey: SessionSecret | undefined): string {
  return redactSecrets(toErrorMessage(error), [apiKey?.reveal()]);
}

/**
 * Streams one assistant turn to stdout. Cancellation is a scoped concern: the
 * caller owns the AbortController and the stream stops the moment it aborts
 * (the async generator's cleanup tears down the HTTP request). Returns whether
 * the turn completed (false = aborted or errored).
 */
async function streamTurn(
  connection: ChatConnection,
  session: ChatSession,
  userText: string,
  signal: AbortSignal,
): Promise<boolean> {
  const { provider, config, apiKey } = connection;
  session.addUser(userText);
  const spinner = new ElapsedSpinner("Thinking");
  spinner.start();
  let full = "";
  let started = false;
  try {
    for await (const delta of provider.stream(
      { messages: session.buildRequestMessages(), system: session.system, signal },
      { ...config, apiKey: apiKey?.reveal() },
    )) {
      if (!started) {
        spinner.stop();
        started = true;
      }
      full += delta;
      writeContent(delta);
    }
    if (started) writeContent("\n");
    session.addAssistant(full);
    writeChrome(
      `${PROVIDER_CATALOG[config.providerId].label} · ${config.model} · ${spinner.elapsedSeconds().toFixed(1)}s`,
    );
    return true;
  } catch (error) {
    spinner.stop();
    if (signal.aborted || (error instanceof Error && error.name === "AbortError")) {
      if (started) writeContent("\n");
      writeChrome(danger("Interrupted."));
      // Keep the partial reply in history so follow-ups have context.
      session.addAssistant(full);
      return false;
    }
    writeChrome(danger(`Error: ${describeTurnError(error, apiKey)}`));
    return false;
  } finally {
    spinner.stop();
  }
}

/** One-shot mode: a single question in, the answer out, then exit. */
async function runOneShot(
  connection: ChatConnection,
  session: ChatSession,
  question: string,
  prepare: TurnPreparer,
): Promise<void> {
  const controller = new AbortController();
  const onSigint = () => controller.abort();
  process.on("SIGINT", onSigint);
  try {
    const ok = await streamTurn(connection, session, await prepare(question), controller.signal);
    if (!ok) process.exitCode = 1;
  } finally {
    process.off("SIGINT", onSigint);
  }
}

/** Interactive REPL: requires a TTY on both ends. */
async function runRepl(connection: ChatConnection, session: ChatSession, prepare: TurnPreparer): Promise<void> {
  const { config } = connection;
  const spec = PROVIDER_CATALOG[config.providerId];
  writeChrome(`Chat — ${spec.label} · ${config.model}`);
  writeChrome("Commands: /clear reset · /help · /exit (or Ctrl+C twice)");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stderr,
    prompt: accent("› "),
  });

  let generating: AbortController | null = null;
  let exitArmed = false;
  let exitTimer: ReturnType<typeof setTimeout> | null = null;

  rl.on("SIGINT", () => {
    if (generating) {
      generating.abort();
      return;
    }
    if (exitArmed) {
      rl.close();
      return;
    }
    exitArmed = true;
    writeChrome("Press Ctrl+C again to exit.");
    exitTimer = setTimeout(() => {
      exitArmed = false;
    }, EXIT_REARM_MS);
    rl.prompt();
  });

  rl.prompt();
  for await (const line of rl) {
    if (exitTimer) {
      clearTimeout(exitTimer);
      exitTimer = null;
    }
    exitArmed = false;
    const input = line.trim();
    if (!input) {
      rl.prompt();
      continue;
    }
    if (input === "/exit" || input === "/quit") break;
    if (input === "/clear") {
      session.clear();
      writeChrome("Conversation cleared.");
      rl.prompt();
      continue;
    }
    if (input === "/help") {
      writeChrome("Type a message to chat. /clear resets history, /exit quits, Ctrl+C interrupts a reply.");
      rl.prompt();
      continue;
    }
    generating = new AbortController();
    await streamTurn(connection, session, await prepare(input), generating.signal);
    generating = null;
    rl.prompt();
  }
  rl.close();
  writeChrome("Bye.");
}

function printSetupHelp(providerHint: string): void {
  writeChrome(danger("No AI credentials found."));
  writeChrome(`Set the API key in an environment variable (e.g. ${providerHint}) or run the command in a terminal to type it.`);
  writeChrome("The key is used for the run only and is never saved.");
  writeChrome("Then: gitpagedocs chat \"your question\"  ·  or just: gitpagedocs chat");
}

/** The first environment variable of the hinted provider, for the setup message. */
function setupEnvVarHint(providerFlag: string | undefined): string {
  const fallback = PROVIDER_CATALOG.openai.envVars[0];
  const spec = providerFlag && providerFlag in PROVIDER_CATALOG ? PROVIDER_CATALOG[providerFlag as AiProviderId] : undefined;
  return spec?.envVars[0] ?? fallback;
}

async function runChatSession(connection: ChatConnection, flags: ChatFlags, cwd: string): Promise<void> {
  const defaultSystem = flags.project ? GROUNDED_ANSWER_SYSTEM : DEFAULT_CHAT_SYSTEM_PROMPT;
  const session = new ChatSession(flags.system ?? defaultSystem);
  const prepare = flags.project ? groundOnProject(cwd) : sendAsTyped;
  const piped = await readPipedStdin();
  const oneShot = [flags.question, piped].filter(Boolean).join("\n\n").trim();

  if (oneShot) {
    await runOneShot(connection, session, oneShot, prepare);
    return;
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    writeChrome(danger("No question given and no interactive terminal available."));
    writeChrome('Usage: gitpagedocs chat "your question"');
    process.exitCode = 1;
    return;
  }

  await runRepl(connection, session, prepare);
}

/**
 * `gitpagedocs chat [question]` — interactive AI chat in the terminal.
 * Flags: --provider <id>, --model <id>, --system <prompt>, --project (answer
 * from the files of the working directory).
 * One-shot when a question is given or stdin is piped; a REPL on a TTY.
 * The API key comes from the provider's environment variable or a masked
 * prompt, stays sealed in memory for the run and is never written to disk.
 */
export async function runChat(ctx: CommandContext): Promise<void> {
  const flags = parseChatArgs(ctx.args);
  const configRepo = new AiConfigFileRepository({ projectDir: ctx.cwd });
  await purgeStoredKeys(configRepo, writeChrome);

  const creds: ResolvedChatCredentials | null = await resolveChatCredentials({
    providerOverride: flags.provider,
    modelOverride: flags.model,
    configRepo,
    apiKeyPrompt: process.stdin.isTTY ? clackApiKeyPrompt : undefined,
  });

  if (!creds) {
    printSetupHelp(setupEnvVarHint(flags.provider));
    process.exitCode = 1;
    return;
  }

  const connection: ChatConnection = {
    provider: createDefaultFactory().create(creds.providerId),
    config: { providerId: creds.providerId, model: creds.model, baseUrl: creds.baseUrl },
    apiKey: creds.apiKey,
  };

  try {
    await runChatSession(connection, flags, ctx.cwd);
  } finally {
    creds.apiKey?.destroy();
  }
}
