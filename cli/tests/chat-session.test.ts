import { describe, it, expect, vi } from "vitest";
import { ChatSession } from "../ai/core/chat-session";
import { resolveChatCredentials } from "../ai/application/resolve-chat-credentials";
import type { AiCliConfig } from "../ai/core/models/ai-cli-config";

describe("ChatSession", () => {
  it("keeps the system prompt out of the message history", () => {
    const session = new ChatSession("  be concise  ");
    session.addUser("hi");
    session.addAssistant("hello");
    expect(session.system).toBe("be concise");
    expect(session.buildRequestMessages()).toEqual([
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
    ]);
    expect(session.turnCount).toBe(2);
  });

  it("treats a blank system prompt as none", () => {
    expect(new ChatSession("   ").system).toBeUndefined();
    expect(new ChatSession().system).toBeUndefined();
  });

  it("clears history but keeps the system prompt", () => {
    const session = new ChatSession("sys");
    session.addUser("a");
    session.clear();
    expect(session.turnCount).toBe(0);
    expect(session.buildRequestMessages()).toEqual([]);
    expect(session.system).toBe("sys");
  });
});

describe("resolveChatCredentials", () => {
  const emptyConfigRepo = { read: async (): Promise<AiCliConfig | null> => null };
  const stored: AiCliConfig = {
    version: 1,
    ai: {
      provider: "claude",
      model: "claude-sonnet-4-6",
      baseUrl: " http://proxy ",
      paths: [],
      languages: ["en"],
      outputDir: "",
      filePrefix: "",
      contextPrompt: "",
    },
  };
  const storedConfigRepo = { read: async () => stored };

  it("takes provider, model and base URL from the stored config and the key from the prompt", async () => {
    const apiKeyPrompt = vi.fn(async () => " typed-key ");

    const creds = await resolveChatCredentials({ configRepo: storedConfigRepo, env: {}, apiKeyPrompt });

    expect(apiKeyPrompt).toHaveBeenCalledWith("Anthropic");
    expect(creds?.providerId).toBe("anthropic");
    expect(creds?.model).toBe("claude-sonnet-4-6");
    expect(creds?.baseUrl).toBe("http://proxy");
    expect(creds?.apiKey?.reveal()).toBe("typed-key");
  });

  it("prefers the environment key and does not prompt", async () => {
    const apiKeyPrompt = vi.fn(async () => "typed-key");

    const creds = await resolveChatCredentials({
      providerOverride: "openai",
      configRepo: emptyConfigRepo,
      env: { OPENAI_API_KEY: "env-key" },
      apiKeyPrompt,
    });

    expect(apiKeyPrompt).not.toHaveBeenCalled();
    expect(creds?.providerId).toBe("openai");
    expect(creds?.apiKey?.reveal()).toBe("env-key");
  });

  it("never serializes the resolved key", async () => {
    const creds = await resolveChatCredentials({ configRepo: emptyConfigRepo, env: { OPENAI_API_KEY: "env-key" } });
    expect(JSON.stringify(creds)).not.toContain("env-key");
  });

  it("auto-detects the provider from whichever env key is set", async () => {
    const creds = await resolveChatCredentials({ configRepo: emptyConfigRepo, env: { GROQ_API_KEY: "gk" } });
    expect(creds?.providerId).toBe("groq");
    expect(creds?.apiKey?.reveal()).toBe("gk");
  });

  it("accepts any catalog provider id as an override", async () => {
    const creds = await resolveChatCredentials({
      providerOverride: "mistral",
      configRepo: emptyConfigRepo,
      env: { MISTRAL_API_KEY: "mk" },
    });
    expect(creds?.providerId).toBe("mistral");
  });

  it("returns null when the provider needs a key and there is neither an env var nor a terminal", async () => {
    expect(await resolveChatCredentials({ configRepo: storedConfigRepo, env: {} })).toBeNull();
  });

  it("returns null when the prompt yields a blank key", async () => {
    const creds = await resolveChatCredentials({ configRepo: emptyConfigRepo, env: {}, apiKeyPrompt: async () => "   " });
    expect(creds).toBeNull();
  });

  it("needs no key for a keyless provider and never prompts for one", async () => {
    const apiKeyPrompt = vi.fn(async () => "unused");

    const creds = await resolveChatCredentials({ providerOverride: "ollama", configRepo: emptyConfigRepo, env: {}, apiKeyPrompt });

    expect(apiKeyPrompt).not.toHaveBeenCalled();
    expect(creds).toEqual({ providerId: "ollama", model: "llama3", apiKey: undefined, baseUrl: undefined });
  });

  it("lets the model override win over the stored model", async () => {
    const creds = await resolveChatCredentials({
      modelOverride: " claude-opus-4-8 ",
      configRepo: storedConfigRepo,
      env: { ANTHROPIC_API_KEY: "k" },
    });
    expect(creds?.model).toBe("claude-opus-4-8");
  });
});
