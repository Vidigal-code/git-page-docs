// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { applyDrop, blockAt, findSelectionElements, findTargetElements, removeTarget, targetAt } from "@/widgets/docs-shell/model/mmd-drag-edit";
import { parseFlowchart, serializeFlowchart, type Flowchart } from "@/widgets/docs-shell/model/mmd-flowchart";

const SOURCE = 'flowchart LR\n  subgraph api["API"]\n    check["Check"]\n  end\n  form["Form"]\n  form --> check\n';

function chart(): Flowchart {
  const parsed = parseFlowchart(SOURCE);
  if (!parsed) throw new Error("the fixture must be a flowchart");
  return parsed;
}

function diagram(): SVGSVGElement {
  document.body.innerHTML = [
    '<svg id="mmd-diagram-1">',
    '<g class="cluster" id="api"><rect></rect><g class="cluster-label"><text>API</text></g></g>',
    '<g class="node" id="flowchart-check-0"><rect></rect><text>Check</text></g>',
    '<g class="node" id="mmd-diagram-1-flowchart-form-1"><rect></rect><text>Form</text></g>',
    '<path class="flowchart-link" id="L_form_check_0"></path>',
    "</svg>",
  ].join("");
  return document.querySelector("svg") as SVGSVGElement;
}

describe("targetAt", () => {
  it("names the block or the group under an element of the diagram", () => {
    const svg = diagram();

    expect(targetAt(svg, chart(), svg.querySelector("#flowchart-check-0 text"))).toEqual({ kind: "node", id: "check" });
    expect(targetAt(svg, chart(), svg.querySelector("#mmd-diagram-1-flowchart-form-1 rect"))).toEqual({ kind: "node", id: "form" });
    expect(targetAt(svg, chart(), svg.querySelector("#api rect"))).toEqual({ kind: "group", id: "api" });
  });

  it("names a group without blocks, which is drawn as a block", () => {
    const svg = diagram();
    svg.insertAdjacentHTML("beforeend", '<g class="node" id="mmd-diagram-1-empty"><rect></rect><text>Empty</text></g>');
    const withEmpty = { ...chart(), groups: [...chart().groups, { id: "empty", title: "Empty" }] };

    expect(targetAt(svg, withEmpty, svg.querySelector("#mmd-diagram-1-empty rect"))).toEqual({ kind: "group", id: "empty" });
    expect(findTargetElements(svg, { kind: "group", id: "empty" }).map((element) => element.id)).toEqual(["mmd-diagram-1-empty"]);
  });

  it("names the connection under its line or under its text, which is not a block", () => {
    const svg = diagram();
    svg.insertAdjacentHTML("beforeend", '<g class="edgeLabel"><g class="label" data-id="L_form_check_0"><text>go</text></g></g>');

    expect(targetAt(svg, chart(), svg.querySelector("path"))).toEqual({ kind: "edge", index: 0 });
    expect(targetAt(svg, chart(), svg.querySelector(".edgeLabel text"))).toEqual({ kind: "edge", index: 0 });
    expect(blockAt(svg, chart(), svg.querySelector("path"))).toBeNull();
  });

  it("tells apart the connections drawn between the same two blocks, numbered 0, 2, 3 by the renderer", () => {
    const svg = diagram();
    svg.insertAdjacentHTML("beforeend", '<path class="flowchart-link" id="L_form_check_2"></path><path class="flowchart-link" id="L_form_check_3"></path>');
    const again = { from: "form", to: "check", line: "dotted" as const };
    const twice = { ...chart(), edges: [...chart().edges, again, again] };

    expect(targetAt(svg, twice, svg.querySelector("#L_form_check_0"))).toEqual({ kind: "edge", index: 0 });
    expect(targetAt(svg, twice, svg.querySelector("#L_form_check_2"))).toEqual({ kind: "edge", index: 1 });
    expect(targetAt(svg, twice, svg.querySelector("#L_form_check_3"))).toEqual({ kind: "edge", index: 2 });
    expect(findSelectionElements(svg, twice, { kind: "edge", index: 1 }).map((element) => element.id)).toEqual(["L_form_check_2"]);
    expect(findSelectionElements(svg, twice, { kind: "edge", index: 5 })).toEqual([]);
    expect(findSelectionElements(svg, twice, { kind: "node", id: "form" }).map((element) => element.id)).toEqual(["mmd-diagram-1-flowchart-form-1"]);
  });

  it("finds nothing on the empty area or outside the diagram", () => {
    const svg = diagram();

    expect(targetAt(svg, chart(), svg)).toBeNull();
    expect(targetAt(svg, chart(), document.body)).toBeNull();
    expect(targetAt(svg, chart(), null)).toBeNull();
  });
});

