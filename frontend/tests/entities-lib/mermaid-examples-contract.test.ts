import { describe, expect, it } from "vitest";
import { loadMermaidDocument } from "@/entities/docs/lib/mermaid/load-mermaid-document";
// @ts-expect-error .mjs data module has no declaration file.
import { MERMAID_CONFIG_FILENAMES, MERMAID_DIAGRAM_FILENAME, MERMAID_EXAMPLES } from "../../../cli/content/mermaid-examples.mjs";

const EXAMPLES = MERMAID_EXAMPLES as Record<string, Record<string, string>>;
const CONFIG_FILES = Object.values(MERMAID_CONFIG_FILENAMES as Record<string, string>);
const LANGUAGES = ["en", "pt", "es"];

/** Node ids declared in a flowchart source: `id[`, `id(`, `id{` or a bare id in a connection. */
function declaredNodes(source: string): Set<string> {
  return new Set(Array.from(source.matchAll(/(?:^|\s|>)([A-Za-z][\w]*)(?=[[({]|\s*-->|\s*--\s|\s*$)/gm), (match) => match[1]));
}

function declaredEdges(source: string): Set<string> {
  const edges = new Set<string>();
  for (const line of source.split("\n")) {
    const match = /^\s*([A-Za-z]\w*)(?:[[({].*?[\])}])?\s*--(?:\s.+?\s--)?>\s*([A-Za-z]\w*)/.exec(line);
    if (match) edges.add(`${match[1]}->${match[2]}`);
  }
  return edges;
}

describe("generated diagram examples", () => {
  it("ships the same files in every language", () => {
    expect(Object.keys(EXAMPLES).sort()).toEqual([...LANGUAGES].sort());
    const files = Object.keys(EXAMPLES.en).sort();
    expect(files).toEqual(expect.arrayContaining([MERMAID_DIAGRAM_FILENAME, ...CONFIG_FILES]));
    for (const language of LANGUAGES) expect(Object.keys(EXAMPLES[language]).sort()).toEqual(files);
  });

  it.each(LANGUAGES)("loads the plain diagram in %s", async (language) => {
    const document = await loadMermaidDocument(MERMAID_DIAGRAM_FILENAME, async (path) => EXAMPLES[language][path] ?? null);
    expect(document.issues).toEqual([]);
    expect(document.source).toMatch(/^flowchart /);
    expect(document.scenarios).toEqual([]);
  });

  it.each(LANGUAGES.flatMap((language) => CONFIG_FILES.map((file) => [language, file])))(
    "%s/%s is valid and names only nodes and connections of its diagram",
    async (language, file) => {
      const document = await loadMermaidDocument(file, async (path) => EXAMPLES[language][path] ?? null);

      expect(document.issues).toEqual([]);
      expect(document.title).toEqual(expect.any(String));
      expect(document.scenarios).toHaveLength(3);
      expect(document.scenarios.map((scenario) => scenario.outcome)).toEqual(["success", "failure", "failure"]);

      const nodes = declaredNodes(document.source);
      const edges = declaredEdges(document.source);
      for (const scenario of document.scenarios) {
        for (const step of scenario.steps) {
          expect(step.title).toEqual(expect.any(String));
          for (const node of step.nodes) expect(nodes, `${scenario.id}: node ${node}`).toContain(node);
          for (const edge of step.edges) expect(edges, `${scenario.id}: edge ${edge}`).toContain(edge);
        }
      }
    },
  );
});
