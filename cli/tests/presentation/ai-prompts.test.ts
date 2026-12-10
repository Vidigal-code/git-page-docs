import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { AiCliConfig } from "../../ai/core/models/ai-cli-config";
import { AI_MODEL_DEFAULTS, OLLAMA_DEFAULT_BASE_URL } from "../../ai/config";

interface TextOptions {
  message: string;
  defaultValue?: string;
  validate?: (value: string) => string | undefined;
}

interface Choice {
  value: string;
  label: string;
}

const clack = vi.hoisted(() => ({
  askText: vi.fn<(options: { message: string; defaultValue?: string; validate?: (v: string) => string | undefined }) => Promise<string>>(),
  askPassword: vi.fn<(options: { message: string; validate?: (v: string) => string | undefined }) => Promise<string>>(),
  askConfirm: vi.fn<(message: string, initial?: boolean) => Promise<boolean>>(),
  askSelect: vi.fn<(message: string, options: unknown[], initial?: string) => Promise<string>>(),
  askMultiSelect: vi.fn<(message: string, options: unknown[], initial?: string[]) => Promise<string[]>>(),
  intro: vi.fn<(message: string) => void>(),
  note: vi.fn<(message: string, title?: string) => void>(),
}));
vi.mock("../../presentation/ui/clack", () => clack);

// Ollama is given an empty model list so the free-text model fallback is reachable.
vi.mock("@gitpagedocs/tools/ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@gitpagedocs/tools/ai")>();
  return {
    ...actual,
    PROVIDER_CATALOG: { ...actual.PROVIDER_CATALOG, ollama: { ...actual.PROVIDER_CATALOG.ollama, models: [] } },
  };
});

import { PROVIDER_CATALOG } from "@gitpagedocs/tools/ai";
import {
  promptMissingDirectories,
  promptUseExistingConfig,
  runAiInteractivePrompt,
} from "../../ai/presentation/ai-prompts";

const EXISTING: AiCliConfig = {
  version: 1,
  ai: {
    provider: "claude",
    model: "claude-3-5-sonnet-20240620",
    paths: ["src"],
    languages: ["en"],
    outputDir: "gitpagedocs/docs",
    filePrefix: "ai",
    contextPrompt: "ctx",
  },
};

function textCall(index: number): TextOptions {
  return clack.askText.mock.calls[index][0];
}

function selectCall(index: number): { message: string; options: Choice[]; initial?: string } {
  const [message, options, initial] = clack.askSelect.mock.calls[index];
  return { message, options: options as Choice[], initial };
}

/** Hides API keys of the developer machine so every test decides its own key source. */
function clearProviderEnvKeys(): void {
  for (const spec of Object.values(PROVIDER_CATALOG)) {
    for (const name of spec.envVars) vi.stubEnv(name, "");
  }
}

