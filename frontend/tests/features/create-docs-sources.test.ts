import { describe, expect, it } from "vitest";
import { StudioError, type Project } from "@/page-slices/create-docs/model/project";
import { withSourceEdit } from "@/page-slices/create-docs/model/sources";
import { official } from "./create-docs-fixtures";

const FLOW = "flowchart LR\n  a --> b\n";
const NEXT = 'flowchart LR\n  a["First"] --> c\n';
const withFile = (path: string, body: string | Uint8Array): Project => ({ ...official(), [path]: body });
const problemOf = (act: () => unknown): string | undefined => {
  try {
    act();
  } catch (reason) {
    return reason instanceof StudioError ? reason.problem : String(reason);
  }
  return undefined;
};

describe("a text edited where its container is drawn, written back to the documentation", () => {
  it("takes the place of everything a file of its own holds", () => {
    const files = withFile("docs/en/flow.mmd", FLOW);

    const next = withSourceEdit(files, { path: "docs/en/flow.mmd", kind: "file" }, NEXT);

    expect(next["docs/en/flow.mmd"]).toBe(NEXT);
    expect(Object.keys(next).sort()).toEqual(Object.keys(files).sort());
  });

  it("is the `source` of a configuration written as JSON, which keeps everything else it says", () => {
    const files = withFile("docs/en/flow.json", JSON.stringify({ title: "Flow", source: FLOW, details: { a: "First" } }));

    const next = withSourceEdit(files, { path: "docs/en/flow.json", kind: "inline" }, NEXT);

    expect(JSON.parse(String(next["docs/en/flow.json"]))).toEqual({ title: "Flow", source: NEXT, details: { a: "First" } });
  });

  it.each([
    ["a script that exports the configuration", `// Read as data.\nexport default ${JSON.stringify({ title: "Flow", source: FLOW }, null, 2)};\n`],
    ["a script that exports a constant", `const config = ${JSON.stringify({ title: "Flow", source: FLOW }, null, 2)};\n\nexport default config;\n`],
  ])("is the `source` of %s, of which nothing else changes", (_, script) => {
    const next = withSourceEdit(withFile("docs/en/flow.config.ts", script), { path: "docs/en/flow.config.ts", kind: "inline" }, NEXT);

    expect(next["docs/en/flow.config.ts"]).toBe(script.replace(JSON.stringify(FLOW), JSON.stringify(NEXT)));
  });

  it.each([
    ["writes the text in another way", "export default { title: 'Flow', source: 'flowchart LR\\n  a --> b\\n' };\n"],
    ["says the same text twice", `export default ${JSON.stringify({ description: FLOW, source: FLOW })};\n`],
    ["has no text of its own", `export default ${JSON.stringify({ diagram: "flow.mmd" })};\n`],
    ["cannot be read", "export default {"],
  ])("is refused by a script that %s", (_, script) => {
    const files = withFile("docs/en/flow.config.js", script);

    expect(problemOf(() => withSourceEdit(files, { path: "docs/en/flow.config.js", kind: "inline" }, NEXT))).toBe("inlineSource");
  });

  it.each([
    ["a configuration in a format that is not rewritten", "docs/en/flow.xml", "<code><source>1</source></code>"],
    ["a JSON file that is not an object", "docs/en/flow.json", "[]"],
    ["a JSON file that cannot be read", "docs/en/flow.json", "{"],
  ])("is refused by %s", (_, path, body) => {
    expect(problemOf(() => withSourceEdit(withFile(path, body), { path, kind: "inline" }, NEXT))).toBe("inlineSource");
  });

  it.each([
    ["a file the documentation has not", official()],
    ["a file that is not a text", withFile("docs/en/flow.mmd", new Uint8Array([1]))],
  ])("is refused for %s", (_, files) => {
    expect(problemOf(() => withSourceEdit(files, { path: "docs/en/flow.mmd", kind: "file" }, NEXT))).toBe("unknownPart");
  });
});
