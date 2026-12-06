import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { createServer } from "../src/server";
import { DEFAULT_PROVIDER_TIMEOUT_MS, providerTimeoutMs } from "../src/deadline";

/** A provider that never answers: the request settles only when its signal aborts. */
const stalledProvider = vi.fn<typeof fetch>(
  (_input, init) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(init.signal?.reason as Error));
    }),
);
let root: string;
let client: Client;
let server: ReturnType<typeof createServer>;

async function call(name: string, args: Record<string, unknown>): Promise<{ isError: boolean; text: string }> {
  const result = await client.callTool({ name, arguments: args });
  const text = CallToolResultSchema.parse(result).content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("\n");
  return { isError: result.isError === true, text };
}

beforeEach(async () => {
  root = mkdtempSync(path.join(os.tmpdir(), "gpd-mcp-deadline-"));
  writeFileSync(path.join(root, "notes.md"), "# Notes\n", "utf8");
  stalledProvider.mockClear();
  vi.stubEnv("OPENAI_API_KEY", "fixture-key");
  vi.stubEnv("GITPAGEDOCS_AI_TIMEOUT_MS", "40");
  vi.stubGlobal("fetch", stalledProvider);
  server = createServer(root);
  client = new Client({ name: "provider-deadline-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
});

afterEach(async () => {
  await client?.close();
  await server?.close();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
});

describe("MCP provider deadline", () => {
  it.each([
    ["ask_ai", { prompt: "hi" }],
    ["generate_documentation", { path: "notes.md" }],
    ["update_documentation", { path: "notes.md" }],
  ])("ends %s with an error when the provider never answers", async (tool, args) => {
    const result = await call(tool, args);
    expect(result.isError).toBe(true);
    expect(result.text).toMatch(/did not answer within/i);
    expect(stalledProvider).toHaveBeenCalledTimes(1);
  });

  it("falls back to the default for a missing or unusable limit", () => {
    expect(providerTimeoutMs({})).toBe(DEFAULT_PROVIDER_TIMEOUT_MS);
    for (const value of ["", "abc", "0", "-5", "1.5", "99999999999"]) {
      expect(providerTimeoutMs({ GITPAGEDOCS_AI_TIMEOUT_MS: value })).toBe(DEFAULT_PROVIDER_TIMEOUT_MS);
    }
    expect(providerTimeoutMs({ GITPAGEDOCS_AI_TIMEOUT_MS: "1500" })).toBe(1500);
  });
});
