import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { AiMessage, GenerateRequest, ProviderConfig } from "@gitpagedocs/tools/ports";
import type { AiCliConfig, AiCliRunPlan } from "../../ai/core/models/ai-cli-config";
import type { ILLMProvider } from "../../ai/core/ports/illm-provider";

const aiPrompts = vi.hoisted(() => ({
  runAiInteractivePrompt: vi.fn<(existing?: AiCliConfig | null) => Promise<AiCliRunPlan>>(),
  promptMissingDirectories: vi.fn<(missing: string[]) => Promise<{ replacementPaths: string[]; abort: boolean }>>(),
}));
vi.mock("../../ai/presentation/ai-prompts", () => aiPrompts);

const llm = vi.hoisted(() => ({
  generate: vi.fn<(request: GenerateRequest, config: ProviderConfig) => Promise<{ text: string; model: string }>>(),
}));
vi.mock("@gitpagedocs/tools/ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@gitpagedocs/tools/ai")>();
  return {
    ...actual,
    createDefaultFactory: () => ({ create: () => ({ generate: llm.generate }) }),
  };
});

import { executeAiRunPlan, runAiCliCommand } from "../../ai/application/run-ai-cli-command";
import { createAiProvider } from "../../ai/application/ai-provider-factory";
import { AiCommandService } from "../../ai/application/ai-command";
import { ToolsLlmProvider } from "../../ai/infrastructure/llm/tools-llm-provider";
import { FileSystemAdapter } from "../../ai/infrastructure/file-system-adapter";
import { writeVersionDocs } from "../../ai/infrastructure/version-docs-writer";
import { AiConfigFileRepository } from "../../ai/infrastructure/ai-config-file";
import { resolveChatCredentials } from "../../ai/application/resolve-chat-credentials";
import { AI_CLI_CONFIG_FILENAME, LEGACY_KEY_VAULT_FILENAME } from "../../ai/core/models/ai-cli-config";
import { SessionSecret } from "@gitpagedocs/tools";
import { DEFAULT_AI_DOC_PROMPT } from "../../ai/config";

const CONFIG: AiCliConfig = {
  version: 1,
  ai: {
    provider: "openai",
    model: "gpt-4o-mini",
    paths: ["missing-dir"],
    languages: ["en"],
    outputDir: "gitpagedocs/docs",
    filePrefix: "ai",
    contextPrompt: "",
  },
};

/** Provider that records prompts and never produces pages (empty scan paths keep it idle). */
class IdleProvider implements ILLMProvider {
  readonly calls: string[] = [];
  async generateDocumentation(): Promise<string> {
    this.calls.push("generate");
    return "";
  }
  async chat(): Promise<string> {
    return "";
  }
}

const temporaryRoots: string[] = [];

function makeRoot(prefix: string): string {
  const root = mkdtempSync(path.join(os.tmpdir(), prefix));
  temporaryRoots.push(root);
  return root;
}

beforeEach(() => {
  aiPrompts.runAiInteractivePrompt.mockReset();
  aiPrompts.promptMissingDirectories.mockReset();
  llm.generate.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  while (temporaryRoots.length > 0) {
    rmSync(temporaryRoots.pop() as string, { recursive: true, force: true });
  }
});

