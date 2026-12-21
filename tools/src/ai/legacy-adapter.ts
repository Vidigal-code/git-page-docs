import type { AiProviderId } from "../ports/ai";
import { PROVIDER_CATALOG } from "./catalog";

/** A legacy alias or any catalog id; anything else falls back to "openai". */
export function legacyProviderToCatalogId(legacy: string | undefined): AiProviderId {
  const key = (legacy ?? "").trim().toLowerCase();
  if (key === "claude") return "anthropic";
  return Object.hasOwn(PROVIDER_CATALOG, key) ? key as AiProviderId : "openai";
}

export interface ParsedLegacyProvider {
  readonly providerId: AiProviderId;
  readonly model: string;
}

/** Parse a legacy "provider:model" string (e.g. "claude:claude-3-5-sonnet"). */
export function parseLegacyProviderAndModel(setting: string | null | undefined): ParsedLegacyProvider {
  const value = setting?.trim() ?? "";
  const separator = value.indexOf(":");
  const providerId = legacyProviderToCatalogId(separator < 0 ? value : value.slice(0, separator));
  const requestedModel = separator < 0 ? "" : value.slice(separator + 1).trimStart();
  const model = requestedModel || PROVIDER_CATALOG[providerId].defaultModel;
  return { providerId, model };
}
