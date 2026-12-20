import { toErrorMessage } from "@gitpagedocs/tools/errors";
import { runExecutable, runExecutableCapture } from "../../generator.mjs";
import { UsageError } from "../errors";

/** Runs the programs a publication needs (git, the GitHub CLI) in one folder. Replaced in tests. */
export interface ProgramRunner {
  /** What the program printed. Throws when it fails or is not installed. */
  capture(program: string, args: readonly string[]): string;
  /** Runs the program showing what it prints. Throws what can be told in one line when it fails or is not installed. */
  run(program: string, args: readonly string[], options?: RunOptions): void;
}

export interface RunOptions {
  /** The environment of the program, instead of the one of the CLI. */
  env?: NodeJS.ProcessEnv;
}

/** A program that failed already printed why; one that could not be started is told by the error itself. */
function describeFailure(program: string, error: unknown): string {
  const code = error instanceof Error && "status" in error ? error.status : undefined;
  return typeof code === "number" ? `${program} ended with code ${code}: what it printed above says why.` : toErrorMessage(error);
}

/** The programs of this machine, run in `cwd`. Arguments travel as a list, never through a shell line. */
export function programsIn(cwd: string): ProgramRunner {
  return {
    capture: (program, args) => runExecutableCapture(program, args, { cwd, stdio: ["ignore", "pipe", "ignore"] }),
    run: (program, args, options) => {
      try {
        runExecutable(program, args, { cwd, stdio: "inherit", env: options?.env });
      } catch (error) {
        throw new UsageError(describeFailure(program, error), { cause: error });
      }
    },
  };
}

/** Whether a program ran to the end without failing. */
export function succeeds(programs: ProgramRunner, program: string, args: readonly string[]): boolean {
  try {
    programs.capture(program, args);
    return true;
  } catch {
    // The program is missing or ended with an error: both mean "no" here.
    return false;
  }
}
