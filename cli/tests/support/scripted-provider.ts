import type { AIProvider, GenerateRequest, GenerateResponse, ProviderConfig } from "@gitpagedocs/tools/ports";

/** What the provider answers to a request: the text, or the failure of the request. */
type Answer = string | Error;
type Reply = Answer | ((request: GenerateRequest) => Answer);

/**
 * Stands for an AI provider: answers each request from the first rule whose
 * words appear in the system prompt, and records what it was sent and with
 * which settings. Several replies to one rule are given in turn; the last one
 * repeats. A rule with no words answers every request.
 */
export class ScriptedProvider implements AIProvider {
  readonly id = "anthropic";
  readonly capabilities = { streaming: true, vision: false, audio: false };
  /** Every request, in the order it was sent. */
  readonly requests: GenerateRequest[] = [];
  /** The settings each request was sent with: provider, model and key. */
  readonly configs: ProviderConfig[] = [];
  private readonly rules: { words: string; replies: Reply[] }[];

  constructor(rules: Record<string, Reply | Reply[]> = {}) {
    this.rules = Object.entries(rules).map(([words, replies]) => ({ words, replies: Array.isArray(replies) ? [...replies] : [replies] }));
  }

  /** The requests whose system prompt holds the given words. */
  sent(words: string): GenerateRequest[] {
    return this.requests.filter((request) => request.system?.includes(words));
  }

  async generate(request: GenerateRequest, config: ProviderConfig): Promise<GenerateResponse> {
    return { text: this.answer(request, config), model: config.model };
  }

  async *stream(request: GenerateRequest, config: ProviderConfig): AsyncIterable<string> {
    yield this.answer(request, config);
  }

  private answer(request: GenerateRequest, config: ProviderConfig): string {
    this.requests.push(request);
    this.configs.push(config);
    const rule = this.rules.find(({ words }) => (request.system ?? "").includes(words));
    if (!rule) throw new Error(`No answer was scripted for: ${request.system?.slice(0, 80)}`);
    const reply = rule.replies.length > 1 ? (rule.replies.shift() as Reply) : rule.replies[0];
    const answer = typeof reply === "function" ? reply(request) : reply;
    if (answer instanceof Error) throw answer;
    return answer;
  }
}
