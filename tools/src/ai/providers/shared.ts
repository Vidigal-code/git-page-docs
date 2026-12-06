import type { AiAttachment, AiMessage, GenerateRequest, ProviderConfig } from "../../ports/ai";
import type { ProviderSpec } from "../catalog";
import { ProviderError } from "../../errors/app-error";

/** Build request auth headers from the provider's declared auth style. */
export function buildAuthHeaders(spec: ProviderSpec, config: ProviderConfig): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...config.extraHeaders };
  switch (spec.auth) {
    case "bearer":
      requireKey(spec, config);
      headers.Authorization = `Bearer ${config.apiKey}`;
      break;
    case "x-api-key":
      requireKey(spec, config);
      headers["x-api-key"] = config.apiKey as string;
      headers["anthropic-version"] = "2023-06-01";
      // Required for direct browser calls (the docs run as a static site);
      // ignored server-side. Without it Anthropic rejects the CORS preflight.
      headers["anthropic-dangerous-direct-browser-access"] = "true";
      break;
    case "api-key-header":
      requireKey(spec, config);
      headers["api-key"] = config.apiKey as string;
      break;
    case "x-goog-api-key":
      requireKey(spec, config);
      headers["x-goog-api-key"] = config.apiKey as string;
      break;
    case "none":
      break;
  }
  return headers;
}

export function requireKey(spec: ProviderSpec, config: ProviderConfig): void {
  if (!config.apiKey) {
    throw new ProviderError(`${spec.label} requires an API key.`, { details: { provider: spec.id } });
  }
}

export function resolveBaseUrl(spec: ProviderSpec, config: ProviderConfig): string {
  const base = trimTrailingSlashes(config.baseUrl ?? spec.baseUrl);
  if (spec.requiresBaseUrl && !config.baseUrl && !spec.baseUrl) {
    throw new ProviderError(`${spec.label} requires a baseUrl.`, { details: { provider: spec.id } });
  }
  return base;
}

/** Drop trailing `/` so request paths can be appended with a single separator. */
function trimTrailingSlashes(value: string): string {
  let end = value.length;
  while (end > 0 && value[end - 1] === "/") end -= 1;
  return value.slice(0, end);
}

/** OpenAI chat-completions message shape (text + optional image parts). */
export function toOpenAiMessages(request: GenerateRequest): unknown[] {
  const out: unknown[] = [];
  if (request.system) out.push({ role: "system", content: request.system });
  for (const msg of request.messages) {
    out.push(mapOpenAiMessage(msg));
  }
  return out;
}

function mapOpenAiMessage(msg: AiMessage): unknown {
  const parts = toMultimodalParts(msg, (img) => ({
    type: "image_url",
    image_url: { url: `data:${img.mimeType};base64,${img.data}` },
  }));
  return { role: msg.role, content: parts ?? msg.content };
}

/**
 * Splits a message into multimodal parts: its text (when present) followed by
 * one part per image attachment, built by `toImagePart`. A message without
 * images yields null so callers keep the plain `content` string the APIs
 * expect for text-only turns.
 */
export function toMultimodalParts(
  msg: AiMessage,
  toImagePart: (image: AiAttachment) => unknown,
): unknown[] | null {
  const images = (msg.attachments ?? []).filter((a) => a.kind === "image");
  if (images.length === 0) return null;
  const parts: unknown[] = [];
  if (msg.content) parts.push({ type: "text", text: msg.content });
  for (const image of images) parts.push(toImagePart(image));
  return parts;
}

/** Drain an async iterable of text deltas into a single string. */
export async function collect(stream: AsyncIterable<string>): Promise<string> {
  let text = "";
  for await (const delta of stream) text += delta;
  return text;
}