describe("findTargetElements", () => {
  it("returns what is drawn for a block and for a group", () => {
    const svg = diagram();

    expect(findTargetElements(svg, { kind: "node", id: "form" }).map((element) => element.id)).toEqual(["mmd-diagram-1-flowchart-form-1"]);
    expect(findTargetElements(svg, { kind: "group", id: "api" }).map((element) => element.id)).toEqual(["api"]);
    expect(findTargetElements(svg, { kind: "node", id: "gone" })).toEqual([]);
  });
});

describe("applyDrop", () => {
  it("connects a block dragged onto another one", () => {
    const drop = applyDrop(chart(), { origin: { kind: "node", id: "check" }, target: { kind: "node", id: "form" }, label: "New block" });

    expect(drop?.created).toBeUndefined();
    expect(serializeFlowchart(drop?.chart as Flowchart)).toBe(`${SOURCE}  check --> form\n`);
  });

  it("does nothing when a block is dropped on one it is already connected to", () => {
    expect(applyDrop(chart(), { origin: { kind: "node", id: "form" }, target: { kind: "node", id: "check" }, label: "New block" })).toBeNull();
  });

  it("does nothing when a block is dropped on itself", () => {
    expect(applyDrop(chart(), { origin: { kind: "node", id: "check" }, target: { kind: "node", id: "check" }, label: "New block" })).toBeNull();
  });

  it("creates a connected block where a block is dropped on the empty area or on a group", () => {
    const loose = applyDrop(chart(), { origin: { kind: "node", id: "form" }, target: null, label: "New block" });
    expect(loose?.created).toBe("step3");
    expect(serializeFlowchart(loose?.chart as Flowchart)).toBe(
      'flowchart LR\n  subgraph api["API"]\n    check["Check"]\n  end\n  form["Form"]\n  step3["New block"]\n  form --> check\n  form --> step3\n',
    );

    const grouped = applyDrop(chart(), { origin: { kind: "node", id: "form" }, target: { kind: "group", id: "api" }, label: "New block" });
    expect(grouped?.chart.nodes.at(-1)).toEqual({ id: "step3", label: "New block", shape: "rectangle", group: "api" });
    expect(grouped?.chart.edges.at(-1)).toEqual({ from: "form", to: "step3", line: "arrow" });
  });

  it("adds a block of the shape dropped on the empty area or on a group", () => {
    const loose = applyDrop(chart(), { origin: { kind: "shape", shape: "decision" }, target: null, label: "New block" });
    expect(loose?.created).toBe("step3");
    expect(loose?.chart.nodes.at(-1)).toEqual({ id: "step3", label: "New block", shape: "decision" });
    expect(loose?.chart.edges).toHaveLength(1);

    const grouped = applyDrop(chart(), { origin: { kind: "shape", shape: "circle" }, target: { kind: "group", id: "api" }, label: "New block" });
    expect(grouped?.chart.nodes.at(-1)).toEqual({ id: "step3", label: "New block", shape: "circle", group: "api" });
  });

  it("connects a shape dropped on a block to that block, inside its group", () => {
    const drop = applyDrop(chart(), { origin: { kind: "shape", shape: "stadium" }, target: { kind: "node", id: "check" }, label: "New block" });

    expect(drop?.chart.nodes.at(-1)).toEqual({ id: "step3", label: "New block", shape: "stadium", group: "api" });
    expect(drop?.chart.edges.at(-1)).toEqual({ from: "check", to: "step3", line: "arrow" });
  });
});

describe("removeTarget", () => {
  it("removes the selected block, group or connection", () => {
    expect(removeTarget(chart(), { kind: "node", id: "check" }).nodes.map((node) => node.id)).toEqual(["form"]);
    expect(removeTarget(chart(), { kind: "group", id: "api" }).groups).toEqual([]);
    const unconnected = removeTarget(chart(), { kind: "edge", index: 0 });
    expect(unconnected.edges).toEqual([]);
    expect(unconnected.nodes).toHaveLength(2);
  });
});
