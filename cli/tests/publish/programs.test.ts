import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { programsIn } from "../../src/publish/programs";
import { tempFolder } from "../support/temp-folder";

describe("a program that fails", () => {
  it("is told in one line: it already printed why", async () => {
    const programs = programsIn(await tempFolder());
    const runIt = (): void => programs.run("node", ["-e", "process.exit(3)"]);

    expect(runIt).toThrow(UsageError);
    expect(runIt).toThrow("node ended with code 3: what it printed above says why.");
  });

  it("is told by its name when it is not installed", async () => {
    const programs = programsIn(await tempFolder());
    const runIt = (): void => programs.run("gitpagedocs-missing-program", []);

    expect(runIt).toThrow(UsageError);
    expect(runIt).toThrow(/gitpagedocs-missing-program.* was not found on PATH/);
  });
});