describe("runAiCliCommand", () => {
  it("reuses the stored config, saves the plan, scaffolds first and runs the plan", async () => {
    const cwd = makeRoot("gpd-ai-cmd-");
    const configDir = path.join(makeRoot("gpd-ai-cmd-cfg-"), "gitpagedocs");
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", configDir);
    await new AiConfigFileRepository({ configDir }).write(CONFIG);

    const apiKey = SessionSecret.seal("sk-test");
    const plan: AiCliRunPlan = {
      config: { ...CONFIG, ai: { ...CONFIG.ai, model: "gpt-4o" } },
      apiKey,
      saveConfig: true,
      runConfigScaffold: true,
    };
    aiPrompts.runAiInteractivePrompt.mockResolvedValue(plan);
    aiPrompts.promptMissingDirectories.mockResolvedValue({ replacementPaths: [], abort: true });
    const messages: string[] = [];
    const onScaffold = vi.fn(async () => {
      messages.push("scaffold");
    });

    const result = await runAiCliCommand({ cwd, onInfo: (message) => messages.push(message), onScaffold });

    expect(aiPrompts.runAiInteractivePrompt).toHaveBeenCalledWith(CONFIG, null, undefined);
    expect(messages).toContain(
      `[gitpagedocs:ai] Configuration saved to ${path.join(configDir, AI_CLI_CONFIG_FILENAME)} (the API key is not saved)`,
    );
    expect(messages).toContain("[gitpagedocs] Generating base gitpagedocs structure...");
    expect(messages.indexOf("[gitpagedocs] Generating base gitpagedocs structure...")).toBeLessThan(messages.indexOf("scaffold"));
    expect(onScaffold).toHaveBeenCalledTimes(1);
    // The key lives only in the run: nothing on disk carries it, and it is destroyed afterwards.
    const savedText = readFileSync(path.join(configDir, AI_CLI_CONFIG_FILENAME), "utf-8");
    expect((JSON.parse(savedText) as AiCliConfig).ai.model).toBe("gpt-4o");
    expect(savedText).not.toContain("sk-test");
    expect(savedText).not.toContain("apiKey");
    expect(existsSync(path.join(configDir, LEGACY_KEY_VAULT_FILENAME))).toBe(false);
    expect(() => apiKey.reveal()).toThrow(/destroyed/i);
    expect(existsSync(path.join(cwd, AI_CLI_CONFIG_FILENAME))).toBe(false);
    expect(result).toEqual({
      summary: { scannedDirectories: [], skippedDirectories: ["missing-dir"], scannedFilesCount: 0, outputs: [] },
      runConfigScaffold: true,
    });
    expect(llm.generate).not.toHaveBeenCalled();
  });

  it("saves the folders corrected during the run instead of the ones that do not exist", async () => {
    const cwd = makeRoot("gpd-ai-cmd-");
    mkdirSync(path.join(cwd, "src"));
    const configDir = path.join(makeRoot("gpd-ai-cmd-cfg-"), "gitpagedocs");
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", configDir);
    aiPrompts.runAiInteractivePrompt.mockResolvedValue({ config: CONFIG, saveConfig: true, runConfigScaffold: false });
    aiPrompts.promptMissingDirectories.mockResolvedValue({ replacementPaths: ["src"], abort: false });

    const result = await runAiCliCommand({ cwd });

    expect(result.summary.scannedDirectories).toEqual(["src"]);
    const saved = JSON.parse(readFileSync(path.join(configDir, AI_CLI_CONFIG_FILENAME), "utf-8")) as AiCliConfig;
    expect(saved.ai.paths).toEqual(["src"]);
    expect(saved.ai.model).toBe(CONFIG.ai.model);
  });

  it("neither saves nor scaffolds when the plan says not to, and works without callbacks", async () => {
    const cwd = makeRoot("gpd-ai-cmd-");
    const configDir = path.join(makeRoot("gpd-ai-cmd-cfg-"), "gitpagedocs");
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", configDir);
    aiPrompts.runAiInteractivePrompt.mockResolvedValue({ config: CONFIG, saveConfig: false, runConfigScaffold: false });
    aiPrompts.promptMissingDirectories.mockResolvedValue({ replacementPaths: [], abort: false });

    const result = await runAiCliCommand({ cwd });

    expect(aiPrompts.runAiInteractivePrompt).toHaveBeenCalledWith(null, null, undefined);
    expect(existsSync(path.join(configDir, AI_CLI_CONFIG_FILENAME))).toBe(false);
    expect(result.runConfigScaffold).toBe(false);
    expect(result.summary.skippedDirectories).toEqual(["missing-dir"]);
  });

  it("suggests the detected repository, scaffolds for the chosen one and returns it for publishing", async () => {
    const cwd = makeRoot("gpd-ai-cmd-");
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", path.join(makeRoot("gpd-ai-cmd-cfg-"), "gitpagedocs"));
    const publish = { owner: "acme", repo: "docs" };
    aiPrompts.runAiInteractivePrompt.mockResolvedValue({ config: CONFIG, saveConfig: false, runConfigScaffold: true, publish });
    aiPrompts.promptMissingDirectories.mockResolvedValue({ replacementPaths: [], abort: true });
    const onScaffold = vi.fn(async () => undefined);

    const result = await runAiCliCommand({ cwd, onScaffold, detectRepository: () => ({ owner: "detected", repo: "remote" }) });

    expect(aiPrompts.runAiInteractivePrompt).toHaveBeenCalledWith(null, { owner: "detected", repo: "remote" }, undefined);

    // What the guided flow already asked goes with it, so it is not asked again.
    const answered = { prompt: "Be brief.", publish };
    await runAiCliCommand({ cwd, onScaffold, answered });
    expect(aiPrompts.runAiInteractivePrompt).toHaveBeenLastCalledWith(null, null, answered);
    expect(onScaffold).toHaveBeenCalledWith(publish);
    expect(result.publish).toEqual(publish);
  });

  it("erases keys stored by an earlier version before asking anything", async () => {
    const cwd = makeRoot("gpd-ai-cmd-");
    const configDir = path.join(makeRoot("gpd-ai-cmd-cfg-"), "gitpagedocs");
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", configDir);
    mkdirSync(configDir, { recursive: true });
    const configPath = path.join(configDir, AI_CLI_CONFIG_FILENAME);
    const vaultPath = path.join(configDir, LEGACY_KEY_VAULT_FILENAME);
    writeFileSync(configPath, JSON.stringify({ ...CONFIG, ai: { ...CONFIG.ai, apiKey: "sk-legacy", apiKeyEncrypted: true } }), "utf-8");
    writeFileSync(vaultPath, "{}", "utf-8");
    aiPrompts.runAiInteractivePrompt.mockImplementation(async (existing) => ({
      config: existing as AiCliConfig,
      saveConfig: false,
      runConfigScaffold: false,
    }));
    aiPrompts.promptMissingDirectories.mockResolvedValue({ replacementPaths: [], abort: false });
    const messages: string[] = [];

    await runAiCliCommand({ cwd, onInfo: (message) => messages.push(message) });

    expect(aiPrompts.runAiInteractivePrompt).toHaveBeenCalledWith(CONFIG, null, undefined);
    expect(readFileSync(configPath, "utf-8")).not.toContain("sk-legacy");
    expect(existsSync(vaultPath)).toBe(false);
    expect(messages).toEqual([
      `[gitpagedocs:ai] Removed an API key stored by an earlier version: ${configPath}`,
      `[gitpagedocs:ai] Removed an API key stored by an earlier version: ${vaultPath}`,
    ]);
  });

  it("destroys the session key even when the run fails", async () => {
    const cwd = makeRoot("gpd-ai-cmd-");
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", path.join(makeRoot("gpd-ai-cmd-cfg-"), "gitpagedocs"));
    const apiKey = SessionSecret.seal("sk-test");
    aiPrompts.runAiInteractivePrompt.mockResolvedValue({ config: CONFIG, apiKey, saveConfig: false, runConfigScaffold: true });
    const onScaffold = vi.fn(async () => {
      throw new Error("scaffold failed");
    });

    await expect(runAiCliCommand({ cwd, onScaffold })).rejects.toThrow("scaffold failed");
    expect(() => apiKey.reveal()).toThrow(/destroyed/i);
  });
});

