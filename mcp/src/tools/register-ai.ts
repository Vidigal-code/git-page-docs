import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { PROVIDER_CATALOG, ALL_PROVIDER_IDS } from "@gitpagedocs/tools";
import type { ServerContext } from "../context";
import { json, text, safe } from "../result";
import { modelSchema, promptSchema, providerSchema } from "../schemas";
import { withProviderDeadline } from "../deadline";

/** AI provider/model info, configuration, and one-shot generation. */
export function registerAiTools(server: McpServer, ctx: ServerContext): void {
  server.registerTool(
    "list_ai_providers",
    { description: "List the available AI providers with their default models and capabilities." },
    safe(async () =>
      json(
        ALL_PROVIDER_IDS.map((id) => ({
          id,
          label: PROVIDER_CATALOG[id].label,
          defaultModel: PROVIDER_CATALOG[id].defaultModel,
          capabilities: PROVIDER_CATALOG[id].capabilities,
        })),
      ),
    ),
  );

  server.registerTool(
    "list_ai_models",
    {
      description: "List the catalog models for a provider (or all providers).",
      inputSchema: { provider: providerSchema.optional() },
    },
    safe(async ({ provider }) => {
      const ids = provider ? [provider] : ALL_PROVIDER_IDS;
      return json(ids.map((id) => ({ provider: id, models: ctx.models.list(id).map((m) => m.id) })));
    }),
  );

  server.registerTool(
    "configure_ai_provider",
    {
      description:
        "Set the default AI provider/model for this project. Only the provider and model are saved; API keys are read from environment variables and never stored.",
      inputSchema: {
        provider: providerSchema,
        model: modelSchema.optional(),
      },
    },
    safe(async ({ provider, model }) => {
      await ctx.saveSelection({ provider, model });
      const modelSuffix = model ? ` (${model})` : "";
      return text(`Default provider set to ${provider}${modelSuffix}.`);
    }),
  );

  server.registerTool(
    "ask_ai",
    {
      description: "Ask the configured AI provider a question and return its answer.",
      inputSchema: {
        prompt: promptSchema.describe("The user prompt."),
        provider: providerSchema.optional(),
        model: modelSchema.optional(),
        system: promptSchema.optional().describe("Optional system instruction."),
      },
    },
    safe(async ({ prompt, provider, model, system }) => {
      const { provider: impl, config } = await ctx.resolveProvider(provider, model);
      const response = await withProviderDeadline((signal) =>
        impl.generate({ system, messages: [{ role: "user", content: prompt }], temperature: 0.3, signal }, config),
      );
      return text(response.text);
    }),
  );
}
