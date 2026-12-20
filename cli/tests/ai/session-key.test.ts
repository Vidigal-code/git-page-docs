import { inspect } from "node:util";
import { describe, expect, it } from "vitest";
import { requestSessionKey, type KeySource } from "../../src/ai/session-key";
import { UsageError } from "../../src/errors";
import { SecretRegistry } from "../../src/logging/file-logger";
import { ScriptedPrompter, inTurn, type Script } from "../support/scripted-prompter";

const KEY = "sk-ant-test-0000000000";

function source(script: Script, changes: Partial<KeySource> = {}): KeySource & { prompter: ScriptedPrompter; secrets: SecretRegistry } {
  return { env: {}, prompter: new ScriptedPrompter(script), terminal: true, secrets: new SecretRegistry(), ...changes } as KeySource & {
    prompter: ScriptedPrompter;
    secrets: SecretRegistry;
  };
}

describe("requestSessionKey", () => {
  it("asks for the key of the provider in the terminal and keeps it sealed", async () => {
    const from = source({ "Anthropic (Claude) API key:": KEY });

    const key = await requestSessionKey({ providerId: "anthropic" }, from);

    expect(from.prompter.asked).toEqual(["Anthropic (Claude) API key:"]);
    expect(key?.reveal()).toBe(KEY);
    expect(`${String(key)} ${JSON.stringify({ key })} ${inspect(key)}`).not.toContain(KEY);
    expect(from.secrets.redact(`sent ${KEY}`)).toBe("sent [redacted]");
  });

  it("asks again every time, also when a key was already given in this run", async () => {
    const from = source({ "Anthropic (Claude) API key:": KEY });

    await requestSessionKey({ providerId: "anthropic" }, from);
    await requestSessionKey({ providerId: "anthropic" }, from);

    expect(from.prompter.asked).toHaveLength(2);
  });

  it("refuses an empty answer when there is no other source, and asks again", async () => {
    const from = source({ "OpenAI API key:": inTurn("", "sk-openai-test") });

    const key = await requestSessionKey({ providerId: "openai" }, from);

    expect(from.prompter.rejected).toEqual(["A key is needed. It stays in memory and is never saved."]);
    expect(key?.reveal()).toBe("sk-openai-test");
  });

  it("offers the environment variable of the provider as what an empty answer means", async () => {
    const from = source({ "Anthropic (Claude) API key: (Enter uses ANTHROPIC_API_KEY)": "" }, { env: { ANTHROPIC_API_KEY: ` ${KEY} ` } });

    const key = await requestSessionKey({ providerId: "anthropic" }, from);

    expect(key?.reveal()).toBe(KEY);
  });

  it("uses the wording of the command and accepts no key when the key is optional", async () => {
    const from = source({ "GitHub IA API-KEY (optional):": "" });

    const key = await requestSessionKey({ providerId: "anthropic", message: "GitHub IA API-KEY (optional):", optional: true }, from);

    expect(key).toBeUndefined();
    expect(from.prompter.rejected).toEqual([]);
  });

  it("reads the environment variable where nobody can be asked", async () => {
    const from = source({}, { terminal: false, env: { CLAUDE_API_KEY: KEY } });

    const key = await requestSessionKey({ providerId: "anthropic" }, from);

    expect(key?.reveal()).toBe(KEY);
    expect(from.prompter.asked).toEqual([]);
  });

  it("stops, naming the variable to set, where nobody can be asked and none is set", async () => {
    const from = source({}, { terminal: false });

    const attempt = requestSessionKey({ providerId: "anthropic" }, from);

    await expect(attempt).rejects.toThrow(UsageError);
    await expect(attempt).rejects.toThrow(/ANTHROPIC_API_KEY/);
  });

  it("asks nothing for a provider that needs no key", async () => {
    const from = source({});

    expect(await requestSessionKey({ providerId: "ollama" }, from)).toBeUndefined();
    expect(from.prompter.asked).toEqual([]);
  });

  it("cannot be opened once the run has ended", async () => {
    const from = source({ "Anthropic (Claude) API key:": KEY });
    const key = await requestSessionKey({ providerId: "anthropic" }, from);

    from.secrets.destroyAll();

    expect(() => key?.reveal()).toThrow("destroyed");
    expect(from.secrets.redact(KEY)).toBe(KEY);
  });
});
