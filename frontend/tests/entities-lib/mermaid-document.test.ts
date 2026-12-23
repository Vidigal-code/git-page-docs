import { describe, expect, it } from "vitest";
import { ConfigModuleError, parseConfigModule } from "@/entities/docs/lib/mermaid/parse-config-module";
import { DEFAULT_MERMAID_PLAYBACK, parseMermaidConfig } from "@/entities/docs/lib/mermaid/parse-mermaid-config";
import {
  loadMermaidDocument,
  MAX_MERMAID_SOURCE_CHARACTERS,
  mermaidFileKind,
  resolveDiagramPath,
} from "@/entities/docs/lib/mermaid/load-mermaid-document";
import { getMmdRoutes, isMmdRoute } from "@/entities/docs/lib/mermaid/validate-mmd-route";

const reader = (files: Record<string, string>) => async (path: string) => files[path] ?? null;

describe("parseConfigModule", () => {
  it("reads a JSON file", () => {
    expect(parseConfigModule('{ "diagram": "flow.mmd" }', "mermaid-config.json")).toEqual({ diagram: "flow.mmd" });
  });

  it("reads the literal of a default export without running the file", () => {
    const text = [
      "// Checkout flow",
      "globalThis.executed = true;",
      "export default {",
      "  diagram: './flow.mmd', /* inline */",
      '  "title": "Checkout",',
      "  playback: { speeds: [0.5, 1, 2,], loop: false, stepDurationMs: 1.2e3 },",
      "  source: `flowchart LR\\n  A --> B`,",
      "  empty: null,",
      "};",
    ].join("\n");

    expect(parseConfigModule(text, "mermaid-config.js")).toEqual({
      diagram: "./flow.mmd",
      title: "Checkout",
      playback: { speeds: [0.5, 1, 2], loop: false, stepDurationMs: 1200 },
      source: "flowchart LR\n  A --> B",
      empty: null,
    });
    expect((globalThis as { executed?: boolean }).executed).toBeUndefined();
  });

  it("reads a typed constant, a helper call and a trailing type assertion", () => {
    const typed = [
      "interface Config { diagram: string }",
      "const config: Config = { diagram: 'a.mmd' };",
      "export default config;",
    ].join("\n");
    expect(parseConfigModule(typed, "mermaid-config.ts")).toEqual({ diagram: "a.mmd" });
    expect(parseConfigModule("export default defineConfig({ diagram: 'b.mmd' });", "c.ts")).toEqual({ diagram: "b.mmd" });
    expect(parseConfigModule("export default { diagram: 'c.mmd' } satisfies Config;", "c.ts")).toEqual({ diagram: "c.mmd" });
  });

  it.each([
    ["const config = {};", 'no "export default"'],
    ["export default config;", "is not declared"],
    ["export default { title: `Hi ${name}` };", "template expressions"],
    ["export default { title: load(1, 2) };", "must wrap a single literal"],
    ["export default { title: 'open };", "not closed"],
    ["export default { title 'x' };", 'expected ":"'],
    ["export default { a: 1 b: 2 };", 'expected "," or "}"'],
    ["export default { a: fetch };", "is not a literal value"],
  ])("rejects %s", (text, reason) => {
    expect(() => parseConfigModule(text, "mermaid-config.js")).toThrow(ConfigModuleError);
    expect(() => parseConfigModule(text, "mermaid-config.js")).toThrow(reason);
  });

  it("rejects invalid JSON, oversized files and excessive nesting, and never sets a prototype", () => {
    expect(() => parseConfigModule("{ diagram }", "a.json")).toThrow(ConfigModuleError);
    expect(() => parseConfigModule(" ".repeat(200_001), "a.json")).toThrow("too large");
    expect(() => parseConfigModule(`export default ${"[".repeat(40)}`, "a.js")).toThrow("nested too deeply");
    const parsed = parseConfigModule("export default { __proto__: { polluted: true }, ok: 1 };", "a.js") as Record<string, unknown>;
    expect(parsed).toEqual({ ok: 1 });
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });
});

