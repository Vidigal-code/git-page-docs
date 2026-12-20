import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { projectVersion } from "../../src/flows/project-version";
import { runCli } from "../../src/run";
import { ScriptedProvider } from "../support/scripted-provider";
import { tempFolder, writeFiles } from "../support/temp-folder";
import { type Scene, testContext } from "../support/test-context";

/** A project that can be documented without a question, with the given `package.json`. */
function documentable(manifest: string): Scene {
  return {
    terminal: false,
    files: { "README.md": "# Engine", "package.json": manifest },
    config: { global: { provider: "Anthropic (Claude)", languages: ["en"] } },
    env: { ANTHROPIC_API_KEY: "sk-ant-test-0123456789abcdef" },
    provider: new ScriptedProvider(),
  };
}

describe("the version a documentation is written for", () => {
  it.each([
    ["the one of package.json", { "package.json": '{ "version": " 2.1.0-beta.1+build.5 " }' }, "2.1.0-beta.1+build.5"],
    ["1.0.0 without a package.json", {}, "1.0.0"],
    ["1.0.0 when package.json gives none", { "package.json": '{ "name": "engine", "version": "" }' }, "1.0.0"],
  ])("is %s", async (_case, files, version) => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, files);

    expect(await projectVersion(projectDir)).toBe(version);
  });

  it("cannot be read from a broken package.json, which is named in one line", async () => {
    const context = await testContext(documentable('{ "version": '));

    expect(await runCli(context, ["document"])).toBe(1);

    expect(context.out.notices).toMatch(/^Error: package\.json is not valid JSON \(.+\)\. Fix it, then run the command again\.$/);
  });

  it.each(["../../../../elsewhere", "..", "1.0/2", "1.0\\2", "a b"])("names a folder, so %j is refused before anything is read or written", async (version) => {
    const context = await testContext(documentable(JSON.stringify({ version })));

    expect(await runCli(context, ["document"])).toBe(1);

    expect(context.out.notices).toBe(`Error: The version of package.json, "${version}", cannot name a folder of the documentation: write one such as 1.2.3.`);
    expect(context.provider.requests).toEqual([]);
    expect(existsSync(path.join(context.cwd, "gitpagedocs"))).toBe(false);
  });
});