describe("executeAiRunPlan missing-directory recovery", () => {
  it("re-scans the replacement paths the user typed", async () => {
    const cwd = makeRoot("gpd-ai-plan-");
    mkdirSync(path.join(cwd, "fixed"));
    aiPrompts.promptMissingDirectories.mockResolvedValue({ replacementPaths: ["fixed"], abort: false });
    const provider = new IdleProvider();

    const summary = await executeAiRunPlan({ config: CONFIG, saveConfig: false, runConfigScaffold: false }, cwd, () => provider);

    expect(aiPrompts.promptMissingDirectories).toHaveBeenCalledWith(["missing-dir"]);
    expect(summary).toEqual({ scannedDirectories: ["fixed"], skippedDirectories: [], scannedFilesCount: 0, outputs: [] });
    expect(provider.calls).toEqual([]);
  });

  it("keeps the files already found when the user skips the rest", async () => {
    const cwd = makeRoot("gpd-ai-plan-");
    mkdirSync(path.join(cwd, "src"));
    aiPrompts.promptMissingDirectories.mockResolvedValue({ replacementPaths: [], abort: false });
    const plan: AiCliRunPlan = {
      config: { ...CONFIG, ai: { ...CONFIG.ai, paths: ["src", "missing-dir"] } },
      saveConfig: false,
      runConfigScaffold: false,
    };

    const summary = await executeAiRunPlan(plan, cwd, () => new IdleProvider());

    expect(summary.scannedDirectories).toEqual(["src"]);
    expect(summary.skippedDirectories).toEqual(["missing-dir"]);
  });
});