describe("parseMermaidConfig", () => {
  it("accepts a complete configuration", () => {
    const parsed = parseMermaidConfig({
      diagram: "checkout.mmd",
      title: "Checkout",
      description: "Order flow",
      playback: { stepDurationMs: 800, speeds: [2, 1], defaultSpeed: 2, autoPlay: true, loop: true },
      scenarios: [{
        id: "paid",
        title: "Paid order",
        description: "Everything works",
        outcome: "success",
        steps: [
          { title: "Cart", nodes: ["cart"], status: "active" },
          { edges: ["cart->pay"], nodes: ["pay"], status: "success", durationMs: 500, description: "Approved" },
          { selectors: [".actor"], status: "warning" },
        ],
      }],
    });

    expect(parsed.issues).toEqual([]);
    expect(parsed.diagram).toBe("checkout.mmd");
    expect(parsed.playback).toEqual({ stepDurationMs: 800, speeds: [1, 2], defaultSpeed: 2, autoPlay: true, loop: true });
    expect(parsed.scenarios).toEqual([{
      id: "paid",
      title: "Paid order",
      description: "Everything works",
      outcome: "success",
      steps: [
        { title: "Cart", nodes: ["cart"], edges: [], selectors: [], status: "active" },
        { nodes: ["pay"], edges: ["cart->pay"], selectors: [], status: "success", durationMs: 500, description: "Approved" },
        { nodes: [], edges: [], selectors: [".actor"], status: "warning" },
      ],
    }]);
  });

  it("uses defaults for a diagram without scenarios and prefers an inline source", () => {
    expect(parseMermaidConfig({ diagram: "a.mmd" })).toEqual({ diagram: "a.mmd", playback: DEFAULT_MERMAID_PLAYBACK, scenarios: [], details: [], issues: [] });
    const both = parseMermaidConfig({ diagram: "a.mmd", source: "flowchart LR\n A-->B" });
    expect(both.source).toBe("flowchart LR\n A-->B");
    expect(both.diagram).toBeUndefined();
    expect(both.issues).toEqual(['"diagram" and "source" are both set; "source" is used']);
  });

  it("reads the information of the nodes as a text or as a title with its text", () => {
    const parsed = parseMermaidConfig({
      diagram: "a.mmd",
      details: { stock: "Checked against the warehouse.", pay: { title: " Payment ", text: " Sent to the provider.\n\nNothing is stored. " } },
    });
    expect(parsed.issues).toEqual([]);
    expect(parsed.details).toEqual([
      { node: "stock", text: "Checked against the warehouse." },
      { node: "pay", title: "Payment", text: "Sent to the provider.\n\nNothing is stored." },
    ]);
  });

  it("reports the information that cannot be used and keeps the rest", () => {
    const parsed = parseMermaidConfig({ diagram: "a.mmd", details: { empty: " ", untitled: { title: "No text" }, long: "x".repeat(5001), kept: "Fine" } });
    expect(parsed.details.map((detail) => detail.node)).toEqual(["long", "kept"]);
    expect(parsed.details[0].text).toHaveLength(5000);
    expect(parsed.issues).toEqual(['details.empty needs a "text"', 'details.untitled needs a "text"', "details.long.text keeps its first 5000 characters"]);
    expect(parseMermaidConfig({ diagram: "a.mmd", details: ["stock"] })).toMatchObject({ details: [], issues: ["details must be an object of node ids"] });
  });

  it("adds the default speed to the list of speeds", () => {
    expect(parseMermaidConfig({ diagram: "a.mmd", playback: { speeds: [1, 2], defaultSpeed: 4 } }).playback.speeds).toEqual([1, 2, 4]);
  });

  it("reports every invalid value and keeps what is valid", () => {
    const parsed = parseMermaidConfig({
      playback: { stepDurationMs: 5, speeds: [0, 1], defaultSpeed: 99, autoPlay: "yes", loop: 1 },
      scenarios: [
        "nope",
        { id: "a", steps: [] },
        { id: "b", outcome: "exploded", steps: [{ nodes: "x" }, { nodes: ["n", 3], status: "bad", edges: ["broken", "a->b"], durationMs: 1 }, 7] },
        { id: "b", steps: [{ title: "Again" }] },
      ],
    });

    expect(parsed.playback).toEqual(DEFAULT_MERMAID_PLAYBACK);
    expect(parsed.scenarios).toEqual([{
      id: "b",
      title: "b",
      outcome: "neutral",
      steps: [{ nodes: ["n"], edges: ["a->b"], selectors: [], status: "active" }],
    }]);
    expect(parsed.issues).toEqual([
      'the configuration needs "diagram" (a file path) or "source" (the diagram text)',
      "playback.stepDurationMs must be between 100 and 60000",
      "playback.speeds must be a list of numbers between 0.1 and 8",
      "playback.defaultSpeed must be between 0.1 and 8",
      "playback.autoPlay must be true or false",
      "playback.loop must be true or false",
      "scenarios[0] must be an object",
      "scenarios[1].steps must be a list with at least one step",
      "scenarios[2].steps[0].nodes must be a list of texts",
      "scenarios[2].steps[0] names no node, edge, selector or text",
      "scenarios[2].steps[1].nodes must contain only non-empty texts",
      'scenarios[2].steps[1].edges: "broken" must be written as "from->to"',
      "scenarios[2].steps[1].status must be one of: active, success, failure, warning",
      "scenarios[2].steps[1].durationMs must be between 100 and 60000",
      "scenarios[2].steps[2] must be an object",
      "scenarios[2].outcome must be one of: success, failure, neutral",
      'scenarios[3].id "b" is repeated',
    ]);
  });

  it("rejects a configuration that is not an object, and invalid playback or scenario containers", () => {
    expect(parseMermaidConfig([]).issues).toEqual(["the configuration must be an object"]);
    const parsed = parseMermaidConfig({ source: "flowchart LR", playback: 3, scenarios: {} });
    expect(parsed.issues).toEqual(["playback must be an object", "scenarios must be a list"]);
  });
});

