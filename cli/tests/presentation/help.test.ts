import { describe, it, expect, vi, afterEach } from "vitest";
import { CLI_COMMANDS } from "@gitpagedocs/tools";
import { helpText, OPTION_DOCS } from "../../presentation/commands/help";
import { runNewCommand } from "../../presentation/commands/run-command";
import { FLAG_OPTIONS, VALUE_OPTIONS } from "../../presentation/options/usage";

afterEach(() => vi.restoreAllMocks());

describe("help", () => {
  it("shows how the command is written, every command and every option", () => {
    const text = helpText();

    expect(text).toContain("Usage: gitpagedocs [command] [options]");
    for (const command of CLI_COMMANDS) expect(text, command.name).toContain(command.name);
    for (const option of [...FLAG_OPTIONS, ...VALUE_OPTIONS]) {
      expect(OPTION_DOCS.some((documented) => documented.usage.split(/[ ,]+/).includes(option)), option).toBe(true);
    }
    expect(text).not.toContain("`");
  });

  it.each([["help"], ["--help"], ["-h"], ["--owner", "acme", "--help"], ["update", "-h"]])("is what %j runs, and nothing else", async (...args) => {
    const printed = vi.spyOn(console, "log").mockImplementation(() => undefined);

    await expect(runNewCommand(["node", "gitpagedocs", ...args], "/pkg")).resolves.toBe(true);

    expect(printed).toHaveBeenCalledTimes(1);
    expect(String(printed.mock.calls[0][0])).toContain("Usage: gitpagedocs");
  });
});
