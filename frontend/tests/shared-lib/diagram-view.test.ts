import { describe, expect, it } from "vitest";
import {
  INITIAL_DIAGRAM_VIEW, MAX_DIAGRAM_SCALE, MIN_DIAGRAM_SCALE, diagramViewTransform, dragDiagramView, moveDiagramView, type DiagramView,
} from "@/shared/lib/mermaid/diagram-view";

const repeat = (view: DiagramView, action: Parameters<typeof moveDiagramView>[1], times: number) =>
  Array.from({ length: times }).reduce<DiagramView>((current) => moveDiagramView(current, action), view);

describe("diagram view", () => {
  it("zooms in and out by the same factor", () => {
    const zoomed = moveDiagramView(INITIAL_DIAGRAM_VIEW, "zoomIn");
    expect(zoomed.scale).toBe(1.25);
    expect(moveDiagramView(zoomed, "zoomOut").scale).toBe(1);
  });

  it("keeps the zoom between its limits", () => {
    expect(repeat(INITIAL_DIAGRAM_VIEW, "zoomIn", 40).scale).toBe(MAX_DIAGRAM_SCALE);
    expect(repeat(INITIAL_DIAGRAM_VIEW, "zoomOut", 40).scale).toBe(MIN_DIAGRAM_SCALE);
  });

  it.each([["up", 0, 48], ["down", 0, -48], ["left", 48, 0], ["right", -48, 0]] as const)("%s shows what lies in that direction", (action, x, y) => {
    expect(moveDiagramView(INITIAL_DIAGRAM_VIEW, action)).toEqual({ scale: 1, x, y });
  });

  it("goes back to the start on reset", () => {
    expect(moveDiagramView({ scale: 3, x: 40, y: -12 }, "reset")).toEqual(INITIAL_DIAGRAM_VIEW);
  });

  it("follows a drag and keeps the zoom", () => {
    expect(dragDiagramView({ scale: 2, x: 10, y: 10 }, 5, -20)).toEqual({ scale: 2, x: 15, y: -10 });
  });

  it("writes the view as a transform", () => {
    expect(diagramViewTransform({ scale: 1.5, x: 10, y: -4 })).toBe("translate(10px, -4px) scale(1.5)");
  });
});
