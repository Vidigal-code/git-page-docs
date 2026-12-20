import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ScriptedProvider } from "../support/scripted-provider";
import { readJson, writeFiles } from "../support/temp-folder";
import { type TestContext, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const CONSENT = "gitpagedocs/ already holds documentation";
const PLAN = JSON.stringify({ pages: [{ slug: "overview", title: "Overview", description: "What it is", sources: ["README.md"] }] });
const PAGE = "<doc-title>Overview</doc-title>\n<doc-description>About it.</doc-description>\n<doc-page>\n# Overview\n\nText.\n</doc-page>";
const PROJECT = { project: "my-project", provider: "Anthropic (Claude)", languages: ["en"] };

function manifest(version: string): string {
  return JSON.stringify({ name: "engine", version });
}

/** A project documented at version 2.1.0 that then moved to 2.2.0. */
async function documentedThenReleased(behavior: Record<string, unknown>): Promise<TestContext> {
  const context = await testContext({
    config: { projects: [PROJECT], config: behavior },
    files: { "README.md": "# Engine\nRuns things.", "package.json": manifest("2.1.0") },
    provider: new ScriptedProvider({ "You plan the documentation": PLAN, "You write one page": PAGE }),
    answers: { "Anthropic (Claude) API key:": KEY, [CONSENT]: true },
  });
  await run(context, "document");
  await writeFiles(context.cwd, { "package.json": manifest("2.2.0") });
  return context;
}

async function listedVersions(context: TestContext): Promise<string[]> {
  const site = await readJson(context.cwd, "gitpagedocs/config.json");
  return (site.versionControl as { versions: { id: string }[] }).versions.map((version) => version.id);
}

function pageOf(context: TestContext, version: string): string {
  return path.join(context.cwd, `gitpagedocs/docs/versions/${version}/en/md/overview.md`);
}

describe("gitpagedocs document, in a project already documented at an earlier version", () => {
  it("keeps the earlier version listed next to the new one, without a question", async () => {
    const context = await documentedThenReleased({});

    await run(context, "document");

    expect(await listedVersions(context)).toEqual(["2.2.0", "2.1.0"]);
    expect(existsSync(pageOf(context, "2.1.0"))).toBe(true);
    expect(existsSync(pageOf(context, "2.2.0"))).toBe(true);
    expect(context.prompter.asked.filter((question) => question.startsWith(CONSENT))).toEqual([]);
  });

  it("removes the earlier version, once the person agrees, when earlier versions are not kept", async () => {
    const context = await documentedThenReleased({ versionControl: false });

    await run(context, "document");

    expect(await listedVersions(context)).toEqual(["2.2.0"]);
    expect(existsSync(pageOf(context, "2.1.0"))).toBe(false);
    expect(existsSync(pageOf(context, "2.2.0"))).toBe(true);
    expect(context.prompter.asked.filter((question) => question.startsWith(CONSENT))).toEqual([expect.stringContaining("removes version 2.1.0")]);
  });
});
