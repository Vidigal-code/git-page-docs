import type {
  AIProvider,
  AiMessage,
  AiProviderId,
  GenerateRequest,
  GenerateResponse,
  ProviderCapabilities,
  ProviderConfig,
  StreamResponse,
} from "../../ports/ai";
import { ProviderError } from "../../errors/app-error";
import type { ProviderSpec } from "../catalog";
import { type FetchLike, ensureOk, readSseData, resolveFetch } from "../http/streaming";
import { buildAuthHeaders, collect, resolveBaseUrl, toMultimodalParts } from "./shared";

/** Room for the answer and for the reasoning a model spends before it. */
const DEFAULT_MAX_TOKENS = 32_000;

/**
 * The models that take a sampling temperature. The later ones choose their own
 * and refuse a request that sets one, so it is left out for them.
 */
const TAKES_TEMPERATURE = /^claude-(?:3|(?:opus|sonnet|haiku)-4-(?:[0-6](?:-|$)|\d{8}$))/;

/** Errors of the service that pass: the same request can be sent again. */
const PASSING_ERRORS: ReadonlySet<string> = new Set(["overloaded_error", "api_error", "rate_limit_error"]);

interface StreamEvent {
  type?: string;
  delta?: { text?: string; stop_reason?: string };
  error?: { type?: string; message?: string };
}

/** The event a frame of the stream holds; nothing for a frame that is not whole JSON. */
function readEvent(data: string): StreamEvent | undefined {
  try {
    return JSON.parse(data) as StreamEvent;
  } catch {
    return undefined;
  }
}

/** Anthropic Messages API adapter (content_block_delta streaming). */
export class AnthropicProvider implements AIProvider {
  readonly id: AiProviderId;
  readonly capabilities: ProviderCapabilities;

  constructor(
    private readonly spec: ProviderSpec,
    private readonly fetchImpl?: FetchLike,
  ) {
    this.id = spec.id;
    this.capabilities = spec.capabilities;
  }

  private mapMessage(msg: AiMessage): unknown {
    const parts = toMultimodalParts(msg, (img) => ({
      type: "image",
      source: { type: "base64", media_type: img.mimeType, data: img.data },
    }));
    return { role: msg.role, content: parts ?? msg.content };
  }

  /**
   * The text of the answer as it arrives. An empty piece means the model is
   * still working (it reasons before it answers, and the service only says
   * that it is there), so a caller that waits knows the request is alive.
   */
  async *stream(request: GenerateRequest, config: ProviderConfig): AsyncGenerator<string> {
    const fetchImpl = resolveFetch(this.fetchImpl);
    const base = resolveBaseUrl(this.spec, config);
    const model = config.model || this.spec.defaultModel;
    const chatMessages = request.messages.filter((m) => m.role !== "system").map((m) => this.mapMessage(m));
    const joinedSystem = request.messages
      .filter((m) => m.role === "system")
      .map((m) => m.content)
      .join("\n");
    const system = request.system ?? (joinedSystem || undefined);

    const response = await fetchImpl(`${base}/messages`, {
      method: "POST",
      headers: buildAuthHeaders(this.spec, config),
      body: JSON.stringify({
        model,
        max_tokens: request.maxTokens ?? DEFAULT_MAX_TOKENS,
        temperature: TAKES_TEMPERATURE.test(model) ? request.temperature : undefined,
        system,
        messages: chatMessages,
        stream: true,
      }),
      signal: request.signal,
    });
    const ok = await ensureOk(response, this.spec.label);
    for await (const data of readSseData(ok.body as ReadableStream<Uint8Array>)) {
      if (!data || data === "[DONE]") continue;
      const event = readEvent(data);
      if (!event) continue;
      if (event.type === "error") throw this.streamError(event);
      if (event.type === "message_delta" && event.delta?.stop_reason === "refusal") {
        throw new ProviderError(`${this.spec.label} declined to answer this request.`, { details: { stopReason: "refusal" } });
      }
      yield event.type === "content_block_delta" ? (event.delta?.text ?? "") : "";
    }
  }

  private streamError(event: StreamEvent): ProviderError {
    const type = event.error?.type ?? "error";
    const reason = event.error?.message ?? type;
    return new ProviderError(`${this.spec.label} stopped the answer: ${reason}`, {
      details: { type, retryable: PASSING_ERRORS.has(type) },
    });
  }

  async generate(request: GenerateRequest, config: ProviderConfig): Promise<GenerateResponse> {
    const text = await collect(this.stream(request, config) as StreamResponse);
    return { text, model: config.model || this.spec.defaultModel };
  }
}
