import { describe, expect, it } from "vitest";
import { MAX_CODE_SOURCE_CHARACTERS, loadCodeDocument } from "@/entities/docs/lib/code/load-code-document";
import { MAX_MERMAID_SOURCE_CHARACTERS, loadMermaidDocument } from "@/entities/docs/lib/mermaid/load-mermaid-document";

const reader = (files: Record<string, string>) => async (path: string) => files[path] ?? null;

describe("where the text of a program is kept", () => {
  it("is the file of the route, for a route that names the program itself", async () => {
    const document = await loadCodeDocument("docs/en/sum.py", reader({ "docs/en/sum.py": "print(1)\n" }));

    expect(document.origin).toEqual({ path: "docs/en/sum.py", kind: "file" });
  });

  it("is the file a configuration names", async () => {
    const files = { "docs/en/sum.json": JSON.stringify({ file: "sum.py" }), "docs/en/sum.py": "print(1)\n" };

    expect((await loadCodeDocument("docs/en/sum.json", reader(files))).origin).toEqual({ path: "docs/en/sum.py", kind: "file" });
  });

  it("is the configuration, for a program written inside it", async () => {
    const files = { "docs/en/sum.json": JSON.stringify({ language: "python", source: "print(1)\n" }) };

    expect((await loadCodeDocument("docs/en/sum.json", reader(files))).origin).toEqual({ path: "docs/en/sum.json", kind: "inline" });
  });

  it("is not said of a program that is not shown", async () => {
    const tooLarge = await loadCodeDocument("docs/en/sum.py", reader({ "docs/en/sum.py": "x".repeat(MAX_CODE_SOURCE_CHARACTERS + 1) }));
    const missing = await loadCodeDocument("docs/en/sum.py", reader({}));

    expect(tooLarge).not.toHaveProperty("origin");
    expect(missing).not.toHaveProperty("origin");
  });
});

describe("where the text of a diagram is kept", () => {
  it("is the file of the route, for a route that names the diagram itself", async () => {
    const document = await loadMermaidDocument("docs/en/flow.mmd", reader({ "docs/en/flow.mmd": "flowchart LR\n  a --> b\n" }));

    expect(document.origin).toEqual({ path: "docs/en/flow.mmd", kind: "file" });
  });

  it("is the file a configuration names", async () => {
    const files = { "docs/en/flow.json": JSON.stringify({ diagram: "flow.mmd" }), "docs/en/flow.mmd": "flowchart LR\n  a --> b\n" };

    expect((await loadMermaidDocument("docs/en/flow.json", reader(files))).origin).toEqual({ path: "docs/en/flow.mmd", kind: "file" });
  });

  it("is the configuration, for a diagram written inside it", async () => {
    const files = { "docs/en/flow.js": 'export default { "source": "flowchart LR\\n  a --> b\\n" };\n' };

    expect((await loadMermaidDocument("docs/en/flow.js", reader(files))).origin).toEqual({ path: "docs/en/flow.js", kind: "inline" });
  });

  it("is not said of a diagram that is not shown", async () => {
    const tooLarge = await loadMermaidDocument("docs/en/flow.mmd", reader({ "docs/en/flow.mmd": "x".repeat(MAX_MERMAID_SOURCE_CHARACTERS + 1) }));
    const unnamed = await loadMermaidDocument("docs/en/flow.json", reader({ "docs/en/flow.json": "{}" }));

    expect(tooLarge).not.toHaveProperty("origin");
    expect(unnamed).not.toHaveProperty("origin");
  });
});
