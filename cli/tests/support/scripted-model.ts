import type { CompletionRequest } from "../../src/ai/client";

/** What the model answers to a request: the text, or the failure of the request. */
type Answer = string | Error;
type Reply = Answer | ((request: CompletionRequest) => Answer);

/**
 * Stands for a model: answers each request from the first rule whose words
 * appear in the system prompt, and records what it was asked. Several replies
 * to one rule are given in turn; the last one repeats.
 */
export class ScriptedModel {
  /** Every request, in the order it was sent. */
  readonly requests: CompletionRequest[] = [];
  private readonly rules: { words: string; replies: Reply[] }[];

  constructor(rules: Record<string, Reply | Reply[]>) {
    this.rules = Object.entries(rules).map(([words, replies]) => ({ words, replies: Array.isArray(replies) ? [...replies] : [replies] }));
  }

  /** The requests whose system prompt holds the given words. */
  sent(words: string): CompletionRequest[] {
    return this.requests.filter((request) => request.system?.includes(words));
  }

  /** The last message of a request: what the model was asked. */
  static asked(request: CompletionRequest): string {
    return request.messages.at(-1)?.content ?? "";
  }

  readonly complete = async (request: CompletionRequest): Promise<string> => {
    this.requests.push(request);
    const rule = this.rules.find(({ words }) => request.system?.includes(words));
    if (!rule) throw new Error(`No answer was scripted for: ${request.system?.slice(0, 80)}`);
    const reply = rule.replies.length > 1 ? (rule.replies.shift() as Reply) : rule.replies[0];
    const answer = typeof reply === "function" ? reply(request) : reply;
    if (answer instanceof Error) throw answer;
    return answer;
  };
}
