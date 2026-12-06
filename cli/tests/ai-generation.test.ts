import { describe, it, expect, beforeEach, afterEach } from "vitest";
import os from "node:os";
import path from "node:path";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { executeAiRunPlan } from "../ai/application/run-ai-cli-command";
import { writeVersionDocs } from "../ai/infrastructure/version-docs-writer";
import type { AiCliRunPlan } from "../ai/core/models/ai-cli-config";
import type { ILLMProvider } from "../ai/core/ports/illm-provider";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { PACKAGE_VERSION } from "../contracts/doc-versions.mjs";

const VERSION_ID = PACKAGE_VERSION as string;

/** Deterministic provider speaking the gitpagedocs page protocol. */
class FakeLlmProvider implements ILLMProvider {
  readonly prompts: string[] = [];

  async generateDocumentation(_fileContent: string, contextPrompt?: string): Promise<string> {
    this.prompts.push(contextPrompt ?? "");
    const language = /Output language: .*? in (\w+)/.exec(contextPrompt ?? "")?.[1] ?? "English";
    return [
      "=== PAGE: overview | Overview (" + language + ") ===",
      `# Overview\n\nGenerated for ${language}.`,
      "=== PAGE: getting-started | Getting Started (" + language + ") ===",
      `# Getting Started\n\nSteps in ${language}.`,
    ].join("\n");
  }

  async chat(): Promise<string> {
    return "chat-response";
  }
}

function buildPlan(languages: AiCliRunPlan["config"]["ai"]["languages"]): AiCliRunPlan {
  return {
    config: {
      version: 1,
      ai: {
        provider: "openai",
        model: "fake-model",
        paths: ["src"],
        languages,
        outputDir: "gitpagedocs/docs",
        filePrefix: "ai",
        contextPrompt: "Document the sample project.",
      },
    },
    saveConfig: false,
    runConfigScaffold: false,
  };
}

describe("executeAiRunPlan (full generation pipeline)", () => {
  let cwd: string;
  let provider: FakeLlmProvider;
  const versionConfigPath = () => path.join(cwd, "gitpagedocs", "docs", "versions", VERSION_ID, "config.json");

  beforeEach(() => {
    cwd = mkdtempSync(path.join(os.tmpdir(), "gpd-ai-gen-"));
    mkdirSync(path.join(cwd, "src"), { recursive: true });
    writeFileSync(path.join(cwd, "src", "hello.ts"), "export const hello = () => \"world\";\n", "utf-8");
    mkdirSync(path.dirname(versionConfigPath()), { recursive: true });
    writeFileSync(
      versionConfigPath(),
      JSON.stringify({ "routes-md": [], "menus-header-md": [] }, null, 2),
      "utf-8",
    );
    provider = new FakeLlmProvider();
  });

  afterEach(() => rmSync(cwd, { recursive: true, force: true }));

  it("scans sources, generates per language and wires the current package version", async () => {
    const summary = await executeAiRunPlan(buildPlan(["en", "pt"]), cwd, () => provider);

    expect(summary.scannedFilesCount).toBe(1);
    expect(summary.skippedDirectories).toEqual([]);
    expect(summary.pages).toEqual(["overview", "getting-started"]);
    expect(summary.outputs).toContain(`gitpagedocs/docs/versions/${VERSION_ID}/en/overview.md`);
    // One generation call per selected language, each with its own language prompt.
    expect(provider.prompts).toHaveLength(2);
    expect(provider.prompts[0]).toContain("English");
    expect(provider.prompts[1]).toContain("Portuguese");

    // Markdown written for ALL canonical languages (es reuses a translation).
    for (const lang of ["en", "pt", "es"]) {
      for (const slug of ["overview", "getting-started"]) {
        const file = path.join(cwd, "gitpagedocs", "docs", "versions", VERSION_ID, lang, `${slug}.md`);
        expect(existsSync(file), file).toBe(true);
      }
    }
    expect(readFileSync(path.join(cwd, "gitpagedocs", "docs", "versions", VERSION_ID, "pt", "overview.md"), "utf-8"))
      .toContain("Portuguese");

    // Version config wired with aiGenerated routes + menus in the dedicated id range.
    const config = JSON.parse(readFileSync(versionConfigPath(), "utf-8")) as {
      "routes-md": Array<{ id: number; aiGenerated?: boolean; title: Record<string, string> }>;
      "menus-header-md": Array<{ id: number; aiGenerated?: boolean }>;
    };
    expect(config["routes-md"].map((route) => route.id)).toEqual([1001, 1002]);
    expect(config["routes-md"].every((route) => route.aiGenerated)).toBe(true);
    expect(config["routes-md"][0].title.pt).toBe("Overview (Portuguese)");
    expect(config["menus-header-md"].map((menu) => menu.id)).toEqual([1001, 1002]);
  });

  it("is idempotent: re-running replaces aiGenerated routes instead of duplicating", async () => {
    await executeAiRunPlan(buildPlan(["en"]), cwd, () => provider);
    await executeAiRunPlan(buildPlan(["en"]), cwd, () => provider);

    const config = JSON.parse(readFileSync(versionConfigPath(), "utf-8")) as {
      "routes-md": Array<{ id: number }>;
    };
    expect(config["routes-md"].map((route) => route.id)).toEqual([1001, 1002]);
  });

  it("preserves deterministic base routes while wiring AI routes", async () => {
    const baseRoute = { id: 1, title: { en: "Base" }, path: { en: "x.md" } };
    writeFileSync(
      versionConfigPath(),
      JSON.stringify({ "routes-md": [baseRoute], "menus-header-md": [] }, null, 2),
      "utf-8",
    );

    await executeAiRunPlan(buildPlan(["en"]), cwd, () => provider);

    const config = JSON.parse(readFileSync(versionConfigPath(), "utf-8")) as {
      "routes-md": Array<{ id: number }>;
    };
    expect(config["routes-md"].map((route) => route.id)).toEqual([1, 1001, 1002]);
  });

  it("scans multiple paths, including a ../ path outside the working repository", async () => {
    const sibling = mkdtempSync(path.join(os.tmpdir(), "gpd-ai-sibling-"));
    try {
      mkdirSync(path.join(sibling, "src"), { recursive: true });
      writeFileSync(path.join(sibling, "src", "other.ts"), "export const other = 1;\n", "utf-8");
      const relativeSibling = path
        .join("..", path.basename(sibling), "src")
        .split(path.sep)
        .join("/");

      const plan = buildPlan(["en"]);
      plan.config.ai.paths = ["src", relativeSibling];
      const summary = await executeAiRunPlan(plan, cwd, () => provider);

      expect(summary.scannedDirectories).toEqual(["src", relativeSibling]);
      expect(summary.skippedDirectories).toEqual([]);
      expect(summary.scannedFilesCount).toBe(2);
    } finally {
      rmSync(sibling, { recursive: true, force: true });
    }
  });

  it("returns an empty summary when no files match the scanned paths", async () => {
    rmSync(path.join(cwd, "src"), { recursive: true, force: true });
    mkdirSync(path.join(cwd, "src"));

    const summary = await executeAiRunPlan(buildPlan(["en"]), cwd, () => provider);

    expect(summary.scannedFilesCount).toBe(0);
    expect(summary.outputs).toEqual([]);
    expect(provider.prompts).toHaveLength(0);
  });

  it("preserves an explicitly selected writer version and the current version config", async () => {
    const customVersion = "customer-release";
    const customBase = `gitpagedocs/docs/versions/${customVersion}`;
    const customConfig = path.join(cwd, customBase, "config.json");
    const currentConfig = readFileSync(versionConfigPath(), "utf-8");
    mkdirSync(path.dirname(customConfig), { recursive: true });
    writeFileSync(customConfig, currentConfig, "utf-8");

    const result = await writeVersionDocs({
      cwd,
      versionId: customVersion,
      pagesByLang: { en: [{ slug: "custom-guide", title: "Custom guide", body: "# Custom guide" }] },
    });

    expect(result.configPath).toBe(`${customBase}/config.json`);
    expect(result.files).toEqual([
      `${customBase}/pt/custom-guide.md`,
      `${customBase}/en/custom-guide.md`,
      `${customBase}/es/custom-guide.md`,
    ]);
    expect(readFileSync(path.join(cwd, customBase, "en/custom-guide.md"), "utf-8"))
      .toBe("# Custom guide\n");
    expect(readFileSync(versionConfigPath(), "utf-8")).toBe(currentConfig);
  });
});

