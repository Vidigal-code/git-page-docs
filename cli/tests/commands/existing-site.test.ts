import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { compactSiteIcons } from "@gitpagedocs/tools/config-format";
import { describe, expect, it } from "vitest";
import { DOC_VERSIONS, buildRootConfig } from "../../generator.mjs";
import { RecordedPrograms } from "../support/recorded-programs";
import { ScriptedProvider } from "../support/scripted-provider";
import { readJson, readText } from "../support/temp-folder";
import { type Scene, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const PROTECTION = { enabled: true, publicKey: "0a1b2c" };
const CONFIG = "gitpagedocs/config.json";
const PLAN = JSON.stringify({ pages: [{ slug: "overview", title: "Overview", description: "What it is", sources: ["README.md"] }] });
const PAGE = "<doc-title>Overview</doc-title>\n<doc-description>About it.</doc-description>\n<doc-page>\n# Overview\n\nText.\n</doc-page>";
const SETTINGS = { projects: [{ project: "my-project", provider: "Anthropic (Claude)", languages: ["en"] }] };

/** The configuration of a site as a generation writes it, with the changes of the person. */
function siteOf(changes: Record<string, unknown>, versions: readonly string[] = []): string {
  const { site, versionControl } = buildRootConfig();
  const listed = versionControl.versions.filter((version) => versions.includes(version.id));
  return JSON.stringify({ site: { ...compactSiteIcons(site), ...changes }, versionControl: { ...versionControl, versions: listed } });
}

/** A project with a protected site, about to be documented by a model. */
function documented(changes: Partial<Scene> = {}): Scene {
  return {
    config: SETTINGS,
    files: { "README.md": "# Engine\nRuns things.", ".git/HEAD": "ref: refs/heads/main", [CONFIG]: siteOf({ docsAccess: PROTECTION }) },
    provider: new ScriptedProvider({ "You plan the documentation": PLAN, "You write one page": PAGE }),
    answers: { "Anthropic (Claude) API key:": KEY },
    ...changes,
  };
}

/** A clone of a repository on GitHub where there is something to commit. */
function clone(): RecordedPrograms {
  return new RecordedPrograms({
    "git remote get-url origin": "https://github.com/Ada/engine.git",
    "git diff --cached --quiet": new Error("there are staged changes"),
    "git branch --show-current": "main",
  });
}

/** What is answered at a terminal to have a site written and nothing else. */
const ONLY_THE_SITE = { "Layout source": "official", "GitHub owner (optional):": "", "GitHub repo (optional):": "", "GitHub IA (optional):": "none" };

describe("a protected site", () => {
  it("stays protected when its documentation is written again and published", async () => {
    const context = await testContext(documented({ programs: clone() }));

    await run(context, "document", "--push", "--path", "docs");

    const site = (await readJson(context.cwd, CONFIG)).site as Record<string, unknown>;
    expect(site).toMatchObject({ docsAccess: PROTECTION, name: "my-project" });
    expect(context.programs.commands).toContain("git push -u origin main");
  });

  it("hands what it says to the generator of the starting site too", async () => {
    const context = await testContext({ terminal: false, files: { [CONFIG]: siteOf({ docsAccess: PROTECTION }) } });

    await run(context);

    expect(context.replacedSites.map((existing) => existing?.config?.own.site)).toEqual([expect.objectContaining({ docsAccess: PROTECTION })]);
  });
});

describe("a project with a documentation of its own, when the site is written without an AI", () => {
  const VERSION = "gitpagedocs/docs/versions/1.0.0";
  const entry = { ...buildRootConfig().versionControl.versions[0], id: "1.0.0", path: `${VERSION}/config.json` };
  const files = { [CONFIG]: JSON.stringify({ site: { name: "Engine" }, versionControl: { versions: [entry] } }), [`${VERSION}/config.json`]: "{}", [`${VERSION}/en/md/index.md`]: "# My words\n" };

  it("keeps it, without a question, and tells so", async () => {
    const context = await testContext({ config: {}, files, answers: ONLY_THE_SITE });

    await run(context);

    expect(context.prompter.asked).toEqual(Object.keys(ONLY_THE_SITE));
    expect(context.out.text).toContain("gitpagedocs/ already holds documentation: its pages were left as they are.");
    expect(context.out.text).not.toContain("Copy of what was replaced");
    expect(await readText(context.cwd, `${VERSION}/en/md/index.md`)).toBe("# My words\n");
  });
});

describe("where the layouts of a site that exists come from", () => {
  const inProject = { layoutsConfigPathOfficial: false, layoutsConfigPath: "gitpagelayouts/config.json", layoutsConfigPathTemplates: "gitpagelayouts/templates" };
  const elsewhere = { layoutsConfigPathOfficial: false, layoutsConfigPath: "https://github.com/Ada/themes/blob/main/config.json" };

  it.each([
    ["the official ones", {}, "official"],
    ["the ones generated in the project", inProject, "local"],
    ["the ones it has at another address", elsewhere, "current"],
  ])("is offered first: %s", async (_source, layouts, offered) => {
    const context = await testContext({ config: {}, files: { [CONFIG]: siteOf(layouts) }, answers: ONLY_THE_SITE });

    await run(context);

    expect(context.prompter.offered["Layout source"]).toBe(offered);
  });

  it("stays at its address when the person says so", async () => {
    const context = await testContext({ config: {}, files: { [CONFIG]: siteOf(elsewhere) }, answers: { ...ONLY_THE_SITE, "Layout source": "current" } });

    await run(context);

    expect(context.startingSites.map((site) => site.localLayouts)).toEqual([undefined]);
  });

  it("is left as it is where nobody can answer, unless --layoutconfig chooses", async () => {
    const files = { [CONFIG]: siteOf(elsewhere) };
    const silent = await testContext({ terminal: false, files });
    const chosen = await testContext({ terminal: false, files });

    await run(silent);
    await run(chosen, "--layoutconfig");

    expect(silent.startingSites.map((site) => site.localLayouts)).toEqual([undefined]);
    expect(chosen.startingSites.map((site) => site.localLayouts)).toEqual([true]);
  });

  it("tells whether the layouts were written or were already there", async () => {
    const fresh = await testContext({ terminal: false });
    const again = await testContext({ terminal: false, files: { "gitpagelayouts/config.json": "{}" } });

    await run(fresh, "--layoutconfig");
    await run(again, "--layoutconfig");

    expect(fresh.out.text).toContain("Layouts written to gitpagelayouts/.");
    expect(again.out.text).toContain("gitpagelayouts/ already holds layouts: they were left as they are.");
  });
});

describe("the starting site, when the project gets a documentation of its own", () => {
  it("gives way without a question, and what was in it is copied first: its pages may have been edited", async () => {
    const [newest] = DOC_VERSIONS;
    const page = `gitpagedocs/docs/versions/${newest}/en/md/index.md`;
    const context = await testContext(documented({ files: { "README.md": "# Engine", [CONFIG]: siteOf({}, [newest]), [`gitpagedocs/docs/versions/${newest}/config.json`]: "{}", [page]: "# My words\n" } }));

    await run(context, "document");

    const [copy] = readdirSync(path.join(context.homeDir, "backups/my-project"));
    expect(existsSync(path.join(context.cwd, page))).toBe(false);
    expect(await readText(path.join(context.homeDir, "backups/my-project", copy), page)).toBe("# My words\n");
    expect(context.prompter.asked).toEqual(["Anthropic (Claude) API key:"]);
  });
});

describe("a site whose configuration is written in another format", () => {
  const TYPESCRIPT = { "gitpagedocs/config.ts": 'export default { site: { name: "Engine", defaultTheme: "aurora-light" }, versionControl: { versions: [] } };\n' };

  it("is published as it is by deploy, with no starting site over it", async () => {
    const context = await testContext({ terminal: false, programs: clone(), files: { ...TYPESCRIPT, ".git/HEAD": "ref: refs/heads/main" } });

    await run(context, "deploy");

    expect(context.startingSites).toEqual([]);
    expect(context.programs.commands).toContain("git push -u origin main");
  });

  it("is told which file the site reads once its documentation is written again", async () => {
    const context = await testContext(documented({ files: { "README.md": "# Engine", ...TYPESCRIPT } }));

    await run(context, "document");

    expect((await readJson(context.cwd, CONFIG)).site).toMatchObject({ name: "Engine", defaultTheme: "aurora-light" });
    expect(context.out.notices).toContain("The site now reads gitpagedocs/config.json, written from gitpagedocs/config.ts: the earlier file is no longer read and can be deleted.");
  });
});
