import { GROUNDED_ANSWER_SYSTEM, type GroundedPrompt, buildGroundedPrompt, formatSource } from "@gitpagedocs/tools";
import type { AiMessage } from "@gitpagedocs/tools/ports";
import type { AiClient } from "../ai/client";
import { connect, createClient, describeConnection } from "../ai/connect";
import type { LocalProject } from "../ai/sources/local";
import { readProjectText } from "../ai/sources/project-text";
import type { CliContext } from "../context";
import { UsageError } from "../errors";
import { type ProjectOptions, type ProjectRun, localProject, openProject, siteFolders } from "../flows/project";
import { type ModelOptions, chooseModel } from "../flows/provider";
import type { LineInput } from "../ui/terminal-input";

export interface ChatOptions extends ProjectOptions, ModelOptions {
  /** What the model is told before the conversation, instead of the usual instructions. */
  system?: string;
  /** Answer from the files of the project. */
  project?: boolean;
}

const ASSISTANT_INSTRUCTIONS = [
  "You are a concise documentation and coding assistant embedded in the gitpagedocs CLI.",
  "Answer questions about the user's project, source code and documentation.",
  "Prefer short, correct, actionable answers; use GitHub-flavored markdown for code.",
].join(" ");

const HELP = "Type a message to talk. /clear forgets the conversation, /exit leaves, Ctrl+C stops a reply.";
const LEAVE_COMMANDS: ReadonlySet<string> = new Set(["/exit", "/quit"]);
const MS_PER_SECOND = 1000;

/** Turns what the person typed into what the model is sent. */
type Preparer = (typed: string) => Promise<string>;

/** The question with the passages of the project that are closest to it. */
async function ground(typed: string, project: LocalProject): Promise<GroundedPrompt & { notices: string[] }> {
  const { documents, notices } = await readProjectText(project);
  return { ...buildGroundedPrompt(typed, documents), notices };
}

/** Sends each question with what the project says about it, and tells which files that came from. */
function groundedOn(context: CliContext, project: LocalProject): Preparer {
  return async (typed) => {
    context.progress.start("Reading the project");
    const { prompt, sources, notices } = await ground(typed, project).finally(() => context.progress.stop());
    for (const notice of notices) context.out.warn(notice);
    const named = sources.map(formatSource).join(", ");
    context.out.warn(named ? `Sources: ${named}` : "No readable file was found in the project.");
    return prompt;
  };
}

async function choosePreparer(context: CliContext, run: ProjectRun, options: ChatOptions): Promise<Preparer> {
  if (!options.project) return async (typed) => typed;
  return groundedOn(context, localProject(context.cwd, await siteFolders(context, run, options)));
}

/** A conversation with a model: what was said so far, and the way each reply is written to the terminal. */
class Conversation {
  private readonly said: AiMessage[] = [];

  constructor(
    private readonly context: CliContext,
    private readonly client: AiClient,
    private readonly talk: { system: string; prepare: Preparer; label: string },
  ) {}

  forget(): void {
    this.said.length = 0;
  }

  /**
   * Asks the model and writes its reply as it arrives. A reply the person
   * stopped stays in the conversation as far as it went; a question that got
   * no reply at all is taken back, so the next one does not follow it.
   */
  async reply(typed: string, signal?: AbortSignal): Promise<void> {
    const { context } = this;
    const startedAt = context.now().getTime();
    this.said.push({ role: "user", content: await this.talk.prepare(typed) });
    let written = "";
    const onText = (piece: string): void => {
      if (written === "") context.progress.stop();
      written += piece;
      context.out.write(piece);
    };
    context.progress.start("Thinking");
    try {
      await this.client.complete({ messages: [...this.said], system: this.talk.system, signal, onText });
    } catch (error) {
      // A reply the person stopped is told below, once the line it stopped on has ended.
      if (!signal?.aborted) throw error;
    } finally {
      context.progress.stop();
      if (written === "") this.said.pop();
      else {
        context.out.write("\n");
        this.said.push({ role: "assistant", content: written });
      }
    }
    const seconds = ((context.now().getTime() - startedAt) / MS_PER_SECOND).toFixed(1);
    context.out.warn(signal?.aborted ? "Interrupted." : `${this.talk.label} · ${seconds}s`);
  }
}

/** The conversation at the terminal: one reply for each line, until the person leaves. */
async function converse(context: CliContext, conversation: Conversation, label: string): Promise<void> {
  const { out } = context;
  const lines: LineInput = context.input.lines();
  let replying: AbortController | undefined;
  let leaving = false;
  lines.onInterrupt(() => {
    if (replying) replying.abort();
    else if (leaving) lines.close();
    else {
      leaving = true;
      out.warn("Press Ctrl+C again to exit.");
    }
  });
  out.warn(`Chat with ${label}`);
  out.warn("Commands: /clear, /help, /exit (or Ctrl+C twice)");
  for (let line = await lines.next(); line !== undefined && !LEAVE_COMMANDS.has(line.trim()); line = await lines.next()) {
    leaving = false;
    const typed = line.trim();
    if (typed === "/clear") {
      conversation.forget();
      out.warn("Conversation cleared.");
    } else if (typed === "/help") {
      out.warn(HELP);
    } else if (typed !== "") {
      replying = new AbortController();
      try {
        await conversation.reply(typed, replying.signal);
      } catch (error) {
        // One reply that failed does not end the conversation: the person reads why and goes on.
        out.warn(`Error: ${(error as Error).message}`);
      }
      replying = undefined;
    }
  }
  lines.close();
  out.warn("Bye.");
}

/**
 * `gitpagedocs chat [question]`: talks to a model. With a question, on the
 * command line or piped in, it prints the answer and ends; at a terminal with
 * none it opens a conversation. The answer goes to the standard output and
 * everything around it to the error output, so the answer can be piped.
 */
export async function runChat(context: CliContext, words: readonly string[], options: ChatOptions): Promise<void> {
  const run = await openProject(context, options);
  const question = [words.join(" ").trim(), await context.input.piped()].filter(Boolean).join("\n\n");
  if (!question && !context.terminal) throw new UsageError('Give the question: gitpagedocs chat "your question", or pipe it in.');
  const choice = await chooseModel(context, run, options);
  const connection = await connect(context, choice, { canAsk: run.canAsk });
  const label = describeConnection(choice);
  const conversation = new Conversation(context, createClient(context, run.config, connection), {
    system: options.system?.trim() || (options.project ? GROUNDED_ANSWER_SYSTEM : ASSISTANT_INSTRUCTIONS),
    prepare: await choosePreparer(context, run, options),
    label,
  });
  if (question) await conversation.reply(question);
  else await converse(context, conversation, label);
}
