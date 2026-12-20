import { NullSink, ProviderError, createLogger } from "@gitpagedocs/tools";
import type { AIProvider, AiProviderId } from "@gitpagedocs/tools/ports";
import { describe, expect, it } from "vitest";
import { AiClient } from "../../src/ai/client";
import { collectSources } from "../../src/ai/sources/collect";
import { UsageError } from "../../src/errors";
import { SecretRegistry } from "../../src/logging/file-logger";
import { runCli } from "../../src/run";
import { networkFailure } from "../support/fake-web";
import { ScriptedProvider } from "../support/scripted-provider";
import { testContext } from "../support/test-context";

const OFFLINE = networkFailure("getaddrinfo ENOTFOUND api.github.com", "ENOTFOUND");
const offline: typeof fetch = () => Promise.reject(OFFLINE);

function clientFailingWith(error: Error, providerId: AiProviderId = "anthropic"): { client: AiClient; attempts: () => number } {
  let attempts = 0;
  const provider: AIProvider = {
    id: providerId,
    capabilities: { streaming: true, vision: false, audio: false },
    generate: () => Promise.reject(new Error("not used")),
    async *stream() {
      attempts += 1;
      throw error;
    },
  };
  const client = new AiClient({
    connection: { providerId, model: "a-model" },
    provider,
    settings: { temperature: 0.3, maxRetries: 2, timeout: 5_000, contextChars: 120_000, concurrency: 3 },
    logger: createLogger({ sink: new NullSink() }),
    secrets: new SecretRegistry(),
    sleep: async () => undefined,
  });
  return { client, attempts: () => attempts };
}

const ASK = { messages: [{ role: "user" as const, content: "Document this." }] };

describe("a provider that cannot be reached", () => {
  it("is told in one line with the reason, once every attempt failed", async () => {
    const { client, attempts } = clientFailingWith(networkFailure("getaddrinfo ENOTFOUND api.anthropic.com", "ENOTFOUND"));

    const answer = client.complete(ASK);

    await expect(answer).rejects.toThrow(ProviderError);
    await expect(answer).rejects.toThrow("Anthropic (Claude) could not be reached: getaddrinfo ENOTFOUND api.anthropic.com. Check the connection, then run the command again.");
    expect(attempts()).toBe(3);
  });

  it("may be one that is not running on this machine", async () => {
    // Node tries the two addresses of localhost and leaves the message of the cause empty.
    const { client } = clientFailingWith(networkFailure("", "ECONNREFUSED"), "ollama");

    await expect(client.complete(ASK)).rejects.toThrow("could not be reached: ECONNREFUSED. Check that it is running, then run the command again.");
  });

  it("is not what a defect of the code is taken for: it is not tried again and keeps its stack", async () => {
    const defect = new TypeError("x is not a function");
    const { client, attempts } = clientFailingWith(defect);

    await expect(client.complete(ASK)).rejects.toBe(defect);
    expect(attempts()).toBe(1);
  });
});

describe("a source that cannot be reached", () => {
  const project = { projectDir: "/project", excludedFolders: [], env: {} };

  it.each(["https://github.com/Ada/engine", "https://example.org/guide"])("is told in one line: %s", async (address) => {
    const collected = collectSources([address], { ...project, fetch: offline });

    await expect(collected).rejects.toThrow(UsageError);
    await expect(collected).rejects.toThrow(`${address} could not be reached: getaddrinfo ENOTFOUND api.github.com. Check the connection, then run the command again.`);
  });

  it("may be one that did not answer in time", async () => {
    const late: typeof fetch = () => Promise.reject(new DOMException("The operation was aborted due to timeout", "TimeoutError"));

    await expect(collectSources(["https://example.org/guide"], { ...project, fetch: late })).rejects.toThrow("https://example.org/guide could not be reached: The operation was aborted due to timeout.");
  });
});

describe("a command away from any network", () => {
  it("ends with one line and no stack", async () => {
    const context = await testContext({
      terminal: false,
      config: { projects: [{ project: "my-project", provider: "Anthropic (Claude)", paths: ["https://github.com/Ada/engine"] }] },
      env: { ANTHROPIC_API_KEY: "sk-ant-test-0123456789abcdef" },
      provider: new ScriptedProvider(),
    });

    const code = await runCli({ ...context, fetch: offline }, ["document"]);

    expect(code).toBe(1);
    expect(context.out.notices).toBe("Error: https://github.com/Ada/engine could not be reached: getaddrinfo ENOTFOUND api.github.com. Check the connection, then run the command again.");
  });
});
