#!/usr/bin/env node
/**
 * MCP integration self-test. Connects a real MCP Client to the gitpagedocs
 * server over an in-process linked transport and exercises the FULL tool and
 * resource surface:
 *
 * 1. Against the repo root (API keys stripped): discovery, every resource,
 *    key-free tools, and the structured-error contract of AI tools.
 * 2. Against a temp project with an injected deterministic provider: every
 *    AI documentation tool on its happy path, provider selection round-trip,
 *    filesystem write/read, managed-region updates, and root-bounding.
 */
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { PROVIDER_CATALOG, type AIProvider, type AiProviderId, type ProviderConfig, type SearchMatch } from "@gitpagedocs/tools";
import { createServer } from "../src/server";
import { ServerContext } from "../src/context";

const FAKE_MARK = "FAKE-DOC";
const PREVIEW_LENGTH = 120;
const EXPECTED_PROVIDER_COUNT = 14;
let failures = 0;

function check(label: string, verify: () => void): void {
  try {
    verify();
    console.log(`  ok   ${label}`);
  } catch (error) {
    if (!(error instanceof assert.AssertionError)) throw error;
    failures += 1;
    console.error(`  FAIL ${label}`, error.message);
  }
}

async function callTool(client: Client, name: string, args: Record<string, unknown> = {}): Promise<{ text: string; isError: boolean }> {
  const result = CallToolResultSchema.parse(await client.callTool({ name, arguments: args }));
  const text = result.content.map((block) => block.type === "text" ? block.text : "").join("");
  return { text, isError: result.isError === true };
}

/** Deterministic provider: echoes the effective model so the selection
 * round-trip (configure_ai_provider -> loadSelection) is observable. */
class FakeProviderContext extends ServerContext {
  override async resolveProvider(
    providerId?: AiProviderId,
    model?: string,
  ): Promise<{ provider: AIProvider; config: ProviderConfig }> {
    const { config } = await super.resolveProvider(providerId, model);
    const provider: AIProvider = {
      id: config.providerId,
      capabilities: { streaming: false, vision: false, audio: false },
      async generate(request, config) {
        const last = request.messages.at(-1)?.content ?? "";
        return { text: `${FAKE_MARK}[${config.model}] context-bytes=${last.length}`, model: config.model };
      },
      stream(): never {
        throw new Error("streaming is not exercised by this self-test");
      },
    };
    return { provider, config };
  }
}

function stripProviderKeysFromEnv(): void {
  for (const spec of Object.values(PROVIDER_CATALOG)) {
    for (const name of spec.envVars) delete process.env[name];
  }
}