describe("executeAiRunPlan context size", () => {
  let cwd: string;
  const received: string[] = [];
  const provider: ILLMProvider = {
    async generateDocumentation(fileContent: string): Promise<string> {
      received.push(fileContent);
      return "=== PAGE: overview | Overview ===\n# Overview";
    },
    async chat(): Promise<string> {
      return "";
    },
  };

  beforeEach(() => {
    received.length = 0;
    cwd = mkdtempSync(path.join(os.tmpdir(), "gpd-ai-context-"));
    mkdirSync(path.join(cwd, "src"), { recursive: true });
    const versionDir = path.join(cwd, "gitpagedocs", "docs", "versions", VERSION_ID);
    mkdirSync(versionDir, { recursive: true });
    writeFileSync(path.join(versionDir, "config.json"), JSON.stringify({ "routes-md": [], "menus-header-md": [] }), "utf-8");
    writeFileSync(path.join(cwd, "src", "setup.md"), "# Getting started\n\nInstall the package and run the setup command.\n", "utf-8");
    const filler = Array.from({ length: 400 }, (_, index) => `export const value${index} = ${index};`).join("\n");
    writeFileSync(path.join(cwd, "src", "generated.ts"), filler, "utf-8");
  });

  afterEach(() => {
    delete process.env.GITPAGEDOCS_AI_CONTEXT_CHARS;
    rmSync(cwd, { recursive: true, force: true });
  });

  it("sends every source whole when they fit the context", async () => {
    const summary = await executeAiRunPlan(buildPlan(["en"]), cwd, () => provider);

    expect(summary.contextLimited).toBeUndefined();
    expect(received[0]).toContain("export const value399 = 399;");
    expect(received[0]).toContain("Install the package");
  });

  it("keeps the passages relevant to documentation when the sources exceed the context", async () => {
    process.env.GITPAGEDOCS_AI_CONTEXT_CHARS = "4000";

    const summary = await executeAiRunPlan(buildPlan(["en"]), cwd, () => provider);

    expect(summary.contextLimited).toBe(true);
    expect(received[0].length).toBeLessThanOrEqual(4000);
    expect(received[0]).toContain("Install the package and run the setup command.");
  });
});
