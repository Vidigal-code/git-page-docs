import { setTimeout as delay } from "node:timers/promises";
import { ProviderError, type SessionSecret } from "@gitpagedocs/tools";
import { toErrorMessage } from "@gitpagedocs/tools/errors";
import type { AIProvider, AiMessage, AiProviderId, Logger, ProviderConfig } from "@gitpagedocs/tools/ports";
import type { AiRequestSettings } from "../config/model";
import { providerDisplayName, providerNeedsKey } from "../config/providers";
import { describeConnectionFailure, isConnectionFailure } from "../connection";
import type { SecretRegistry } from "../logging/file-logger";

/** Which model answers, and with which key. */
export interface AiConnection {
  providerId: AiProviderId;
  model: string;
  baseUrl?: string;
  /** Sealed; it is opened while a request is sent, and to keep it out of the log. */
  key?: SessionSecret;
}

type Sleep = (milliseconds: number, signal?: AbortSignal) => Promise<void>;

export interface AiClientOptions {
  connection: AiConnection;
  provider: AIProvider;
  settings: AiRequestSettings;
  logger: Logger;
  secrets: SecretRegistry;
  /** Waits between two attempts, until the request is stopped; replaced in tests. */
  sleep?: Sleep;
}

export interface CompletionRequest {
  messages: AiMessage[];
  system?: string;
  /** Called with each piece of the answer as it arrives. */
  onText?: (text: string) => void;
  /** Stops the request when the person gives up on the answer. A stopped request is not sent again. */
  signal?: AbortSignal;
}

const FIRST_RETRY_DELAY_MS = 1_000;
const LONGEST_RETRY_DELAY_MS = 30_000;
/** A provider that asks for a longer wait than this is not waited for: the request fails and says why. */
const LONGEST_ASKED_DELAY_MS = 120_000;
const BAD_REQUEST = 400;
const PASSING_STATUSES: ReadonlySet<number> = new Set([408, 409, 425, 429]);
const FIRST_SERVER_ERROR = 500;

/** Stops a request the provider left silent; any sign of life starts the wait again. */
class SilenceWatch {
  private readonly controller = new AbortController();
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly milliseconds: number) {
    this.alive();
  }

  get signal(): AbortSignal {
    return this.controller.signal;
  }

  alive(): void {
    this.stop();
    const silence = new ProviderError(`The provider sent nothing for ${this.milliseconds} ms.`, { details: { retryable: true } });
    this.timer = setTimeout(() => this.controller.abort(silence), this.milliseconds);
  }

  stop(): void {
    if (this.timer) clearTimeout(this.timer);
  }
}

function statusOf(error: ProviderError): number | undefined {
  const status = error.details?.status;
  return typeof status === "number" ? status : undefined;
}

/** The wait the provider asked for before the request is sent again; none when it asked for none. */
function askedDelay(error: unknown): number {
  const asked = error instanceof ProviderError ? error.details?.retryAfterMs : undefined;
  return typeof asked === "number" ? asked : 0;
}

/** A failure that passes soon: the same request may succeed when it is sent again. What the provider says about it comes first. */
function passes(error: unknown): boolean {
  if (!(error instanceof ProviderError)) return isConnectionFailure(error);
  if (askedDelay(error) > LONGEST_ASKED_DELAY_MS) return false;
  const { retryable } = error.details ?? {};
  if (typeof retryable === "boolean") return retryable;
  const status = statusOf(error);
  return status !== undefined && (PASSING_STATUSES.has(status) || status >= FIRST_SERVER_ERROR);
}

/** The wait before a request is sent again: longer after each failure, and never shorter than the provider asked for. */
function retryDelay(failures: number, error: unknown): number {
  return Math.max(askedDelay(error), Math.min(FIRST_RETRY_DELAY_MS * 2 ** (failures - 1), LONGEST_RETRY_DELAY_MS));
}

function refusesTemperature(error: unknown): boolean {
  return error instanceof ProviderError && statusOf(error) === BAD_REQUEST && /temperature/i.test(error.message);
}

const wait: Sleep = (milliseconds, signal) => delay(milliseconds, undefined, { signal });

/**
 * Sends requests to one model with the settings of `config.ai`: the
 * temperature, the silence a request may keep and the times a request that
 * failed for a passing reason is sent again.
 */
export class AiClient {
  private readonly sleep: Sleep;
  /** Cleared for the rest of the run when the model refuses a temperature. */
  private temperature: number | undefined;

  constructor(private readonly options: AiClientOptions) {
    this.sleep = options.sleep ?? wait;
    this.temperature = options.settings.temperature;
  }

  get model(): string {
    return this.options.connection.model;
  }

  /** The whole answer to a request. */
  async complete(request: CompletionRequest): Promise<string> {
    const { settings, logger } = this.options;
    let failures = 0;
    for (;;) {
      const startedAt = Date.now();
      let delivered = false;
      try {
        const answer = await this.attempt(request, () => {
          delivered = true;
        });
        logger.debug("AI request answered", { model: this.model, milliseconds: Date.now() - startedAt, characters: answer.length });
        return answer;
      } catch (error) {
        if (request.signal?.aborted) throw this.safe(error);
        if (this.temperature !== undefined && refusesTemperature(error)) {
          this.temperature = undefined;
          continue;
        }
        // An answer the person already saw part of is not written a second time.
        const repeatable = !(delivered && request.onText);
        if (!repeatable || !passes(error) || failures >= settings.maxRetries) throw this.safe(error);
        failures += 1;
        logger.warn("AI request failed and is sent again", { model: this.model, attempt: failures, reason: this.safe(error).message });
        await this.sleep(retryDelay(failures, error), request.signal);
      }
    }
  }

  private async attempt(request: CompletionRequest, onFirstText: () => void): Promise<string> {
    const { provider, settings } = this.options;
    const watch = new SilenceWatch(settings.timeout);
    const signal = request.signal ? AbortSignal.any([watch.signal, request.signal]) : watch.signal;
    let answer = "";
    try {
      const stream = provider.stream(
        { messages: request.messages, system: request.system, temperature: this.temperature, signal },
        this.providerConfig(),
      );
      for await (const piece of stream) {
        watch.alive();
        if (piece === "") continue;
        if (answer === "") onFirstText();
        answer += piece;
        request.onText?.(piece);
      }
      return answer;
    } catch (error) {
      // A request stopped by the watch fails with whatever the transport throws; the reason is the silence.
      throw watch.signal.aborted ? watch.signal.reason : error;
    } finally {
      watch.stop();
    }
  }

  private providerConfig(): ProviderConfig {
    const { providerId, model, baseUrl, key } = this.options.connection;
    return { providerId, model, baseUrl, apiKey: key?.reveal() };
  }

  /** The error as it may be shown: a connection that failed in one line, and never the key, whatever the provider echoed. */
  private safe(error: unknown): Error {
    const original = this.told(error);
    const message = this.options.secrets.redact(original.message);
    if (message === original.message) return original;
    return new ProviderError(message, { details: error instanceof ProviderError ? error.details : undefined });
  }

  private told(error: unknown): Error {
    if (!isConnectionFailure(error)) return error instanceof Error ? error : new Error(toErrorMessage(error));
    const { providerId } = this.options.connection;
    // A provider that takes no key is a program of this machine.
    const check = providerNeedsKey(providerId) ? undefined : "that it is running";
    return new ProviderError(describeConnectionFailure(error, { target: providerDisplayName(providerId), check }), { cause: error });
  }
}
