/** What an address answers: its text, a status without a body, or both with headers. */
type Reply = string | number | { status?: number; body?: string; headers?: Record<string, string> };

const NOT_FOUND = 404;
const OK = 200;

/** What `fetch` throws when the network fails: a general message, with the reason as its cause. */
export function networkFailure(reason: string, code: string): TypeError {
  return new TypeError("fetch failed", { cause: Object.assign(new Error(reason), { code }) });
}

/**
 * Stands for the network: answers each address from a table and records what
 * was requested. An address that is not in the table answers 404.
 */
export class FakeWeb {
  /** The addresses requested, in order. */
  readonly requested: string[] = [];
  private readonly headers = new Map<string, Headers>();

  constructor(private readonly replies: Record<string, Reply | Reply[]>) {}

  /** The headers the last request to an address was sent with. */
  headersOf(address: string): Headers {
    const sent = this.headers.get(address);
    if (!sent) throw new Error(`${address} was not requested.`);
    return sent;
  }

  readonly fetch: typeof fetch = async (input, init) => {
    const address = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    this.requested.push(address);
    this.headers.set(address, new Headers(init?.headers));
    const known = this.replies[address];
    const reply = Array.isArray(known) ? (known.length > 1 ? (known.shift() as Reply) : known[0]) : known;
    if (reply === undefined) return new Response(null, { status: NOT_FOUND });
    if (typeof reply === "number") return new Response(null, { status: reply });
    if (typeof reply === "string") return new Response(reply, { status: OK });
    return new Response(reply.body ?? null, { status: reply.status ?? OK, headers: reply.headers });
  };
}
