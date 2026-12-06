import type { Chunk } from "./chunking";
import { tokenize } from "./tokenizer";

export interface ScoredChunk {
  readonly chunk: Chunk;
  readonly score: number;
}

/** Term-frequency saturation and length normalization of Okapi BM25. */
const K1 = 1.5;
const B = 0.75;

interface IndexedChunk {
  readonly chunk: Chunk;
  readonly termCounts: ReadonlyMap<string, number>;
  readonly length: number;
}

function countTerms(terms: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const term of terms) counts.set(term, (counts.get(term) ?? 0) + 1);
  return counts;
}

/**
 * Ranks passages against a question with Okapi BM25 over their words and the
 * words of their file path. It needs no model, network or stored index: the
 * ranking is computed in memory from the text itself.
 */
export class Bm25Index {
  private readonly entries: IndexedChunk[];
  private readonly documentFrequency = new Map<string, number>();
  private readonly averageLength: number;

  constructor(chunks: readonly Chunk[]) {
    this.entries = chunks.map((chunk) => {
      const terms = tokenize(`${chunk.path}\n${chunk.text}`);
      return { chunk, termCounts: countTerms(terms), length: terms.length };
    });
    for (const entry of this.entries) {
      for (const term of entry.termCounts.keys()) {
        this.documentFrequency.set(term, (this.documentFrequency.get(term) ?? 0) + 1);
      }
    }
    const totalLength = this.entries.reduce((total, entry) => total + entry.length, 0);
    this.averageLength = this.entries.length > 0 ? totalLength / this.entries.length : 0;
  }

  /** The best `limit` passages sharing at least one term with `query`, best first. */
  search(query: string, limit: number): ScoredChunk[] {
    const terms = [...new Set(tokenize(query))].filter((term) => this.documentFrequency.has(term));
    if (terms.length === 0) return [];

    return this.entries
      .map((entry) => ({ chunk: entry.chunk, score: this.score(entry, terms) }))
      .filter((hit) => hit.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(limit, 0));
  }

  private score(entry: IndexedChunk, terms: readonly string[]): number {
    let score = 0;
    for (const term of terms) {
      const frequency = entry.termCounts.get(term) ?? 0;
      if (frequency === 0) continue;
      const lengthNorm = 1 - B + B * (entry.length / this.averageLength);
      score += this.inverseDocumentFrequency(term) * ((frequency * (K1 + 1)) / (frequency + K1 * lengthNorm));
    }
    return score;
  }

  private inverseDocumentFrequency(term: string): number {
    const containing = this.documentFrequency.get(term) ?? 0;
    return Math.log(1 + (this.entries.length - containing + 0.5) / (containing + 0.5));
  }
}