beforeEach(() => {
  for (const mock of Object.values(clack)) mock.mockReset();
  clearProviderEnvKeys();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("promptMissingDirectories", () => {
  it("aborts when asked to", async () => {
    clack.askSelect.mockResolvedValue("abort");
    await expect(promptMissingDirectories(["a", "b"])).resolves.toEqual({ replacementPaths: [], abort: true });
    expect(selectCall(0).message).toBe("I couldn't find 2 directory(ies): a, b");
    expect(selectCall(0).initial).toBe("fix");
    expect(clack.askText).not.toHaveBeenCalled();
  });

  it("skips the missing paths without aborting", async () => {
    clack.askSelect.mockResolvedValue("skip");
    await expect(promptMissingDirectories(["a"])).resolves.toEqual({ replacementPaths: [], abort: false });
  });

  it("collects replacement paths from a comma-separated answer", async () => {
    clack.askSelect.mockResolvedValue("fix");
    clack.askText.mockResolvedValue(" src , cli ,, ../other/src ");

    await expect(promptMissingDirectories(["a"])).resolves.toEqual({
      replacementPaths: ["src", "cli", "../other/src"],
      abort: false,
    });
    expect(textCall(0).message).toBe("Enter new paths (comma-separated):");
    expect(textCall(0).validate?.(" , ")).toBe("Provide at least one path.");
    expect(textCall(0).validate?.("src")).toBeUndefined();
  });

  it("treats an empty fix answer as no replacements", async () => {
    clack.askSelect.mockResolvedValue("fix");
    clack.askText.mockResolvedValue(undefined as unknown as string);
    await expect(promptMissingDirectories(["a"])).resolves.toEqual({ replacementPaths: [], abort: false });
  });
});

describe("promptUseExistingConfig", () => {
  it("returns null when the stored config is declined", async () => {
    clack.askConfirm.mockResolvedValue(false);
    await expect(promptUseExistingConfig(EXISTING)).resolves.toBeNull();
    expect(clack.askConfirm).toHaveBeenCalledTimes(1);
  });

  it("reuses the stored config, asks about the scaffold and asks the key for this run with a masked prompt", async () => {
    clack.askConfirm.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    clack.askPassword.mockResolvedValue("typed-key");

    const plan = await promptUseExistingConfig(EXISTING);

    expect(plan).toMatchObject({ config: EXISTING, saveConfig: false, runConfigScaffold: false });
    expect(plan?.apiKey?.reveal()).toBe("typed-key");
    expect(clack.askPassword.mock.calls[0][0].message).toBe(
      "Anthropic API key (hidden, used for this run only, never saved):",
    );
  });

  it("takes the key from the provider environment variable without prompting", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "env-key");
    clack.askConfirm.mockResolvedValueOnce(true).mockResolvedValueOnce(true).mockResolvedValue(false);

    const plan = await promptUseExistingConfig(EXISTING);

    expect(clack.askPassword).not.toHaveBeenCalled();
    expect(plan?.apiKey?.reveal()).toBe("env-key");
    expect(plan?.publish).toBeUndefined();
  });

  it("asks where to publish, suggesting the detected repository", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "env-key");
    clack.askConfirm.mockResolvedValue(true);
    clack.askText.mockResolvedValueOnce("acme").mockResolvedValueOnce("docs");

    const plan = await promptUseExistingConfig(EXISTING, { owner: "acme", repo: "docs" });

    expect(plan?.publish).toEqual({ owner: "acme", repo: "docs" });
    expect(textCall(0).defaultValue).toBe("acme");
  });
});

describe("the answers of the guided flow", () => {
  const publish = { owner: "acme", repo: "docs", path: "docs" };

  it("replace the saved instructions and the publishing question of a stored configuration", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "env-key");
    clack.askConfirm.mockResolvedValue(true);

    const plan = await promptUseExistingConfig(EXISTING, null, { prompt: "Explain the billing module", publish });

    expect(plan?.config.ai.contextPrompt).toBe("Explain the billing module");
    expect(plan?.publish).toEqual(publish);
    // Use the configuration and scaffold: nothing about publishing is asked again.
    expect(clack.askConfirm).toHaveBeenCalledTimes(2);
    expect(clack.askText).not.toHaveBeenCalled();
  });

  it("keep the saved instructions and the files local when both were skipped", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "env-key");
    clack.askConfirm.mockResolvedValue(true);

    const plan = await promptUseExistingConfig(EXISTING, { owner: "acme", repo: "docs" }, { prompt: "" });

    expect(plan?.config).toEqual(EXISTING);
    expect(plan?.publish).toBeUndefined();
  });

  it("are not asked again in the full questionnaire, which falls back to its default instructions", async () => {
    clack.askConfirm.mockResolvedValue(false);
    clack.askSelect.mockResolvedValueOnce("ollama");
    clack.askText
      .mockResolvedValueOnce("http://ollama.local:11434")
      .mockResolvedValueOnce("llama3.1")
      .mockResolvedValueOnce("src")
      .mockResolvedValueOnce("out")
      .mockResolvedValueOnce("p");
    clack.askMultiSelect.mockResolvedValue(["en"]);

    const typed = await runAiInteractivePrompt(undefined, null, { prompt: "Be brief.", publish });
    expect(typed.config.ai.contextPrompt).toBe("Be brief.");
    expect(typed.publish).toEqual(publish);
    expect(clack.askText).toHaveBeenCalledTimes(5);
    expect(clack.askText.mock.calls.map(([question]) => question.message)).not.toContain("Extra instructions for AI (optional):");

    clack.askSelect.mockResolvedValueOnce("ollama");
    clack.askText
      .mockResolvedValueOnce("http://ollama.local:11434")
      .mockResolvedValueOnce("llama3.1")
      .mockResolvedValueOnce("src")
      .mockResolvedValueOnce("out")
      .mockResolvedValueOnce("p");
    const skipped = await runAiInteractivePrompt(undefined, null, { prompt: "" });
    expect(skipped.config.ai.contextPrompt).toContain("senior technical writer");
    expect(skipped.publish).toBeUndefined();
  });
});

