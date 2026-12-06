import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  buildGroundedPrompt,
  DEFAULT_CONTEXT_CHARS,
  formatSource,
  GROUNDED_ANSWER_SYSTEM,
  retrieveContext,
} from "@gitpagedocs/tools";
import type { ServerContext } from "../context";
import { withProviderDeadline } from "../deadline";
import { safe, text } from "../result";
import { contextSizeSchema, modelSchema, providerSchema, querySchema, questionSchema } from "../schemas";

const sourceSchema = z.object({ path: z.string(), startLine: z.number(), endLine: z.number() });

/** Retrieval over the project: the passages relevant to a question, and answers grounded on them. */
export function registerRetrievalTools(server: McpServer, ctx: ServerContext): void {
  server.registerTool(
    "retrieve_context",
    {
      title: "Retrieve project context",
      description:
        "Return the passages of the project's text files most relevant to a query, with their file paths and line ranges. No AI provider is called.",
      inputSchema: {
        query: querySchema.min(1).describe("What to look for, in plain words."),
        maxChars: contextSizeSchema.optional().describe(`Largest context to return (default ${DEFAULT_CONTEXT_CHARS}).`),
      },
      outputSchema: { context: z.string(), sources: z.array(sourceSchema) },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    safe(async ({ query, maxChars }) => {
      const retrieved = retrieveContext(await ctx.files.readTextFiles(), query, { maxChars });
      const output = { context: retrieved.context, sources: [...retrieved.sources] };
      return { ...text(output.context || "No matching project text was found."), structuredContent: output };
    }),
  );

  server.registerTool(
    "ask_project",
    {
      title: "Ask about the project",
      description:
        "Answer a question about this project: the most relevant passages are retrieved and sent to the configured AI provider with the question. The answer lists its sources.",
      inputSchema: {
        question: questionSchema.describe("The question about the project."),
        provider: providerSchema.optional(),
        model: modelSchema.optional(),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    safe(async ({ question, provider, model }) => {
      const { provider: impl, config } = await ctx.resolveProvider(provider, model);
      const grounded = buildGroundedPrompt(question, await ctx.files.readTextFiles());
      const response = await withProviderDeadline((signal) =>
        impl.generate(
          { system: GROUNDED_ANSWER_SYSTEM, messages: [{ role: "user", content: grounded.prompt }], temperature: 0.2, signal },
          config,
        ),
      );
      const sources = grounded.sources.map((source) => `- ${formatSource(source)}`).join("\n");
      return text(sources ? `${response.text}\n\nSources:\n${sources}` : response.text);
    }),
  );
}