describe("mermaid file paths", () => {
  it("tells diagrams from configuration files", () => {
    expect(mermaidFileKind("docs/en/flow.mmd")).toBe("diagram");
    expect(mermaidFileKind("docs/en/flow.MERMAID")).toBe("diagram");
    expect(["a.json", "a.js", "a.mjs", "a.ts", "a.txt", "a.ini"].map(mermaidFileKind)).toEqual(["config", "config", "config", "config", "config", "config"]);
    expect(mermaidFileKind("docs/en/flow.md")).toBeUndefined();
  });

  it("resolves a diagram beside its configuration and refuses anything outside the folder", () => {
    expect(resolveDiagramPath("docs/en/mermaid-config.json", "./flow.mmd")).toBe("docs/en/flow.mmd");
    expect(resolveDiagramPath("docs/en/mermaid-config.json", "diagrams\\flow.mmd")).toBe("docs/en/diagrams/flow.mmd");
    expect(resolveDiagramPath("mermaid-config.json", "flow.mmd")).toBe("flow.mmd");
    for (const diagram of ["../flow.mmd", "/etc/flow.mmd", "https://example.com/flow.mmd", "a//flow.mmd", "flow.txt"]) {
      expect(resolveDiagramPath("docs/en/mermaid-config.json", diagram)).toBeUndefined();
    }
  });
});

