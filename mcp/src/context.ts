import path from "node:path";
import { readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import {
  FileService,
  GitPageDocsConfigLoader,
  CatalogModelRegistry,
  createDefaultFactory,
  resolveApiKeyFromEnv,
  ALL_PROVIDER_IDS,
  PROVIDER_CATALOG,
  ConfigurationError,
  ProviderError,
  type AiProviderId,
  type AIProvider,
  type ProviderConfig,
} from "@gitpagedocs/tools";
import { modelSchema, providerSchema } from "./schemas";

const SELECTION_FILE = ".gitpagedocs-mcp.json";

/** Providers whose endpoint is user-hosted read their base URL from this variable. */
const BASE_URL_ENV_KEYS: Partial<Record<AiProviderId, string>> = {
  ollama: "OLLAMA_BASE_URL",
  "azure-openai": "AZURE_OPENAI_BASE_URL",
};

const selectionSchema = z.object({ provider: providerSchema, model: modelSchema.optional() });

type ProviderSelection = z.infer<typeof selectionSchema>;

const DEFAULT_SELECTION: ProviderSelection = { provider: "openai" };

function resolveBaseUrlFromEnv(providerId: AiProviderId): string | undefined {
  const name = BASE_URL_ENV_KEYS[providerId];
  return name ? process.env[name] : undefined;
}

function isMissingFileError(error: unknown): boolean {
  return error instanceof Error && (error as NodeJS.ErrnoException).code === "ENOENT";
}

/** The parsed selection file, or undefined when it is missing or not JSON. */
async function readSelectionFile(filePath: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (isMissingFileError(error) || error instanceof SyntaxError) return undefined;
    throw error;
  }
}

/**
 * Shared services for every MCP tool/resource. Holds no secrets: an API key is
 * read from the process environment at the moment a provider call is built and
 * is never stored, written to the project or returned to the client.
 */
export class ServerContext {
  readonly files: FileService;
  readonly models = new CatalogModelRegistry();
  readonly configLoader = new GitPageDocsConfigLoader();
  private readonly factory = createDefaultFactory();

  constructor(readonly root: string = process.cwd()) {
    this.files = new FileService(root);
  }

  listModels(providerId?: AiProviderId): Array<{ provider: AiProviderId; models: string[] }> {
    const providers = providerId ? [providerId] : ALL_PROVIDER_IDS;
    return providers.map((provider) => ({
      provider,
      models: this.models.list(provider).map((model) => model.id),
    }));
  }

  /**
   * The saved provider/model. A missing file or one that is not JSON yields the
   * default; readable JSON with an unknown provider or a wrong shape is an error.
   */
  async loadSelection(): Promise<ProviderSelection> {
    const raw = await readSelectionFile(this.selectionPath());
    if (raw === undefined) return DEFAULT_SELECTION;
    const stored = selectionSchema.safeParse(raw);
    if (!stored.success) {
      throw new ConfigurationError(`${SELECTION_FILE} does not name a supported AI provider. Run configure_ai_provider again.`);
    }
    return stored.data;
  }

  async saveSelection(selection: ProviderSelection): Promise<void> {
    await writeFile(this.selectionPath(), JSON.stringify(selectionSchema.parse(selection), null, 2), "utf8");
  }

  /** Build a provider + config, resolving the API key from the environment. */
  async resolveProvider(
    providerId?: AiProviderId,
    model?: string,
  ): Promise<{ provider: AIProvider; config: ProviderConfig }> {
    const selection = await this.loadSelection();
    const id = providerId ?? selection.provider;
    if (!Object.hasOwn(PROVIDER_CATALOG, id)) throw new ConfigurationError(`Unknown AI provider: ${id}`);
    const spec = PROVIDER_CATALOG[id];
    const apiKey = resolveApiKeyFromEnv(id);
    if (spec.auth !== "none" && !apiKey) {
      throw new ProviderError(`No API key for ${spec.label}. Set ${spec.envVars.join(" or ")} in the environment.`);
    }
    const savedModel = selection.provider === id ? selection.model : undefined;
    return {
      provider: this.factory.create(id),
      config: {
        providerId: id,
        model: model ?? savedModel ?? spec.defaultModel,
        apiKey,
        baseUrl: resolveBaseUrlFromEnv(id),
      },
    };
  }

  private selectionPath(): string {
    return path.join(this.root, SELECTION_FILE);
  }
}
