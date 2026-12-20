import { getProviderSpec } from "@gitpagedocs/tools/ai";
import type { AiProviderId } from "@gitpagedocs/tools/ports";
import type { GitPageDocsConfig } from "../config/model";
import { providerDisplayName } from "../config/providers";
import { type CliContext, runLogger } from "../context";
import { AiClient, type AiConnection } from "./client";
import { type KeyRequest, requestSessionKey } from "./session-key";

/** Which provider and model a run uses, before its key is known. */
export interface ModelChoice {
  providerId: AiProviderId;
  /** The default model of the provider when left out. */
  model?: string;
  baseUrl?: string;
}

/** The model a choice means. */
export function modelOf({ providerId, model }: ModelChoice): string {
  return model ?? getProviderSpec(providerId).defaultModel;
}

/** How a connection is named to the person: "Anthropic (Claude) · claude-opus-5-5". */
export function describeConnection(choice: ModelChoice): string {
  return `${providerDisplayName(choice.providerId)} · ${modelOf(choice)}`;
}

/** How the key of a run is asked for. */
export interface KeyQuestion extends Pick<KeyRequest, "message" | "optional"> {
  /** The person may be asked; otherwise the key comes from the environment. */
  canAsk: boolean;
}

/**
 * The connection of a run: the choice with the key of the provider, asked at
 * the terminal (or read from the environment where nobody can be asked),
 * sealed in memory and never written anywhere.
 */
export async function connect(context: CliContext, choice: ModelChoice, { canAsk, ...question }: KeyQuestion): Promise<AiConnection> {
  const sealed = await requestSessionKey(
    { providerId: choice.providerId, ...question },
    { env: context.env, prompter: context.prompter, terminal: canAsk, secrets: context.secrets },
  );
  return { providerId: choice.providerId, model: modelOf(choice), baseUrl: choice.baseUrl, key: sealed };
}

/** The client that sends the requests of a run, with the settings of `config.ai`. */
export function createClient(context: CliContext, config: GitPageDocsConfig, connection: AiConnection): AiClient {
  return new AiClient({
    connection,
    provider: context.providers.create(connection.providerId),
    settings: config.config.ai,
    logger: runLogger(context, config),
    secrets: context.secrets,
  });
}
