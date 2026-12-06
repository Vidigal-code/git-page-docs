import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { createServer } from "../src/server";

const providerRequest = vi.fn<typeof fetch>(async () => new Response(
  'data: {"choices":[{"delta":{"content":"Refunds go through the gateway."}}]}\n\ndata: [DONE]\n\n',
  { status: 200 },
));
let root: string;
let client: Client;
let server: ReturnType<typeof createServer>;

interface ToolOutcome {
  isError: boolean;
  text: string;
  structured: unknown;
}

async function call(name: string, args: Record<string, unknown>): Promise<ToolOutcome> {
  const result = CallToolResultSchema.parse(await client.callTool({ name, arguments: args }));
  const text = result.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("\n");
  return { isError: result.isError === true, text, structured: result.structuredContent };
}

/** The user message of the single provider request, as sent on the wire. */
function sentUserMessage(): string {
  const body = JSON.parse(String(providerRequest.mock.calls[0][1]?.body)) as { messages: Array<{ role: string; content: string }> };
  return body.messages.filter((message) => message.role === "user").map((message) => message.content).join("\n");
}

beforeEach(async () => {
  root = mkdtempSync(path.join(os.tmpdir(), "gpd-mcp-retrieval-"));
  mkdirSync(path.join(root, "src"));
  writeFileSync(path.join(root, "src", "payment.ts"), "export function refundPayment(id: string) {\n  return gateway.refund(id);\n}\n", "utf8");
  writeFileSync(path.join(root, "src", "cache.ts"), "export const cache = new Map<string, string>();\n", "utf8");
  writeFileSync(path.join(root, ".env"), "GATEWAY_TOKEN=fixture-secret refund\n", "utf8");
  providerRequest.mockClear();
  vi.stubEnv("OPENAI_API_KEY", "fixture-key");
  vi.stubGlobal("fetch", providerRequest);
  server = createServer(root);
  client = new Client({ name: "project-retrieval-test", version: "1.0.0" });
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

describe("retrieve_context", () => {
  it("returns the passages relevant to the query with their sources, without calling a provider", async () => {
    const result = await call("retrieve_context", { query: "how does a refund work" });

    expect(result.isError).toBe(false);
    expect(result.structured).toMatchObject({ sources: [{ path: "src/payment.ts", startLine: 1 }] });
    expect(result.text).toContain("gateway.refund(id)");
    expect(providerRequest).not.toHaveBeenCalled();
  });

  it("never returns content of a protected file, even when it matches the query", async () => {
    const result = await call("retrieve_context", { query: "gateway token refund" });
    expect(result.text).not.toContain("fixture-secret");
    expect(JSON.stringify(result.structured)).not.toContain(".env");
  });

  it("honors the requested size and rejects sizes outside the allowed range", async () => {
    const small = await call("retrieve_context", { query: "refund", maxChars: 200 });
    expect((small.structured as { context: string }).context.length).toBeLessThanOrEqual(200);
    expect((await call("retrieve_context", { query: "refund", maxChars: 10 })).isError).toBe(true);
    expect((await call("retrieve_context", { query: "refund", maxChars: 10_000_000 })).isError).toBe(true);
    expect((await call("retrieve_context", { query: "" })).isError).toBe(true);
  });

  it("is advertised as a read-only tool", async () => {
    const { tools } = await client.listTools();
    expect(tools.find((tool) => tool.name === "retrieve_context")?.annotations).toMatchObject({ readOnlyHint: true });
  });
});

describe("ask_project", () => {
  it("sends the question with the retrieved passages and lists the sources under the answer", async () => {
    const result = await call("ask_project", { question: "How does a refund work?" });

    expect(result.isError).toBe(false);
    expect(result.text).toContain("Refunds go through the gateway.");
    expect(result.text).toContain("Sources:\n- src/payment.ts:1-3");
    expect(providerRequest).toHaveBeenCalledTimes(1);
    expect(sentUserMessage()).toContain("How does a refund work?");
    expect(sentUserMessage()).toContain("gateway.refund(id)");
    expect(sentUserMessage()).not.toContain("fixture-secret");
  });

  it("rejects an empty or oversized question before any work", async () => {
    expect((await call("ask_project", { question: "" })).isError).toBe(true);
    expect((await call("ask_project", { question: "q".repeat(4001) })).isError).toBe(true);
    expect(providerRequest).not.toHaveBeenCalled();
  });
});