describe("ToolsLlmProvider and the provider factory", () => {
  it("creates a tools-backed provider for the legacy provider id", () => {
    const provider = createAiProvider({ provider: "claude", model: "m", apiKey: SessionSecret.seal("k"), baseUrl: "http://x" });
    expect(provider).toBeInstanceOf(ToolsLlmProvider);
  });

  it("maps system messages into the request system field and forwards the config", async () => {
    llm.generate.mockResolvedValue({ text: "answer", model: "m" });
    const provider = new ToolsLlmProvider("claude", { model: "claude-x", apiKey: SessionSecret.seal("k"), baseUrl: "http://proxy" });

    const reply = await provider.chat([
      { role: "system", content: "rule one" },
      { role: "system", content: "rule two" },
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
    ]);

    expect(reply).toBe("answer");
    const [request, config] = llm.generate.mock.calls[0];
    expect(request.system).toBe("rule one\nrule two");
    expect(request.maxTokens).toBe(4000);
    expect(request.messages).toEqual<AiMessage[]>([
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
    ]);
    expect(config).toEqual({ providerId: "anthropic", model: "claude-x", apiKey: "k", baseUrl: "http://proxy" });
  });

  it("uses the default documentation prompt when no context is given and an empty model", async () => {
    llm.generate.mockResolvedValue({ text: "docs", model: "m" });
    const provider = new ToolsLlmProvider("openai", {});

    await provider.generateDocumentation("file body");
    await provider.generateDocumentation("file body", "custom prompt");

    expect(llm.generate.mock.calls[0][0].system).toBe(DEFAULT_AI_DOC_PROMPT);
    expect(llm.generate.mock.calls[0][0].messages).toEqual([{ role: "user", content: "file body" }]);
    expect(llm.generate.mock.calls[0][1].model).toBe("");
    expect(llm.generate.mock.calls[1][0].system).toBe("custom prompt");
  });

  it("omits the system field when no system message is present", async () => {
    llm.generate.mockResolvedValue({ text: "x", model: "m" });
    await new ToolsLlmProvider("gemini", { model: "g" }).chat([{ role: "user", content: "q" }]);
    expect(llm.generate.mock.calls[0][0].system).toBeUndefined();
  });
});

describe("AiCommandService", () => {
  it("wraps a chat prompt as a single user message", async () => {
    const chat = vi.fn(async () => "reply");
    const service = new AiCommandService({ generateDocumentation: async () => "", chat });
    await expect(service.runChat("question")).resolves.toBe("reply");
    expect(chat).toHaveBeenCalledWith([{ role: "user", content: "question" }]);
  });
});

