import { createRequire } from "node:module";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ServerContext } from "./context";
import { registerFilesystemTools } from "./tools/register-filesystem";
import { registerAiTools } from "./tools/register-ai";
import { registerDocsTools } from "./tools/register-docs";
import { registerRetrievalTools } from "./tools/register-retrieval";
import { registerResources } from "./resources/register-resources";

const packageManifest = createRequire(import.meta.url)("../package.json") as { version: string };

/** Reported to MCP clients; the version follows the published package. */
export const SERVER_INFO = { name: "gitpagedocs-mcp", version: packageManifest.version } as const;

/** Build the MCP server with every tool and resource registered.
 * The context is injectable so integration tests can supply deterministic
 * provider resolution without touching the network. */
export function createServer(root: string = process.cwd(), ctx: ServerContext = new ServerContext(root)): McpServer {
  const server = new McpServer(SERVER_INFO);

  registerFilesystemTools(server, ctx);
  registerAiTools(server, ctx);
  registerDocsTools(server, ctx);
  registerRetrievalTools(server, ctx);
  registerResources(server, ctx);

  return server;
}
