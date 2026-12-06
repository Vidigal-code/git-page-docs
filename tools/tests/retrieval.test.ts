import { describe, expect, it } from "vitest";
import { Bm25Index, chunkDocument, retrieveContext, tokenize } from "../src/retrieval";

const lines = (count: number, make: (index: number) => string): string =>
  Array.from({ length: count }, (_, index) => make(index + 1)).join("\n");

describe("tokenize", () => {
  it("lower-cases words and splits identifiers into their parts", () => {
    expect(tokenize("resolveApiKey from_env HTTPServer v2")).toEqual(["resolve", "api", "key", "from", "env", "http", "server", "v2"]);
  });

  it("keeps accented words and drops punctuation and single characters", () => {
    expect(tokenize("Configuração: a função `é` ótima!")).toEqual(["configuração", "função", "ótima"]);
  });
});

describe("chunkDocument", () => {
  it("returns no chunk for a document without text", () => {
    expect(chunkDocument({ path: "empty.md", content: " \n\n" })).toEqual([]);
  });

  it("keeps a short document as one chunk with its line range", () => {
    expect(chunkDocument({ path: "a.ts", content: "one\ntwo\nthree" })).toEqual([
      { path: "a.ts", startLine: 1, endLine: 3, text: "one\ntwo\nthree" },
    ]);
  });

  it("does not count trailing blank lines", () => {
    expect(chunkDocument({ path: "a.ts", content: "one\ntwo\n\n" })[0]).toMatchObject({ endLine: 2, text: "one\ntwo" });
  });

  it("splits a long document into overlapping chunks that cover every line", () => {
    const content = lines(40, (n) => `line number ${n}`);
    const chunks = chunkDocument({ path: "long.md", content }, { maxChars: 200, overlapLines: 2 });

    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks[0].startLine).toBe(1);
    expect(chunks.at(-1)?.endLine).toBe(40);
    for (const chunk of chunks) expect(chunk.text.length).toBeLessThanOrEqual(200);
    for (let index = 1; index < chunks.length; index += 1) {
      expect(chunks[index].startLine).toBe(chunks[index - 1].endLine - 1);
    }
  });

  it("cuts a single line that exceeds the chunk size", () => {
    const chunks = chunkDocument({ path: "min.js", content: "x".repeat(450) }, { maxChars: 200, overlapLines: 2 });
    expect(chunks.map((chunk) => chunk.text.length)).toEqual([200, 200, 50]);
    expect(chunks.every((chunk) => chunk.startLine === 1 && chunk.endLine === 1)).toBe(true);
  });

  it("rejects a chunk size that cannot hold any text", () => {
    expect(() => chunkDocument({ path: "a", content: "x" }, { maxChars: 0 })).toThrow(/maxChars/);
  });
});

describe("Bm25Index", () => {
  const chunks = [
    { path: "src/auth/session.ts", startLine: 1, endLine: 9, text: "export function createSession(user) { return signToken(user); }" },
    { path: "src/billing/invoice.ts", startLine: 1, endLine: 9, text: "export function createInvoice(order) { return total(order); }" },
    { path: "docs/usage.md", startLine: 1, endLine: 4, text: "Run the command and read the output. The command prints the output." },
  ];
  const index = new Bm25Index(chunks);

  it("ranks the chunk that matches the question first", () => {
    expect(index.search("how is the invoice total computed", 3)[0].chunk.path).toBe("src/billing/invoice.ts");
    expect(index.search("session token", 3)[0].chunk.path).toBe("src/auth/session.ts");
  });

  it("matches words of the file path", () => {
    expect(index.search("billing", 1)[0].chunk.path).toBe("src/billing/invoice.ts");
  });

  it("returns only chunks that share a term with the query, best first, up to the limit", () => {
    const hits = index.search("create", 5);
    expect(hits.map((hit) => hit.chunk.path).sort()).toEqual(["src/auth/session.ts", "src/billing/invoice.ts"]);
    expect(hits[0].score).toBeGreaterThanOrEqual(hits[1].score);
    expect(index.search("create", 1)).toHaveLength(1);
  });

  it("finds nothing for an empty query, an unknown term or an empty index", () => {
    expect(index.search("", 5)).toEqual([]);
    expect(index.search("kubernetes", 5)).toEqual([]);
    expect(new Bm25Index([]).search("anything", 5)).toEqual([]);
  });
});

describe("retrieveContext", () => {
  const documents = [
    { path: "src/cache.ts", content: lines(30, (n) => `const cacheEntry${n} = store.get("key${n}");`) },
    { path: "src/payment.ts", content: "export function refundPayment(id) {\n  return gateway.refund(id);\n}" },
    { path: "README.md", content: "# Shop\n\nA small shop service." },
  ];

  it("selects the passages that answer the question and names their sources", () => {
    const result = retrieveContext(documents, "how does a refund work", { maxChars: 400 });

    expect(result.sources[0]).toMatchObject({ path: "src/payment.ts", startLine: 1, endLine: 3 });
    expect(result.context).toContain("--- src/payment.ts (lines 1-3) ---");
    expect(result.context).toContain("gateway.refund(id)");
    expect(result.context.length).toBeLessThanOrEqual(400);
  });

  it("never exceeds the character budget", () => {
    const result = retrieveContext(documents, "cache entry store key", { maxChars: 600, chunkChars: 250 });
    expect(result.context.length).toBeLessThanOrEqual(600);
    expect(result.sources.length).toBeGreaterThan(0);
    expect(result.sources.every((source) => source.path === "src/cache.ts")).toBe(true);
  });

  it("lists the selected passages in file and line order", () => {
    const result = retrieveContext(documents, "cache entry store key refund", { maxChars: 5000, chunkChars: 250 });
    const ordered = [...result.sources].sort((a, b) => a.path.localeCompare(b.path) || a.startLine - b.startLine);
    expect(result.sources.map((s) => `${s.path}:${s.startLine}`)).toEqual(ordered.map((s) => `${s.path}:${s.startLine}`));
  });

  it("falls back to the beginning of the documents when nothing matches the question", () => {
    const result = retrieveContext(documents, "kubernetes", { maxChars: 300, chunkChars: 250 });
    expect(result.sources[0]).toMatchObject({ path: "src/cache.ts", startLine: 1 });
    expect(result.context.length).toBeLessThanOrEqual(300);
  });

  it("returns an empty context when there is nothing to read", () => {
    expect(retrieveContext([], "anything")).toEqual({ context: "", sources: [] });
  });
});