describe("FileSystemAdapter", () => {
  it("treats files and unreadable paths as missing directories", () => {
    const cwd = makeRoot("gpd-fs-");
    writeFileSync(path.join(cwd, "file.ts"), "x", "utf-8");
    mkdirSync(path.join(cwd, "dir"));
    expect(new FileSystemAdapter(cwd).splitExistingDirectories(["dir", "file.ts", "nope"])).toEqual({
      existing: ["dir"],
      missing: ["file.ts", "nope"],
    });
  });

  it("skips dependency folders and non-source extensions while reading recursively", async () => {
    const cwd = makeRoot("gpd-fs-");
    mkdirSync(path.join(cwd, "src", "node_modules", "dep"), { recursive: true });
    writeFileSync(path.join(cwd, "src", "node_modules", "dep", "index.js"), "ignored", "utf-8");
    writeFileSync(path.join(cwd, "src", "keep.ts"), "kept", "utf-8");
    writeFileSync(path.join(cwd, "src", "image.png"), "binary", "utf-8");

    const files = await new FileSystemAdapter(cwd).readDirectoryRecursively("src");

    expect(files.map((file) => path.basename(file.filePath))).toEqual(["keep.ts"]);
    expect(files[0].content).toBe("kept");
    await expect(new FileSystemAdapter(cwd).readDirectoryRecursively("absent")).resolves.toEqual([]);
  });

  it("writes documentation output relative to its base directory", async () => {
    const cwd = makeRoot("gpd-fs-");
    const adapter = new FileSystemAdapter(cwd);
    await adapter.writeDocumentationOutput("# Docs", path.join("nested", "out.md"));
    await adapter.writeDocumentationOutput("# Default");
    expect(readFileSync(path.join(cwd, "nested", "out.md"), "utf-8")).toBe("# Docs");
    expect(readFileSync(path.join(cwd, "documentation-output.md"), "utf-8")).toBe("# Default");
  });
});

describe("writeVersionDocs guards", () => {
  it("refuses to write without pages", async () => {
    await expect(writeVersionDocs({ cwd: makeRoot("gpd-vdw-"), versionId: "v1", pagesByLang: { en: [] } })).rejects.toThrow(
      "No AI pages to write.",
    );
  });

  it("explains a missing version config after writing the markdown", async () => {
    const cwd = makeRoot("gpd-vdw-");
    await expect(
      writeVersionDocs({ cwd, versionId: "v1", pagesByLang: { en: [{ slug: "a", title: "A", body: "x" }] } }),
    ).rejects.toThrow("Version config not found at gitpagedocs/docs/versions/v1/config.json");
    expect(existsSync(path.join(cwd, "gitpagedocs", "docs", "versions", "v1", "pt", "md", "a.md"))).toBe(true);
  });
});

describe("AiConfigFileRepository defaults", () => {
  it("resolves the user config directory when no options are given", () => {
    const configDir = path.join(makeRoot("gpd-cfg-default-"), "gitpagedocs");
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", configDir);
    const repo = new AiConfigFileRepository({ projectDir: makeRoot("gpd-cfg-project-") });
    expect(repo.getConfigPath()).toBe(path.join(configDir, AI_CLI_CONFIG_FILENAME));
  });

  it("prefers the settings file of the given project", () => {
    vi.stubEnv("GITPAGEDOCS_CONFIG_DIR", path.join(makeRoot("gpd-cfg-default-"), "gitpagedocs"));
    const projectDir = makeRoot("gpd-cfg-project-");
    writeFileSync(path.join(projectDir, AI_CLI_CONFIG_FILENAME), "{}", "utf-8");
    expect(new AiConfigFileRepository({ projectDir }).getConfigPath()).toBe(path.join(projectDir, AI_CLI_CONFIG_FILENAME));
  });

});

describe("resolveChatCredentials default provider", () => {
  it("assumes openai when nothing is configured, and therefore needs a key", async () => {
    const creds = await resolveChatCredentials({ configRepo: { read: async () => null }, env: {} });
    expect(creds).toBeNull();
  });

  it("reports a config repository failure instead of hiding it", async () => {
    const failing = resolveChatCredentials({
      configRepo: { read: async () => Promise.reject(new Error("disk")) },
      env: { OPENAI_API_KEY: "k" },
    });
    await expect(failing).rejects.toThrow("disk");
  });
});
