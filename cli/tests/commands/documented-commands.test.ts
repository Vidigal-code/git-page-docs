import { CLI_COMMANDS } from "@gitpagedocs/tools";
import type { Command } from "commander";
import { describe, expect, it } from "vitest";
import { buildProgram } from "../../src/program";
import { testContext } from "../support/test-context";

/** Every command of the program, as the words that run it: ["config", "get"]. */
function commandPaths(parent: Command, prefix: string[] = []): string[][] {
  return parent.commands.flatMap((command) => {
    const path = [...prefix, command.name()];
    return [path, ...commandPaths(command, path)];
  });
}

/** The words of the documented list: names and summaries, without what marks arguments and code. */
function documentedWords(): Set<string> {
  const text = CLI_COMMANDS.map(({ name, summary }) => `${name} ${summary}`).join(" ");
  return new Set(text.split(/[^a-z:]+/i).filter(Boolean));
}

describe("the commands the documentation lists", () => {
  it("name every command of the program", async () => {
    const program = buildProgram(await testContext());
    const documented = documentedWords();

    const missing = commandPaths(program).filter((path) => !path.every((word) => documented.has(word)));

    expect(missing).toEqual([]);
  });

  it("start with a command the program has", async () => {
    const program = buildProgram(await testContext());
    // What the help of the program lists, its own `help` command included.
    const known = new Set(program.createHelp().visibleCommands(program).map((command) => command.name()));

    const unknown = CLI_COMMANDS.map(({ name }) => name.split(" ")[0]).filter((first) => !first.startsWith("[") && !known.has(first));

    expect(unknown).toEqual([]);
  });
});
