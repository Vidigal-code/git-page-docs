import path from "node:path";
import { describe, expect, it } from "vitest";
import { RecordedPrograms } from "../support/recorded-programs";
import { writeFiles } from "../support/temp-folder";
import { run, testContext } from "../support/test-context";

/** A machine with git and the GitHub CLI installed. */
function tools(): RecordedPrograms {
  return new RecordedPrograms({ "git --version": "git version 2.47.0", "gh --version": "gh version 2.60.0 (2026-01-01)" });
}

/** The settings file versions 0.0.38 to 0.0.58 kept at the root of a project. */
function earlierSettings(docsDir: string): string {
  return JSON.stringify({ version: 1, structure: { docsDir, layoutsDir: "gitpagelayouts" }, ai: { provider: "openai" } });
}

describe("gitpagedocs doctor, in a project where an earlier version left its settings", () => {
  it("names the file that is no longer read and where the settings are now, without failing", async () => {
    const context = await testContext({ programs: tools(), files: { ".gitpagedocsconfig": earlierSettings("gitpagedocs") } });

    await run(context, "doctor");

    const settingsFile = path.join(context.homeDir, ".gitpagedocsconfig");
    expect(context.out.text).toContain(`[!]  earlier settings  .gitpagedocsconfig in this folder is no longer read: the settings are now in ${settingsFile}`);
    expect(context.out.text).not.toContain("as the docs folder");
    expect(context.out.text).toContain("All required checks passed.");
  });

  it("tells which docs folder that file named when the project now uses another", async () => {
    const context = await testContext({ programs: tools(), files: { ".gitpagedocsconfig": earlierSettings("site-docs") } });

    await run(context, "doctor");

    expect(context.out.text).toMatch(/\[!\]\s+earlier settings\s+\.gitpagedocsconfig in this folder is no longer read: .*\n\s+it named site-docs\/ as the docs folder: keep it with "--output site-docs", or with outputDir in "gitpagedocs config"\n/);
    expect(context.out.text).toContain("All required checks passed.");
  });

  it("names the file even when it cannot be read as JSON", async () => {
    const context = await testContext({ programs: tools(), files: { ".gitpagedocsconfig": "{ not json" } });

    await run(context, "doctor");

    expect(context.out.text).toContain("[!]  earlier settings  .gitpagedocsconfig in this folder is no longer read");
    expect(context.out.text).toContain("All required checks passed.");
  });

  it("says nothing in a project without such a file", async () => {
    const context = await testContext({ programs: tools() });

    await run(context, "doctor");

    expect(context.out.text).not.toContain("earlier settings");
  });

  it("says nothing when the file of the folder is the configuration in use", async () => {
    const context = await testContext({ programs: tools(), files: { ".gitpagedocsconfig": JSON.stringify({ global: { languages: ["pt"] } }) } });
    const moved = path.join(context.cwd, ".gitpagedocsconfig");
    await writeFiles(context.homeDir, { "location.json": JSON.stringify({ configFile: moved }) });

    await run(context, "doctor");

    expect(context.out.text).not.toContain("earlier settings");
    expect(context.out.text).toContain(`[ok] configuration`);
    expect(context.out.text).toContain(moved);
  });
});
