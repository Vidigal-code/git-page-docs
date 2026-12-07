import { describe, expect, it } from "vitest";
import {
  addEdge,
  addGroup,
  addNode,
  emptyFlowchart,
  parseFlowchart,
  removeEdge,
  removeGroup,
  removeNode,
  serializeFlowchart,
  updateEdge,
  updateGroup,
  updateNode,
  type Flowchart,
} from "@/widgets/docs-shell/model/mmd-flowchart";
// @ts-expect-error .mjs data module has no declaration file.
import { MERMAID_EXAMPLES } from "../../../cli/content/mermaid-examples.mjs";

function parsed(source: string): Flowchart {
  const chart = parseFlowchart(source);
  if (!chart) throw new Error("the source must be a flowchart the editor covers");
  return chart;
}

describe("reading a flowchart", () => {
  it("reads the direction, the nodes with their shapes and the connections", () => {
    const chart = parsed([
      "flowchart LR",
      '  cart["Cart"] --> stock{"Stock available?"}',
      "  stock -- yes --> payment([Charge the card])",
      "  stock -.-> db[(Orders)]",
      "  payment ==>|done| cart",
      "  db --- cart",
    ].join("\n"));

    expect(chart.direction).toBe("LR");
    expect(chart.nodes).toEqual([
      { id: "cart", label: "Cart", shape: "rectangle" },
      { id: "stock", label: "Stock available?", shape: "decision" },
      { id: "payment", label: "Charge the card", shape: "stadium" },
      { id: "db", label: "Orders", shape: "database" },
    ]);
    expect(chart.edges).toEqual([
      { from: "cart", to: "stock", line: "arrow" },
      { from: "stock", to: "payment", line: "arrow", label: "yes" },
      { from: "stock", to: "db", line: "dotted" },
      { from: "payment", to: "cart", line: "thick", label: "done" },
      { from: "db", to: "cart", line: "open" },
    ]);
  });

  it("reads every shape", () => {
    const chart = parsed("graph TB\n a[A]\n b(B)\n c([C])\n d{D}\n e((E))\n f[(F)]\n g[[G]]\n h{{H}}\n i[/I/]");

    expect(chart.direction).toBe("TD");
    expect(chart.nodes.map((node) => node.shape)).toEqual(["rectangle", "rounded", "stadium", "decision", "circle", "database", "subroutine", "hexagon", "parallelogram"]);
  });

  it("reads groups, their direction and the nodes they hold", () => {
    const chart = parsed('flowchart TD\n subgraph browser["Browser"]\n direction LR\n form["Form"]\n end\n subgraph Service\n check\n end\n form --> check\n %% note\n style form fill:#fff');

    expect(chart.groups).toEqual([{ id: "browser", title: "Browser", direction: "LR" }, { id: "Service", title: "Service" }]);
    expect(chart.nodes).toEqual([
      { id: "form", label: "Form", shape: "rectangle", group: "browser" },
      { id: "check", label: "check", shape: "rectangle", group: "Service" },
    ]);
    expect(chart.extras).toEqual(["style form fill:#fff"]);
  });

  it("keeps brackets and quotes written inside a quoted text", () => {
    const chart = parsed('flowchart TD\n a["List [1] and #quot;two#quot;"] --> b');

    expect(chart.nodes[0].label).toBe('List [1] and "two"');
    expect(parsed(serializeFlowchart(chart))).toEqual(chart);
  });

  it.each([
    ["another diagram type", "sequenceDiagram\n A->>B: hi"],
    ["several targets in one statement", "flowchart TD\n a --> b & c"],
    ["a group inside a group", "flowchart TD\n subgraph one\n subgraph two\n a\n end\n end"],
    ["a group that is never closed", "flowchart TD\n subgraph one\n a"],
    ["a class attached to a node", "flowchart TD\n a:::warm --> b"],
    ["an empty source", ""],
  ])("does not cover %s", (_name, source) => {
    expect(parseFlowchart(source)).toBeNull();
  });
});

describe("writing a flowchart", () => {
  it("writes source that reads back as the same flowchart", () => {
    const chart: Flowchart = {
      direction: "RL",
      groups: [{ id: "group1", title: "Back office", direction: "TD" }],
      nodes: [
        { id: "step1", label: "Start", shape: "stadium" },
        { id: "step2", label: 'Is it "ready"?', shape: "decision", group: "group1" },
        { id: "step3", label: "Store", shape: "database", group: "group1" },
      ],
      edges: [{ from: "step1", to: "step2", line: "arrow" }, { from: "step2", to: "step3", line: "dotted", label: "yes" }],
      extras: ["style step1 fill:#fff"],
    };

    const source = serializeFlowchart(chart);

    expect(source.startsWith("flowchart RL\n")).toBe(true);
    expect(parsed(source)).toEqual({ ...chart, nodes: [chart.nodes[1], chart.nodes[2], chart.nodes[0]] });
  });

  it("covers the example diagrams of the documentation without changing what they say", () => {
    const examples = Object.entries((MERMAID_EXAMPLES as Record<string, Record<string, string>>).en).filter(([file]) => file.endsWith(".mmd"));
    expect(examples.length).toBeGreaterThan(0);

    for (const [, example] of examples) {
      const chart = parsed(example);
      const again = parsed(serializeFlowchart(chart));
      const byId = (nodes: Flowchart["nodes"]) => [...nodes].sort((a, b) => a.id.localeCompare(b.id));
      expect(byId(again.nodes)).toEqual(byId(chart.nodes));
      expect(again.edges).toEqual(chart.edges);
      expect(again.groups).toEqual(chart.groups);
    }
  });
});

describe("building a flowchart from nothing", () => {
  it("adds steps with ids of their own and connects the last two", () => {
    let chart = addNode(addNode(emptyFlowchart(), "First"), "Second");
    chart = addEdge(chart);

    expect(chart.nodes.map((node) => node.id)).toEqual(["step1", "step2"]);
    expect(chart.edges).toEqual([{ from: "step1", to: "step2", line: "arrow" }]);
    expect(addEdge(emptyFlowchart()).edges).toEqual([]);
    expect(addEdge(addNode(emptyFlowchart(), "Only")).edges).toEqual([{ from: "step1", to: "step1", line: "arrow" }]);
  });

  it("never reuses an id that is still in the diagram", () => {
    const chart = removeNode(addNode(addNode(emptyFlowchart(), "A"), "B"), "step1");

    expect(addNode(chart, "C").nodes.map((node) => node.id)).toEqual(["step2", "step3"]);
  });

  it("changes and removes steps, connections and groups", () => {
    let chart = addEdge(addNode(addNode(emptyFlowchart(), "A"), "B"));
    chart = addGroup(chart, "Team");
    chart = updateNode(chart, "step2", { label: "Done?", shape: "decision", group: "group1" });
    chart = updateEdge(chart, 0, { line: "thick", label: "go" });
    chart = updateGroup(chart, "group1", "Crew");

    expect(chart.nodes[1]).toEqual({ id: "step2", label: "Done?", shape: "decision", group: "group1" });
    expect(chart.edges[0]).toEqual({ from: "step1", to: "step2", line: "thick", label: "go" });
    expect(chart.groups).toEqual([{ id: "group1", title: "Crew" }]);

    expect(removeGroup(chart, "group1").nodes[1]).toEqual({ id: "step2", label: "Done?", shape: "decision" });
    expect(removeEdge(chart, 0).edges).toEqual([]);
    const without = removeNode(chart, "step2");
    expect(without.nodes.map((node) => node.id)).toEqual(["step1"]);
    expect(without.edges).toEqual([]);
  });
});
