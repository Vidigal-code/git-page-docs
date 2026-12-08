import { describe, expect, it } from "vitest";
import {
  addNode,
  duplicateNode,
  emptyFlowchart,
  parseFlowchart,
  reverseEdge,
  serializeFlowchart,
  updateNode,
  type Flowchart,
} from "@/widgets/docs-shell/model/mmd-flowchart";

function parsed(source: string): Flowchart {
  const chart = parseFlowchart(source);
  if (!chart) throw new Error("the source must be a flowchart the editor covers");
  return chart;
}

describe("shapes and lines of a complete flowchart", () => {
  it("reads and writes the trapezoid, the manual operation and the double circle", () => {
    const chart = parsed('flowchart TD\n a[/"Sort"\\]\n b[\\Type it in/]\n c((("Stop")))\n d[/"In"/]');

    expect(chart.nodes.map((node) => [node.shape, node.label])).toEqual([
      ["trapezoid", "Sort"], ["manual", "Type it in"], ["doubleCircle", "Stop"], ["parallelogram", "In"],
    ]);
    expect(serializeFlowchart(chart)).toBe('flowchart TD\n  a[/"Sort"\\]\n  b[\\"Type it in"/]\n  c((("Stop")))\n  d[/"In"/]\n');
  });

  it("tells apart, in one statement, the shapes that open alike", () => {
    const chart = parsed("flowchart TD\n a[/Sort\\] --> b[/In/]\n c[/Out/] --> d[/Pick\\]");

    expect(chart.nodes.map((node) => [node.shape, node.label])).toEqual([["trapezoid", "Sort"], ["parallelogram", "In"], ["parallelogram", "Out"], ["trapezoid", "Pick"]]);
    expect(chart.edges).toHaveLength(2);
  });

  it("reads and writes a connection with an arrow at both ends", () => {
    const chart = parsed("flowchart LR\n a <--> b\n b <-->|sync| c");

    expect(chart.edges).toEqual([{ from: "a", to: "b", line: "both" }, { from: "b", to: "c", line: "both", label: "sync" }]);
    expect(parsed(serializeFlowchart(chart)).edges).toEqual(chart.edges);
  });

  it("still leaves a shape that is never closed to the source text", () => {
    expect(parseFlowchart("flowchart TD\n a[[Open")).toBeNull();
    expect(parseFlowchart("flowchart TD\n a[/Open")).toBeNull();
  });
});

describe("colors of the blocks", () => {
  it("writes the color of a block as a style of its own and reads it back", () => {
    const chart = updateNode(addNode(addNode(emptyFlowchart(), "Idea"), "Plain"), "step1", { color: "yellow" });

    const source = serializeFlowchart(chart);

    expect(source).toBe('flowchart TD\n  step1["Idea"]\n  step2["Plain"]\n  style step1 fill:#FFF3B0,stroke:#B38F00,color:#1F1F1F\n');
    expect(parsed(source)).toEqual(chart);
  });

  it("keeps a style the editor did not write as it is", () => {
    const chart = parsed("flowchart TD\n a --> b\n style a fill:#fff\n style b fill:#CDEAC0, stroke:#3F8F3F, color:#1F1F1F");

    expect(chart.nodes).toEqual([{ id: "a", label: "a", shape: "rectangle" }, { id: "b", label: "b", shape: "rectangle", color: "green" }]);
    expect(chart.extras).toEqual(["style a fill:#fff"]);
  });

  it("removes the color when the block goes back to the colors of the theme", () => {
    const chart = updateNode(parsed("flowchart TD\n a\n style a fill:#BFD7FF,stroke:#2F5FB3,color:#1F1F1F"), "a", { color: undefined });

    expect(serializeFlowchart(chart)).toBe('flowchart TD\n  a["a"]\n');
  });
});

describe("duplicating and reversing", () => {
  it("duplicates a block with its text, shape, group and color, under an id of its own", () => {
    const chart = parsed('flowchart TD\n subgraph g1["Team"]\n a{"Ready?"}\n end\n a --> b\n style a fill:#FFC8DD,stroke:#B3476B,color:#1F1F1F');

    const next = duplicateNode(chart, "a");

    expect(next.nodes.at(-1)).toEqual({ id: "step3", label: "Ready?", shape: "decision", group: "g1", color: "pink" });
    expect(next.edges).toEqual(chart.edges);
    expect(duplicateNode(chart, "missing")).toBe(chart);
  });

  it("reverses the direction of one connection", () => {
    const chart = parsed("flowchart TD\n a -->|go| b\n b --> c");

    expect(reverseEdge(chart, 0).edges).toEqual([{ from: "b", to: "a", line: "arrow", label: "go" }, { from: "b", to: "c", line: "arrow" }]);
    expect(reverseEdge(chart, 7).edges).toEqual(chart.edges);
  });
});
