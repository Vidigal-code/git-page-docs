import type { SourceDocument } from "./chunking";
import { retrieveContext, type ContextSource, type RetrievalOptions } from "./retriever";

/** Instructs the model to answer from the retrieved passages only. */
export const GROUNDED_ANSWER_SYSTEM = [
  "Answer the question directly, using only the project excerpts provided with it.",
  "After the answer, name the file paths you relied on.",
  "If the excerpts do not contain the answer, say so instead of guessing.",
].join(" ");

export interface GroundedPrompt {
  /** The question followed by the passages retrieved for it. */
  readonly prompt: string;
  readonly sources: readonly ContextSource[];
}

/** `path:start-end` of a source, as shown to the user. */
export function formatSource(source: ContextSource): string {
  return `${source.path}:${source.startLine}-${source.endLine}`;
}

/**
 * Pairs a question with the passages of `documents` most relevant to it, so
 * the model answers from the project instead of from memory.
 */
export function buildGroundedPrompt(
  question: string,
  documents: readonly SourceDocument[],
  options: RetrievalOptions = {},
): GroundedPrompt {
  const { context, sources } = retrieveContext(documents, question, options);
  const excerpts = context || "(no readable project files were found)";
  return { prompt: `Question:\n${question}\n\nProject excerpts:\n${excerpts}`, sources };
}
