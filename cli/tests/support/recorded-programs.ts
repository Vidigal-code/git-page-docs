import type { ProgramRunner, RunOptions } from "../../src/publish/programs";

/** What a program answers: its output, a failure, or what it does to the project before answering. */
type Reply = string | Error | (() => string);

/**
 * Stands for git and the GitHub CLI: records every command and answers from a
 * table keyed by the start of the command line. A command that is not in the
 * table succeeds and prints nothing.
 */
export class RecordedPrograms implements ProgramRunner {
  /** Every command that was run, as one line each. */
  readonly commands: string[] = [];
  /** The environment a command was given, by its command line; only the commands that were given one. */
  readonly environments: Record<string, NodeJS.ProcessEnv> = {};

  /** The table can be changed after the scene is set, once the folder of the project is known. */
  constructor(readonly replies: Record<string, Reply | Reply[]> = {}) {}

  /** The commands that changed something: a repository created, a commit, a push or a request to GitHub. */
  get changes(): string[] {
    return this.commands.filter((command) => / (init|add|commit|push|api)( |$)/.test(command));
  }

  capture(program: string, args: readonly string[]): string {
    return this.reply(program, args);
  }

  run(program: string, args: readonly string[], options?: RunOptions): void {
    if (options?.env) this.environments[[program, ...args].join(" ")] = options.env;
    this.reply(program, args);
  }

  private reply(program: string, args: readonly string[]): string {
    const line = [program, ...args].join(" ");
    this.commands.push(line);
    const key = Object.keys(this.replies).find((start) => line.startsWith(start));
    if (key === undefined) return "";
    const known = this.replies[key];
    const reply = Array.isArray(known) ? (known.length > 1 ? (known.shift() as Reply) : known[0]) : known;
    if (reply instanceof Error) throw reply;
    return typeof reply === "function" ? reply() : reply;
  }
}
