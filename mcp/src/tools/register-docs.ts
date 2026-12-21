import { relative, resolve, sep } from "node:path";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { DocumentationService, DocUpdater, type GenerateDocInput, type AiProviderId } from "@gitpagedocs/tools";
import type { ServerContext } from "../context";
import { text, safe } from "../result";
import { pathSchema, promptSchema, providerSchema } from "../schemas";
import { repoListing, fileContext, packageContext, gitLog, docsContext } from "../gather";
import { withProviderDeadline } from "../deadline";

const HISTORY_LIMIT = 80;
const MAX_DOCUMENT_BYTES = 512_000;
const providerOpt = providerSchema.optional().describe("Override the configured AI provider id.");

async function generate(ctx: ServerContext, input: GenerateDocInput, providerId?: AiProviderId): Promise<string> {
  const { provider, config } = await ctx.resolveProvider(providerId);
  const service = new DocumentationService(provider, config);
  return withProviderDeadline((signal) => service.generate({ ...input, signal }));
}

async function projectContext(ctx: ServerContext): Promise<string> {
  const [listing, manifest] = await Promise.all([repoListing(ctx), packageContext(ctx)]);
  return `${listing}\n\n${manifest}`;
}

async function historyContext(ctx: ServerContext): Promise<string> {
  return (await gitLog(ctx, HISTORY_LIMIT)) || repoListing(ctx);
}

const FILE_TOOLS = [
  { name: "generate_documentation", kind: "documentation", description: "Generate developer documentation for a source file." },
  { name: "generate_api_docs", kind: "api", description: "Generate API reference docs for a file." },
  { name: "generate_database_docs", kind: "database", description: "Generate data-model documentation for a file." },
  { name: "analyze_source_code", kind: "analyze-source", description: "Analyze a source file: responsibilities, issues, suggestions." },
] as const;

const PROJECT_TOOLS = [
  { name: "generate_readme", kind: "readme", gather: projectContext, description: "Generate a README from the repository." },
  { name: "generate_architecture_docs", kind: "architecture", gather: repoListing, description: "Generate architecture documentation for the repository." },
  { name: "analyze_repository", kind: "analyze-repository", gather: repoListing, description: "Analyze the repository structure and stack." },
  { name: "analyze_project", kind: "analyze-project", gather: projectContext, description: "Analyze the project: architecture, dependencies, risks." },
  { name: "generate_changelog", kind: "changelog", gather: historyContext, description: "Generate a CHANGELOG from recent commits." },
  { name: "generate_release_notes", kind: "release-notes", gather: historyContext, description: "Generate release notes from recent commits." },
  { name: "validate_docs", kind: "validate", gather: docsContext, description: "Review docs for accuracy, completeness and broken references." },
] as const;

export function registerDocsTools(server: McpServer, ctx: ServerContext): void {
  for (const { name, description, kind } of FILE_TOOLS) {
    server.registerTool(
      name,
      { description, inputSchema: { path: pathSchema.describe("Relative file path."), provider: providerOpt } },
      safe(async ({ path, provider }) => text(await generate(ctx, { kind, context: await fileContext(ctx, path) }, provider))),
    );
  }

  for (const { name, description, kind, gather } of PROJECT_TOOLS) {
    server.registerTool(
      name,
      { description, inputSchema: { provider: providerOpt } },
      safe(async ({ provider }) => text(await generate(ctx, { kind, context: await gather(ctx) }, provider))),
    );
  }

  server.registerTool(
    "update_documentation",
    {
      description: "Regenerate and patch the managed region of a documentation file (preserves manual content).",
      inputSchema: {
        path: pathSchema.describe("Target documentation file."),
        instructions: promptSchema.optional().describe("What to update."),
        provider: providerOpt,
      },
    },
    safe(async ({ path, instructions, provider }) => {
      const existing = await ctx.files.readOptional(path, MAX_DOCUMENT_BYTES);
      const generated = await generate(ctx, { kind: "update", context: `Existing file:\n${existing ?? ""}`, instructions }, provider);
      const updated = await new DocUpdater(ctx.files).updateManagedFile(path, generated, {
        maxBytes: MAX_DOCUMENT_BYTES,
        ifMissing: existing === undefined ? "create" : "error",
      });
      const written = relative(ctx.root, resolve(ctx.root, updated.path)).replaceAll(sep, "/");
      return text(`Updated ${written} (${updated.replaced ? "replaced" : "appended"} managed region).`);
    }),
  );
}