describe("runAiInteractivePrompt", () => {
  it("short-circuits to the stored config when accepted", async () => {
    clack.askConfirm.mockResolvedValueOnce(true).mockResolvedValueOnce(true);
    clack.askPassword.mockResolvedValue("typed-key");

    const plan = await runAiInteractivePrompt(EXISTING);

    expect(clack.intro).toHaveBeenCalledWith("GitPageDocs AI CLI - interactive mode");
    expect(plan).toMatchObject({ config: EXISTING, saveConfig: false, runConfigScaffold: true });
    expect(clack.askSelect).not.toHaveBeenCalled();
  });

  it("walks the full questionnaire for a keyed provider with a catalog model", async () => {
    clack.askConfirm
      .mockResolvedValueOnce(false) // decline stored config
      .mockResolvedValueOnce(true) // save
      .mockResolvedValueOnce(false); // scaffold
    clack.askSelect.mockResolvedValueOnce("openai").mockResolvedValueOnce("gpt-4o");
    clack.askPassword.mockResolvedValue("sk-key");
    clack.askText
      .mockResolvedValueOnce("src, cli")
      .mockResolvedValueOnce("out/docs")
      .mockResolvedValueOnce("prefix")
      .mockResolvedValueOnce("Be brief.");
    clack.askMultiSelect.mockResolvedValue(["en", "es"]);

    const plan = await runAiInteractivePrompt(EXISTING);

    expect(plan.apiKey?.reveal()).toBe("sk-key");
    expect(JSON.stringify(plan)).not.toContain("sk-key");
    expect(plan).toMatchObject({
      config: {
        version: 1,
        ai: {
          provider: "openai",
          model: "gpt-4o",
          baseUrl: undefined,
          paths: ["src", "cli"],
          languages: ["en", "es"],
          outputDir: "out/docs",
          filePrefix: "prefix",
          contextPrompt: "Be brief.",
        },
      },
      saveConfig: true,
      runConfigScaffold: false,
    });

    expect(selectCall(0).initial).toBe("openai");
    const modelSelect = selectCall(1);
    expect(modelSelect.message).toBe("Which model do you want to use?");
    expect(modelSelect.initial).toBe(PROVIDER_CATALOG.openai.defaultModel);
    expect(modelSelect.options.find((o) => o.value === PROVIDER_CATALOG.openai.defaultModel)?.label).toBe(
      `${PROVIDER_CATALOG.openai.defaultModel} (default)`,
    );
    expect(modelSelect.options.at(-1)).toEqual({ value: "__custom_model__", label: "Custom — enter a model id manually" });

    const keyPrompt = clack.askPassword.mock.calls[0][0];
    expect(keyPrompt.message).toBe("OpenAI API key (hidden, used for this run only, never saved):");
    expect(keyPrompt.validate?.(" ")).toBe("Required field");
    expect(keyPrompt.validate?.("k")).toBeUndefined();
    expect(clack.askText.mock.calls.map(([options]) => options.message).join("\n")).not.toMatch(/api key/i);
    expect(clack.askConfirm.mock.calls[1][0]).toBe(
      "Save this configuration to .gitpagedocsconfig for future runs? (the API key is never saved)",
    );
    expect(textCall(0).validate?.("")).toBe("Provide at least one path.");
    expect(textCall(1).validate?.(" ")).toBe("Provide an output directory");
    expect(textCall(1).validate?.("d")).toBeUndefined();
    expect(textCall(2).validate?.(" ")).toBe("Provide a prefix");
    expect(textCall(2).validate?.("p")).toBeUndefined();
    expect(clack.askMultiSelect).toHaveBeenCalledWith(
      "Documentation languages to generate:",
      [
        { value: "en", label: "English (en)" },
        { value: "pt", label: "Portuguese (pt)" },
        { value: "es", label: "Spanish (es)" },
      ],
      ["en", "pt", "es"],
    );
  });

  it("lets the user type a custom model id", async () => {
    clack.askConfirm.mockResolvedValue(true);
    clack.askSelect.mockResolvedValueOnce("claude").mockResolvedValueOnce("__custom_model__");
    clack.askPassword.mockResolvedValue("key");
    clack.askText
      .mockResolvedValueOnce("my-model")
      .mockResolvedValueOnce("src")
      .mockResolvedValueOnce("out")
      .mockResolvedValueOnce("p")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("acme")
      .mockResolvedValueOnce("docs");
    clack.askMultiSelect.mockResolvedValue(["pt"]);

    const plan = await runAiInteractivePrompt(null);

    expect(plan.config.ai).toMatchObject({ provider: "claude", model: "my-model" });
    expect(plan.publish).toEqual({ owner: "acme", repo: "docs" });
    expect(plan.apiKey?.reveal()).toBe("key");
    expect(textCall(0)).toMatchObject({ message: "Enter the model id:", defaultValue: PROVIDER_CATALOG.anthropic.defaultModel });
    expect(textCall(0).validate?.(" ")).toBe("Provide a model id");
    expect(textCall(0).validate?.("m")).toBeUndefined();
  });

  it("asks for a host instead of a key for Ollama and falls back to a free-text model", async () => {
    clack.askConfirm.mockResolvedValue(false);
    clack.askSelect.mockResolvedValueOnce("ollama");
    clack.askText
      .mockResolvedValueOnce("http://ollama.local:11434")
      .mockResolvedValueOnce("llama3.1")
      .mockResolvedValueOnce("src")
      .mockResolvedValueOnce("out")
      .mockResolvedValueOnce("p")
      .mockResolvedValueOnce("");
    clack.askMultiSelect.mockResolvedValue(["en"]);

    const plan = await runAiInteractivePrompt(undefined);

    expect(clack.askSelect).toHaveBeenCalledTimes(1);
    expect(clack.askPassword).not.toHaveBeenCalled();
    expect(plan.apiKey).toBeUndefined();
    expect(textCall(0)).toMatchObject({ message: "Ollama host URL:", defaultValue: OLLAMA_DEFAULT_BASE_URL });
    expect(textCall(0).validate?.("")).toBe("Required field");
    expect(textCall(0).validate?.("http://host")).toBeUndefined();
    expect(textCall(1)).toMatchObject({ message: "Which model do you want to use?", defaultValue: AI_MODEL_DEFAULTS.ollama });
    expect(plan.config.ai).toMatchObject({
      provider: "ollama",
      model: "llama3.1",
      baseUrl: "http://ollama.local:11434",
    });
    expect(plan.saveConfig).toBe(false);
    expect(plan.runConfigScaffold).toBe(false);
  });
});
