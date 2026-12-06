import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { createServer } from "../src/server";

const providerRequest = vi.fn<typeof fetch>(async () => new Response(
  'data: {"choices":[{"delta":{"content":"Generated"}}]}\n\ndata: [DONE]\n\n',
  { status: 200 },
));
let root: string;
let client: Client;
let server: ReturnType<typeof createServer>;

function toolText(result: unknown): string {
  return CallToolResultSchema.parse(result).content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("\n");
}

async function call(name: string, args: Record<string, unknown>): Promise<{ isError: boolean; text: string }> {
  const result = await client.callTool({ name, arguments: args });
  return { isError: result.isError === true, text: toolText(result) };
}

beforeEach(async () => {
  root = mkdtempSync(path.join(os.tmpdir(), "gpd-mcp-inputs-"));
  mkdirSync(path.join(root, ".git"));
  writeFileSync(path.join(root, ".env"), "OPENAI_API_KEY=fixture-secret\n", "utf8");
  writeFileSync(path.join(root, "README.md"), "# Fixture\n", "utf8");
  providerRequest.mockClear();
  vi.stubEnv("OPENAI_API_KEY", "fixture-key");
  vi.stubGlobal("fetch", providerRequest);
  server = createServer(root);
  client = new Client({ name: "tool-input-validation-test", version: "1.0.0" });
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

describe("MCP tool input validation", () => {
  it("keeps secret files away from the client and from the AI provider", async () => {
    expect((await call("read_file", { path: ".env" })).isError).toBe(true);
    expect((await call("search_project", { query: "fixture-secret" })).text).toBe("[]");
    const generated = await call("generate_documentation", { path: ".env" });
    expect(generated.isError).toBe(true);
    expect(generated.text).not.toContain("fixture-secret");
    expect(providerRequest).not.toHaveBeenCalled();
  });

  it("refuses to write into the repository internals, workflows and secret files", async () => {
    for (const target of [".git/hooks/pre-commit", ".github/workflows/ci.yml", ".env"]) {
      const result = await call("write_file", { path: target, content: "x" });
      expect(result.isError).toBe(true);
      expect(result.text).toMatch(/^VALIDATION_ERROR/);
    }
    expect(existsSync(path.join(root, ".git", "hooks"))).toBe(false);
    const updated = await call("update_documentation", { path: ".git/hooks/pre-commit" });
    expect(updated.isError).toBe(true);
    expect(providerRequest).not.toHaveBeenCalled();
  });

  it.each(["constructor", "__proto__", "nope"])("rejects the provider override %s before any work", async (provider) => {
    const result = await call("generate_readme", { provider });
    expect(result.isError).toBe(true);
    expect(result.text).not.toMatch(/TypeError/);
    expect(providerRequest).not.toHaveBeenCalled();
  });

  it("rejects model names that are oversized or carry unexpected characters", async () => {
    expect((await call("configure_ai_provider", { provider: "openai", model: "x".repeat(201) })).isError).toBe(true);
    expect((await call("configure_ai_provider", { provider: "openai", model: "gpt-4o\n../x" })).isError).toBe(true);
    expect((await call("ask_ai", { prompt: "hi", model: "a b" })).isError).toBe(true);
    expect(existsSync(path.join(root, ".gitpagedocs-mcp.json"))).toBe(false);
    expect((await call("configure_ai_provider", { provider: "openai", model: "ft:gpt-4o-mini:org/custom_1.0" })).isError).toBe(false);
  });

  it("rejects oversized text inputs", async () => {
    expect((await call("read_file", { path: "a".repeat(1025) })).isError).toBe(true);
    expect((await call("search_project", { query: "q".repeat(501) })).isError).toBe(true);
    expect((await call("write_file", { path: "big.md", content: "c".repeat(2_000_001) })).isError).toBe(true);
    expect(existsSync(path.join(root, "big.md"))).toBe(false);
  });
});
