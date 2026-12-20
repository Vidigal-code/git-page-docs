import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const { scripts } = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf-8")) as { scripts: Record<string, string> };
/** The variables a script sets for the program it runs: `NAME=value`. */
const variablesOf = (script: string): string[] => script.match(/\b[A-Z][A-Z0-9_]*=\S+/g) ?? [];

describe("pnpm start", () => {
  it("serves the site in the mode it was built in, which its addresses and files depend on", () => {
    expect(variablesOf(scripts.start)).toEqual(["GITPAGEDOCS_REPOSITORY_SEARCH=true"]);
    expect(variablesOf(scripts.prestart)).toEqual(variablesOf(scripts.start));
  });
});
