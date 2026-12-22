import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { UsageError } from "../../src/errors";
import { RecordedPrograms } from "../support/recorded-programs";
import { ScriptedProvider } from "../support/scripted-provider";
import { readJson, readText, writeFiles } from "../support/temp-folder";
import { type Scene, type TestContext, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const VERSION = "gitpagedocs/docs/versions/2.1.0";
const contextFile = (language: string, docsFolder = "gitpagedocs"): string => `${docsFolder}/docs/versions/2.1.0/${language}/jsoncontext/contextjsondocs.json`;

const PLAN = JSON.stringify({
  pages: [
    { slug: "overview", title: "Visão geral", description: "O que é o projeto", sources: ["README.md"] },
    { slug: "usage", title: "Uso", description: "Como usar", sources: ["src/main.ts"] },
  ],
});

function page(title: string, markdown: string): string {
  return `<doc-title>${title}</doc-title>\n<doc-description>About ${title}.</doc-description>\n<doc-page>\n${markdown}\n</doc-page>`;
}

function model(): ScriptedProvider {
  return new ScriptedProvider({
    "You plan the documentation": PLAN,
    "You write one page": page("Visão geral", "# Visão geral\n\nTexto com [um link](https://example.com/guia)."),
    "You translate one page": page("Overview", "# Overview\n\nText."),
  });
}

const PROJECT_FILES = {
  "README.md": "# Engine\nRuns things.",
  "package.json": '{"name":"engine","version":"2.1.0"}',
  "src/main.ts": "export function main() {}",
};

/** A project whose documentation a model writes in Portuguese and in English. */
function documented(changes: Partial<Scene> = {}): Scene {
  return {
    config: { projects: [{ project: "my-project", provider: "Anthropic (Claude)", languages: ["pt", "en"] }] },
    files: PROJECT_FILES,
    provider: model(),
    answers: { "Anthropic (Claude) API key:": KEY },
    ...changes,
  };
}

/** A clone whose origin is the repository Ada/engine. */
function clone(): RecordedPrograms {
  return new RecordedPrograms({ "git remote get-url origin": "https://github.com/Ada/engine.git" });
}

interface WrittenContext {
  language: string;
  version: string;
  site: { address?: string };
  menus: { id: number; title: string; pageId: number }[];
  pages: { id: number; type: string; title: string; address: string; text: string; textOmitted?: string; links?: { url: string }[] }[];
}

async function readContext(folder: string, language: string, docsFolder?: string): Promise<WrittenContext> {
  return (await readJson(folder, contextFile(language, docsFolder))) as unknown as WrittenContext;
}

describe("the JSON context of a documentation written with AI", () => {
  it("is written for each language once the model wrote the pages, with every menu, page and address", async () => {
    const context = await testContext(documented());

    await run(context, "document");

    const portuguese = await readContext(context.cwd, "pt");
    expect(portuguese).toMatchObject({ language: "pt", version: "2.1.0" });
    expect(portuguese.menus.map(({ id, title, pageId }) => ({ id, title, pageId }))).toEqual([
      { id: 1, title: "Visão geral", pageId: 1 },
      { id: 2, title: "Visão geral", pageId: 2 },
    ]);
    expect(portuguese.pages.map((written) => written.id)).toEqual([1, 2]);
    expect(portuguese.pages[0]).toMatchObject({ type: "md", title: "Visão geral", text: "# Visão geral\n\nTexto com [um link](https://example.com/guia).\n" });
    expect(portuguese.pages[0].links).toEqual([{ url: "https://example.com/guia", text: "um link", kind: "link" }]);
    const english = await readContext(context.cwd, "en");
    expect(english.pages[0]).toMatchObject({ title: "Overview", text: "# Overview\n\nText.\n" });
  });

  it("is told to the person with the files it was written to", async () => {
    const context = await testContext(documented());

    await run(context, "document");

    expect(context.out.text).toContain(`JSON context written, the whole documentation in one file for each language:\n    ${contextFile("pt")}\n    ${contextFile("en")}`);
  });

  it("links each page from the address the project is published at: its repository and its publish path", async () => {
    const projects = [{ project: "my-project", provider: "Anthropic (Claude)", languages: ["pt", "en"], publishPath: "docs" }];
    const context = await testContext(documented({ config: { projects }, programs: clone() }));

    await run(context, "document");

    const written = await readContext(context.cwd, "en");
    expect(written.site.address).toBe("https://ada.github.io/engine/docs/");
    expect(written.pages[0].address).toBe("https://ada.github.io/engine/docs/?version=2.1.0&menu=en&lang=en&id=1");
  });

  it("carries nothing of the key the provider was given", async () => {
    const context = await testContext(documented());

    await run(context, "document");

    expect(await readText(context.cwd, contextFile("pt"))).not.toContain(KEY);
  });
});

describe("the JSON context of the starting site", () => {
  it("is written with the site, for the languages it shows", async () => {
    const context = await testContext({ terminal: false });

    await run(context);

    const site = (await readJson(context.cwd, "gitpagedocs/config.json")) as { versionControl: { versions: { id: string }[] } };
    const [newest] = site.versionControl.versions;
    for (const language of ["en", "pt", "es"]) {
      expect(existsSync(path.join(context.cwd, `gitpagedocs/docs/versions/${newest.id}/${language}/jsoncontext/contextjsondocs.json`)), language).toBe(true);
    }
    expect(context.out.text).toContain("JSON context written, the whole documentation in one file for each language:");
  });
});

/** Runs a command and gives what that run alone wrote to the terminal. */
async function said(context: TestContext, ...args: string[]): Promise<string> {
  const before = context.out.text.length;
  await run(context, ...args);
  return context.out.text.slice(before);
}

describe("gitpagedocs context", () => {
  async function documentedProject(changes: Partial<Scene> = {}): Promise<TestContext> {
    const context = await testContext(documented(changes));
    await run(context, "document");
    return context;
  }

  async function changeSite(context: TestContext, changes: Record<string, unknown>): Promise<void> {
    const config = await readJson(context.cwd, "gitpagedocs/config.json");
    await writeFiles(context.cwd, { "gitpagedocs/config.json": JSON.stringify({ ...config, site: { ...(config.site as Record<string, unknown>), ...changes } }) });
  }

  it("writes the JSON context again from the files, with what was changed by hand", async () => {
    const context = await documentedProject();
    await writeFiles(context.cwd, { [`${VERSION}/pt/md/overview.md`]: "# Visão geral\n\nEscrito à mão.\n" });
    const asked = context.provider.requests.length;

    const output = await said(context, "context");

    expect((await readContext(context.cwd, "pt")).pages[0].text).toBe("# Visão geral\n\nEscrito à mão.\n");
    expect(output).toContain(`JSON context written, the whole documentation in one file for each language:\n    ${contextFile("pt")}\n    ${contextFile("en")}`);
    expect(context.provider.requests).toHaveLength(asked);
  });

  it("links each page from the address the project is published at, as writing the site does", async () => {
    const projects = [{ project: "my-project", provider: "Anthropic (Claude)", languages: ["pt", "en"], publishPath: "docs" }];
    const context = await documentedProject({ config: { projects }, programs: clone() });
    await changeSite(context, { jsonContext: { fileName: "ai.json" } });

    await run(context, "context");

    const written = (await readJson(context.cwd, `${VERSION}/en/jsoncontext/ai.json`)) as unknown as WrittenContext;
    expect(written.pages[0].address).toBe("https://ada.github.io/engine/docs/?version=2.1.0&menu=en&lang=en&id=1");
  });

  it("follows what the site says about it: the name of the file and what it carries", async () => {
    const context = await documentedProject();
    await changeSite(context, { jsonContext: { fileName: "ai.json", include: { menus: false } } });

    await run(context, "context");

    const written = await readJson(context.cwd, `${VERSION}/pt/jsoncontext/ai.json`);
    expect(written.menus).toBeUndefined();
    expect(written.pages).toHaveLength(2);
  });

  it("reads the site in the folder --output names", async () => {
    const context = await testContext(documented());
    await run(context, "--output", "manual", "document");
    await writeFiles(context.cwd, { "manual/docs/versions/2.1.0/en/md/usage.md": "# Usage\n\nBy hand.\n" });

    await run(context, "--output", "manual", "context");

    expect((await readContext(context.cwd, "en", "manual")).pages[1].text).toBe("# Usage\n\nBy hand.\n");
  });

  it("tells why nothing is written for a site that turned it off", async () => {
    const context = await documentedProject();
    await changeSite(context, { jsonContext: { enabled: false } });

    expect(await said(context, "context")).toContain('Nothing was written: "site.jsonContext.enabled" is off in the configuration of the site.');
  });

  it("writes none for a site that asks for a password, and tells why", async () => {
    const context = await documentedProject();
    await changeSite(context, { docsAccess: { enabled: true, publicKey: "abc" } });

    expect(await said(context, "context")).toContain("Nothing was written: the site asks for a password, and the file would be open to everyone who reaches it.");
  });

  it("leaves out a file the configuration names outside the project, or one that keeps a secret", async () => {
    const context = await documentedProject();
    await writeFiles(context.cwd, { ".env": "TOKEN=abc123", "../outside.md": "# Outside the project" });
    const config = await readJson(context.cwd, `${VERSION}/config.json`);
    const [first, second] = config.routesMd as Record<string, unknown>[];
    const routesMd = [{ ...first, path: { pt: "../outside.md", en: "../outside.md" } }, { ...second, path: { pt: ".env", en: ".env" } }];
    await writeFiles(context.cwd, { [`${VERSION}/config.json`]: JSON.stringify({ ...config, routesMd }) });

    await run(context, "context");

    const text = await readText(context.cwd, contextFile("pt"));
    expect(text).not.toContain("Outside the project");
    expect(text).not.toContain("abc123");
    expect((await readContext(context.cwd, "pt")).pages.map((written) => written.textOmitted)).toEqual(["unreadable", "unreadable"]);
  });

  it("stops in a project that has no documentation yet", async () => {
    const context = await testContext({ files: PROJECT_FILES });

    await expect(run(context, "context")).rejects.toThrow(UsageError);
    await expect(run(context, "context")).rejects.toThrow('gitpagedocs/ holds no documentation yet: write the site first with "gitpagedocs".');
  });
});