describe("loadMermaidDocument", () => {
  it("loads a plain diagram", async () => {
    const document = await loadMermaidDocument("docs/en/flow.mmd", reader({ "docs/en/flow.mmd": "flowchart LR\n A-->B" }));
    expect(document).toEqual({
      source: "flowchart LR\n A-->B", fileName: "flow.mmd", playback: DEFAULT_MERMAID_PLAYBACK, scenarios: [], details: [], issues: [],
      // The file the diagram is kept in, for what edits it where it is drawn.
      origin: { path: "docs/en/flow.mmd", kind: "file" },
    });
  });

  it("loads a configuration and the diagram it names", async () => {
    const document = await loadMermaidDocument("docs/en/mermaid-config.ts", reader({
      "docs/en/mermaid-config.ts": "export default { title: 'Flow', description: 'Steps', diagram: 'flow.mmd', scenarios: [{ id: 'ok', steps: [{ nodes: ['A'] }] }] };",
      "docs/en/flow.mmd": "flowchart LR\n A-->B",
    }));

    expect(document.source).toBe("flowchart LR\n A-->B");
    expect(document.fileName).toBe("flow.mmd");
    expect(document.title).toBe("Flow");
    expect(document.description).toBe("Steps");
    expect(document.scenarios.map((scenario) => scenario.id)).toEqual(["ok"]);
    expect(document.issues).toEqual([]);
  });

  it("uses the inline source of a configuration", async () => {
    const document = await loadMermaidDocument("mermaid-config.json", reader({ "mermaid-config.json": '{ "source": "flowchart LR" }' }));
    expect(document.source).toBe("flowchart LR");
    expect(document.fileName).toBe("mermaid-config.mmd");
  });

  it.each([
    ["flow.txt", 'title = Flow\ndiagram = flow.mmd\nplayback.stepDurationMs = 900\nscenarios = [{"id": "ok", "steps": [{"nodes": ["A"]}]}]'],
    ["flow.ini", 'title = Flow\ndiagram = flow.mmd\nscenarios = [{"id": "ok", "steps": [{"nodes": ["A"]}]}]\n[playback]\nstepDurationMs = 900'],
  ])("loads a configuration written as %s", async (name, text) => {
    const document = await loadMermaidDocument(`docs/en/${name}`, reader({ [`docs/en/${name}`]: text, "docs/en/flow.mmd": "flowchart LR\n A-->B" }));

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Flow", source: "flowchart LR\n A-->B", fileName: "flow.mmd" });
    expect(document.scenarios.map((scenario) => scenario.id)).toEqual(["ok"]);
    expect(document.playback.stepDurationMs).toBe(900);
  });

  it("names the inline diagram of a .ini configuration after the configuration", async () => {
    const document = await loadMermaidDocument("mermaid-config.ini", reader({ "mermaid-config.ini": "source = flowchart LR" }));

    expect(document).toMatchObject({ source: "flowchart LR", fileName: "mermaid-config.mmd", issues: [] });
  });

  it("joins the files a configuration names in extends, each in its own format", async () => {
    const document = await loadMermaidDocument("docs/en/mermaid-config.json", reader({
      "docs/en/mermaid-config.json": JSON.stringify({ extends: ["scenarios/login.ts", "scenarios/checkout.txt"], title: "Flow", diagram: "flow.mmd" }),
      "docs/en/scenarios/login.ts": "export default { scenarios: [{ id: 'login', steps: [{ nodes: ['A'] }] }] };",
      "docs/en/scenarios/checkout.txt": 'playback.stepDurationMs = 900\nscenarios = [{"id": "checkout", "steps": [{"nodes": ["B"]}]}]',
      "docs/en/flow.mmd": "flowchart LR\n A-->B",
    }));

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Flow", source: "flowchart LR\n A-->B" });
    expect(document.scenarios.map((scenario) => scenario.id)).toEqual(["login", "checkout"]);
    expect(document.playback.stepDurationMs).toBe(900);
  });

  it("reads an .xml file named in extends as any configuration part, since a diagram has no XML of its own", async () => {
    const document = await loadMermaidDocument("docs/en/mermaid-config.json", reader({
      "docs/en/mermaid-config.json": JSON.stringify({ extends: "shared/playback.xml", source: "flowchart LR\n A-->B" }),
      "docs/en/shared/playback.xml": "<config><title>Flow</title><playback><stepDurationMs>900</stepDurationMs></playback></config>",
    }));

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Flow", source: "flowchart LR\n A-->B" });
    expect(document.playback.stepDurationMs).toBe(900);
  });

  it("names the file of extends that leads back to the configuration", async () => {
    const document = await loadMermaidDocument("docs/en/mermaid-config.json", reader({
      "docs/en/mermaid-config.json": JSON.stringify({ extends: "more.json", source: "flowchart LR" }),
      "docs/en/more.json": JSON.stringify({ extends: "mermaid-config.json" }),
    }));

    expect(document.source).toBe("");
    expect(document.issues).toEqual(["mermaid-config.json: docs/en/mermaid-config.json extends itself (docs/en/mermaid-config.json → docs/en/more.json → docs/en/mermaid-config.json)"]);
  });

  it("reports unreadable, unsupported, invalid and oversized files", async () => {
    const files = reader({
      "broken.js": "export default {",
      "outside.json": '{ "diagram": "../secret.mmd" }',
      "missing.json": '{ "diagram": "gone.mmd" }',
      "empty.json": "{}",
      "big.mmd": "x".repeat(MAX_MERMAID_SOURCE_CHARACTERS + 1),
    });

    expect((await loadMermaidDocument("gone.mmd", files)).issues).toEqual(['the file "gone.mmd" could not be read']);
    expect((await loadMermaidDocument("gone.json", files)).issues).toEqual(['the file "gone.json" could not be read']);
    expect((await loadMermaidDocument("flow.md", files)).issues).toEqual(['"flow.md" must be a .mmd, .json, .js, .ts, .txt or .ini file']);
    expect((await loadMermaidDocument("broken.js", files)).issues).toEqual(["broken.js: expected a property name (line 1)"]);
    expect((await loadMermaidDocument("outside.json", files)).issues).toEqual(['outside.json: "diagram" must name a .mmd file in the folder of the configuration']);
    expect((await loadMermaidDocument("missing.json", files)).issues).toEqual(['the file "gone.mmd" could not be read']);
    expect((await loadMermaidDocument("empty.json", files)).issues).toEqual(['empty.json: the configuration needs "diagram" (a file path) or "source" (the diagram text)']);
    const big = await loadMermaidDocument("big.mmd", files);
    expect(big.source).toBe("");
    expect(big.issues).toEqual(["the diagram is larger than 50000 characters"]);
  });
});

describe("diagram routes", () => {
  it("keeps only routes with an integer id and a path per language", () => {
    const valid = { id: 70, path: { en: "docs/en/flow.mmd" } };
    expect(isMmdRoute(valid)).toBe(true);
    expect(getMmdRoutes([valid, { id: 1.5, path: { en: "a.mmd" } }, { id: 2 }, { id: 3, path: {} }, { id: 4, path: { en: " " } }, null])).toEqual([valid]);
    expect(getMmdRoutes(undefined)).toEqual([]);
  });
});
