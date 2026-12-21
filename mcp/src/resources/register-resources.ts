import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { PROVIDER_CATALOG, ALL_PROVIDER_IDS } from "@gitpagedocs/tools";
import type { ServerContext } from "../context";
import { repoListing, docsContext, packageContext } from "../gather";
import { describeFailure } from "../result";

interface ProjectResource {
  name: string;
  description: string;
  mimeType: string;
  read: () => Promise<string>;
}

/** Read-only project resources exposed over the MCP `project://` scheme. */
export function registerResources(server: McpServer, ctx: ServerContext): void {
  const register = ({ name, description, mimeType, read }: ProjectResource): void => {
    const uri = `project://${name}`;
    server.registerResource(name.replaceAll("/", "-"), uri, { description, mimeType }, async (url) => {
      let body: string;
      try {
        body = await read();
      } catch (error) {
        body = `Unavailable: ${describeFailure(error)}`;
      }
      return { contents: [{ uri: url.href, mimeType, text: body }] };
    });
  };

  register({
    name: "structure", description: "Recursive project file tree.", mimeType: "text/plain",
    read: () => repoListing(ctx),
  });
  register({
    name: "docs", description: "Concatenated project Markdown documentation.", mimeType: "text/markdown",
    read: () => docsContext(ctx),
  });
  register({
    name: "config", description: "Resolved gitpagedocs configuration.", mimeType: "application/json",
    async read() {
      const { config, sourcePath } = await ctx.configLoader.loadGitPageDocsConfig(ctx.root);
      return JSON.stringify({ sourcePath, config }, null, 2);
    },
  });
  register({
    name: "repository", description: "Repository metadata (package.json).", mimeType: "text/plain",
    read: () => packageContext(ctx),
  });
  register({
    name: "readme", description: "Project README.", mimeType: "text/markdown",
    read: () => ctx.files.read("README.md"),
  });
  register({
    name: "ai/providers", description: "Available AI providers.", mimeType: "application/json",
    read: async () => JSON.stringify(
      ALL_PROVIDER_IDS.map((id) => ({ id, label: PROVIDER_CATALOG[id].label, defaultModel: PROVIDER_CATALOG[id].defaultModel })),
      null,
      2,
    ),
  });
  register({
    name: "ai/models", description: "Catalog models per provider.", mimeType: "application/json",
    read: async () => JSON.stringify(ctx.listModels(), null, 2),
  });
}