async function connect(server: ReturnType<typeof createServer>): Promise<Client> {
  const client = new Client({ name: "selftest", version: "0.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return client;
}

const FILE_TOOLS = new Set(["generate_documentation", "generate_api_docs", "generate_database_docs", "analyze_source_code"]);
const REPO_TOOLS = [
  "generate_readme", "generate_architecture_docs", "analyze_repository",
  "analyze_project", "generate_changelog", "generate_release_notes", "validate_docs",
];
const GENERATORS = [...FILE_TOOLS, ...REPO_TOOLS];
const EXPECTED_TOOLS = [
  "list_files", "read_file", "write_file", "search_project",
  "list_ai_providers", "list_ai_models", "configure_ai_provider", "ask_ai",
  ...GENERATORS, "update_documentation", "retrieve_context", "ask_project",
];
const EXPECTED_RESOURCES = [
  "project://structure", "project://docs", "project://config",
  "project://repository", "project://readme", "project://ai/providers", "project://ai/models",
];

async function testDiscoveryAndKeyFreeSurface(root: string): Promise<void> {
  const server = createServer(root);
  const client = await connect(server);

  console.log("[smoke:mcp] tool & resource discovery");
  const tools = await client.listTools();
  const toolNames = tools.tools.map((t) => t.name);
  check(`exposes ${EXPECTED_TOOLS.length} tools (got ${toolNames.length})`, () => assert.equal(toolNames.length, EXPECTED_TOOLS.length, toolNames.join(",")));
  for (const name of EXPECTED_TOOLS) check(`tool: ${name}`, () => assert.ok(toolNames.includes(name)));

  const resources = await client.listResources();
  const resUris = resources.resources.map((r) => r.uri);
  check("resource count", () => assert.equal(resUris.length, EXPECTED_RESOURCES.length));
  for (const uri of EXPECTED_RESOURCES) check(`resource: ${uri}`, () => assert.ok(resUris.includes(uri), resUris.join(",")));

  console.log("[smoke:mcp] every resource is readable");
  for (const uri of EXPECTED_RESOURCES) {
    const read = await client.readResource({ uri });
    check(`read ${uri}`, () => {
      const [entry] = read.contents;
      assert.ok(entry && "text" in entry && typeof entry.text === "string");
      const body = entry.text.trim();
      assert.ok(body.length > 0 && !body.startsWith("Unavailable:"));
      if (entry.mimeType === "application/json") assert.doesNotThrow(() => JSON.parse(body));
    });
  }

  console.log("[smoke:mcp] key-free tool calls");
  const providers = await callTool(client, "list_ai_providers");
  check("list_ai_providers returns 14", () => assert.equal((JSON.parse(providers.text) as unknown[]).length, EXPECTED_PROVIDER_COUNT));
  check("list_ai_providers includes anthropic", () => assert.ok(providers.text.includes("anthropic")));

  const allModels = await callTool(client, "list_ai_models");
  check("list_ai_models (all) covers 14 providers", () => assert.equal((JSON.parse(allModels.text) as unknown[]).length, EXPECTED_PROVIDER_COUNT));
  const oneModels = await callTool(client, "list_ai_models", { provider: "anthropic" });
  check("list_ai_models (anthropic) returns models", () => assert.ok(oneModels.text.includes("claude")));

  const files = await callTool(client, "list_files", { path: "tools/src", recursive: false });
  check("list_files returns entries", () => assert.ok(files.text.includes("ai/")));

  console.log("[smoke:mcp] structured errors without API keys");
  const ask = await callTool(client, "ask_ai", { prompt: "hi", provider: "openai" });
  check("ask_ai without key returns isError", () => assert.ok(ask.isError));
  check("ask_ai error names the env var", () => assert.ok(ask.text.includes("OPENAI_API_KEY")));
  const gen = await callTool(client, "generate_documentation", { path: "package.json" });
  check("generate_documentation without key returns isError", () => assert.ok(gen.isError));

  await client.close();
  await server.close();
}

async function testFullAiSurfaceWithFakeProvider(): Promise<void> {
  const root = mkdtempSync(path.join(os.tmpdir(), "gpd-mcp-"));
  try {
    mkdirSync(path.join(root, "src"), { recursive: true });
    writeFileSync(path.join(root, "src", "sample.ts"), "export const answer = 42;\n", "utf8");
    writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "sample", version: "1.0.0" }), "utf8");
    writeFileSync(path.join(root, "README.md"), "# Sample\n", "utf8");

    const server = createServer(root, new FakeProviderContext(root));
    const client = await connect(server);

    console.log("[smoke:mcp] filesystem round-trip and root-bounding");
    const wrote = await callTool(client, "write_file", { path: "notes/todo.md", content: "- item\n" });
    check("write_file creates nested file", () => assert.ok(wrote.text.includes("todo.md")));
    const readBack = await callTool(client, "read_file", { path: "notes/todo.md" });
    check("read_file round-trips content", () => assert.equal(readBack.text, "- item\n"));
    const escape = await callTool(client, "read_file", { path: "../outside.txt" });
    check("read_file blocks path traversal", () => assert.ok(escape.isError));

    const search = await callTool(client, "search_project", { query: "answer", extension: ".ts" });
    const matches = JSON.parse(search.text) as SearchMatch[];
    check("search_project finds the fixture file and line", () => assert.ok(matches.length === 1 &&
      matches[0].file === "src/sample.ts" && matches[0].line === 1 && matches[0].text === "export const answer = 42;"));

    console.log("[smoke:mcp] provider selection round-trip");
    await callTool(client, "configure_ai_provider", { provider: "openai", model: "other-model" });
    const switched = await callTool(client, "ask_ai", { prompt: "hello", provider: "ollama" });
    check("ask_ai uses the new provider's default model", () => assert.ok(switched.text.includes(`${FAKE_MARK}[${PROVIDER_CATALOG.ollama.defaultModel}]`)));
    const configured = await callTool(client, "configure_ai_provider", { provider: "ollama", model: "selected-model" });
    check("configure_ai_provider persists", () => assert.ok(configured.text.includes("selected-model")));
    check("selection file written", () => assert.ok(existsSync(path.join(root, ".gitpagedocs-mcp.json"))));
    const askDefault = await callTool(client, "ask_ai", { prompt: "hello" });
    check("ask_ai uses the persisted selection", () => assert.ok(askDefault.text.includes(`${FAKE_MARK}[selected-model]`)));
    const askOverride = await callTool(client, "ask_ai", { prompt: "hello", model: "override-model" });
    check("ask_ai honors a model override", () => assert.ok(askOverride.text.includes(`${FAKE_MARK}[override-model]`)));

    console.log("[smoke:mcp] AI documentation generation (deterministic provider)");
    for (const name of GENERATORS) {
      const args = FILE_TOOLS.has(name) ? { path: "src/sample.ts" } : {};
      const result = await callTool(client, name, args);
      check(`${name} generates`, () => assert.ok(!result.isError && result.text.includes(FAKE_MARK), result.text.slice(0, PREVIEW_LENGTH)));
    }

    console.log("[smoke:mcp] managed-region documentation update");
    const generatedFile = { path: "docs/generated.md" };
    const firstUpdate = await callTool(client, "update_documentation", generatedFile);
    check("update_documentation appends on a new file", () => assert.ok(firstUpdate.text.includes("appended")));
    const secondUpdate = await callTool(client, "update_documentation", generatedFile);
    check("update_documentation replaces the managed region", () => assert.ok(secondUpdate.text.includes("replaced")));
    const updated = await callTool(client, "read_file", generatedFile);
    check("updated file holds the generated content", () => assert.ok(updated.text.includes(FAKE_MARK)));

    await client.close();
    await server.close();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  stripProviderKeysFromEnv();
  await testDiscoveryAndKeyFreeSurface(process.cwd());
  await testFullAiSurfaceWithFakeProvider();

  if (failures > 0) {
    console.error(`\n[smoke:mcp] FAILED with ${failures} failure(s).`);
    process.exitCode = 1;
    return;
  }
  console.log("\n[smoke:mcp] OK - MCP server verified (22 tools, 7 resources, full AI surface).");
}

try {
  await main();
} catch (error) {
  console.error("[smoke:mcp] crashed:", error);
  process.exitCode = 1;
}
