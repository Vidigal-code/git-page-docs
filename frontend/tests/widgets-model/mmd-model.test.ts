// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import type { MermaidPlayback, MermaidScenario, MermaidScenarioStep } from "@/entities/docs";
import {
  applyScenarioHighlight,
  clearScenarioHighlight,
  findEdgeElements,
  findNodeElements,
} from "@/widgets/docs-shell/model/mmd-highlight";
import { MMD_LABEL_KEYS, resolveMmdLabels } from "@/widgets/docs-shell/model/mmd-labels";
import { INITIAL_VIEW, MAX_SCALE, MIN_SCALE, panView, viewForKey, zoomView } from "@/widgets/docs-shell/model/mmd-pan-zoom";
import {
  BEFORE_FIRST_STEP,
  createScenarioPlayerState,
  reduceScenarioPlayer,
  stepDelayMs,
  type ScenarioPlayerState,
} from "@/widgets/docs-shell/model/mmd-scenario-player";
import { resolveMermaidTheme } from "@/widgets/docs-shell/model/mmd-theme";
// @ts-expect-error .mjs data module has no declaration file.
import { defaultLangMenu } from "../../../cli/data/i18n-langmenu.mjs";

const PLAYBACK: MermaidPlayback = { stepDurationMs: 1000, speeds: [1, 2], defaultSpeed: 2, autoPlay: false, loop: false };
const step = (overrides: Partial<MermaidScenarioStep>): MermaidScenarioStep => ({ nodes: [], edges: [], selectors: [], status: "active", ...overrides });

describe("scenario player", () => {
  const context = { stepCount: 3, loop: false };
  const at = (stepIndex: number, playing = false): ScenarioPlayerState => ({ stepIndex, playing, speed: 1 });

  it("starts before the first step at the default speed", () => {
    expect(createScenarioPlayerState(PLAYBACK)).toEqual({ stepIndex: BEFORE_FIRST_STEP, playing: false, speed: 2 });
  });

  it("plays from the first step, resumes in the middle and starts over after the end", () => {
    expect(reduceScenarioPlayer(at(BEFORE_FIRST_STEP), { type: "play" }, context)).toEqual(at(0, true));
    expect(reduceScenarioPlayer(at(1), { type: "play" }, context)).toEqual(at(1, true));
    expect(reduceScenarioPlayer(at(2), { type: "play" }, context)).toEqual(at(0, true));
  });

  it("does not play a scenario without steps", () => {
    const state = at(BEFORE_FIRST_STEP);
    expect(reduceScenarioPlayer(state, { type: "play" }, { stepCount: 0, loop: false })).toBe(state);
  });

  it("advances on each tick, then stops at the end or loops", () => {
    expect(reduceScenarioPlayer(at(0, true), { type: "tick" }, context)).toEqual(at(1, true));
    expect(reduceScenarioPlayer(at(2, true), { type: "tick" }, context)).toEqual(at(2, false));
    expect(reduceScenarioPlayer(at(2, true), { type: "tick" }, { stepCount: 3, loop: true })).toEqual(at(0, true));
    const paused = at(1);
    expect(reduceScenarioPlayer(paused, { type: "tick" }, context)).toBe(paused);
  });

  it("steps manually within the scenario and pauses while doing so", () => {
    expect(reduceScenarioPlayer(at(1, true), { type: "next" }, context)).toEqual(at(2));
    expect(reduceScenarioPlayer(at(2), { type: "next" }, context)).toEqual(at(2));
    expect(reduceScenarioPlayer(at(0, true), { type: "previous" }, context)).toEqual(at(BEFORE_FIRST_STEP));
    expect(reduceScenarioPlayer(at(BEFORE_FIRST_STEP), { type: "previous" }, context)).toEqual(at(BEFORE_FIRST_STEP));
    expect(reduceScenarioPlayer(at(2, true), { type: "restart" }, context)).toEqual(at(BEFORE_FIRST_STEP));
    expect(reduceScenarioPlayer(at(1, true), { type: "pause" }, context)).toEqual(at(1));
    expect(reduceScenarioPlayer(at(1, true), { type: "speed", speed: 2 }, context)).toEqual({ stepIndex: 1, playing: true, speed: 2 });
  });

  it("divides the step duration by the speed", () => {
    const scenario: MermaidScenario = { id: "a", title: "A", outcome: "neutral", steps: [step({ nodes: ["a"] }), step({ nodes: ["b"], durationMs: 3000 })] };
    expect(stepDelayMs(scenario, PLAYBACK, { stepIndex: 0, playing: true, speed: 2 })).toBe(500);
    expect(stepDelayMs(scenario, PLAYBACK, { stepIndex: 1, playing: true, speed: 0.5 })).toBe(6000);
  });
});

describe("scenario highlight", () => {
  function diagram(): Element {
    const root = document.createElement("div");
    root.innerHTML = [
      '<g class="node" id="mmd-diagram-1-flowchart-cart-0"><rect></rect></g>',
      '<g class="node" id="flowchart-pay.now-3"><rect></rect></g>',
      '<g class="node" id="flowchart-cartoon-4"><rect></rect></g>',
      '<path id="L_cart_pay.now_0"></path>',
      '<path id="mmd-diagram-1-L-cart-cartoon-1"></path>',
      '<rect class="actor" name="Alice"></rect>',
      '<g data-id="state one"></g>',
      '<text class="messageText">hello</text>',
    ].join("");
    return root;
  }
  const ids = (elements: Element[]) => elements.map((element) => element.id || element.getAttribute("name") || element.getAttribute("data-id"));

  it("finds nodes by the id written in the source, without matching longer ids", () => {
    const root = diagram();
    expect(ids(findNodeElements(root, "cart"))).toEqual(["mmd-diagram-1-flowchart-cart-0"]);
    expect(ids(findNodeElements(root, "pay.now"))).toEqual(["flowchart-pay.now-3"]);
    expect(ids(findNodeElements(root, "Alice"))).toEqual(["Alice"]);
    expect(ids(findNodeElements(root, "state one"))).toEqual(["state one"]);
    expect(findNodeElements(root, "missing")).toEqual([]);
  });

  it("finds connections written as from->to", () => {
    const root = diagram();
    expect(ids(findEdgeElements(root, "cart -> pay.now"))).toEqual(["L_cart_pay.now_0"]);
    expect(ids(findEdgeElements(root, "cart->cartoon"))).toEqual(["mmd-diagram-1-L-cart-cartoon-1"]);
    expect(findEdgeElements(root, "cart->")).toEqual([]);
    expect(findEdgeElements(root, "pay.now->cart")).toEqual([]);
  });

  it("keeps the marks of earlier steps, flags the current one and clears everything", () => {
    const root = diagram();
    const steps = [
      step({ nodes: ["cart"], status: "active" }),
      step({ nodes: ["pay.now"], edges: ["cart->pay.now"], status: "failure" }),
      step({ selectors: [".messageText"], status: "warning" }),
    ];

    expect(applyScenarioHighlight(root, steps, BEFORE_FIRST_STEP)).toEqual([]);
    expect(root.querySelectorAll("[data-mmd-status]")).toHaveLength(0);

    const current = applyScenarioHighlight(root, steps, 1);
    expect(ids(current)).toEqual(["flowchart-pay.now-3", "L_cart_pay.now_0"]);
    expect(root.querySelector("#mmd-diagram-1-flowchart-cart-0")?.getAttribute("data-mmd-status")).toBe("active");
    expect(root.querySelector("#mmd-diagram-1-flowchart-cart-0")?.hasAttribute("data-mmd-current")).toBe(false);
    expect(root.querySelectorAll('[data-mmd-status="failure"][data-mmd-current]')).toHaveLength(2);
    expect(root.querySelector(".messageText")?.hasAttribute("data-mmd-status")).toBe(false);

    applyScenarioHighlight(root, steps, 0);
    expect(root.querySelectorAll("[data-mmd-status]")).toHaveLength(1);

    clearScenarioHighlight(root);
    expect(root.querySelectorAll("[data-mmd-status], [data-mmd-current]")).toHaveLength(0);
  });

  it("reports an invalid selector and marks nothing for it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(applyScenarioHighlight(diagram(), [step({ selectors: ["[[nope"] })], 0)).toEqual([]);
    expect(warn).toHaveBeenCalledWith('Diagram scenario: "[[nope" is not a valid selector.');
    warn.mockRestore();
  });
});

describe("pan and zoom", () => {
  it("zooms around the given point and stays within the limits", () => {
    expect(zoomView(INITIAL_VIEW, 2, { x: 100, y: 50 })).toEqual({ scale: 2, x: -100, y: -50 });
    expect(zoomView({ scale: 2, x: -100, y: -50 }, 0.5, { x: 100, y: 50 })).toEqual(INITIAL_VIEW);
    expect(zoomView(INITIAL_VIEW, 1000, { x: 0, y: 0 }).scale).toBe(MAX_SCALE);
    expect(zoomView(INITIAL_VIEW, 0.0001, { x: 0, y: 0 }).scale).toBe(MIN_SCALE);
  });

  it("moves by a delta and maps keys to moves, zoom and reset", () => {
    expect(panView(INITIAL_VIEW, { x: 10, y: -5 })).toEqual({ scale: 1, x: 10, y: -5 });
    const center = { x: 0, y: 0 };
    expect(viewForKey(INITIAL_VIEW, "ArrowRight", center)?.x).toBeLessThan(0);
    expect(viewForKey(INITIAL_VIEW, "ArrowDown", center)?.y).toBeLessThan(0);
    expect(viewForKey(INITIAL_VIEW, "+", center)?.scale).toBeGreaterThan(1);
    expect(viewForKey(INITIAL_VIEW, "-", center)?.scale).toBeLessThan(1);
    expect(viewForKey({ scale: 3, x: 9, y: 9 }, "0", center)).toEqual(INITIAL_VIEW);
    expect(viewForKey(INITIAL_VIEW, "a", center)).toBeUndefined();
  });
});

describe("diagram theme", () => {
  function themed(vars: Record<string, string>): HTMLElement {
    const element = document.createElement("div");
    for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, value);
    document.body.append(element);
    return element;
  }

  it("builds the palette from the layout colors", () => {
    const theme = resolveMermaidTheme(themed({
      "--card-background": "#101820", "--text": "rgb(240, 240, 240)", "--primary": "#ff8800",
      "--background": "#000000", "--text-secondary": "#aaaaaa", "--card-border": "#333333",
    }), true);

    expect(theme.theme).toBe("base");
    expect(theme.themeVariables).toMatchObject({
      darkMode: true, primaryColor: "#101820", primaryTextColor: "rgb(240, 240, 240)", primaryBorderColor: "#ff8800",
      lineColor: "#aaaaaa", clusterBkg: "#000000", clusterBorder: "#333333",
    });
  });

  it("falls back to the built-in themes without an element or without solid colors", () => {
    expect(resolveMermaidTheme(null, true)).toEqual({ theme: "dark" });
    expect(resolveMermaidTheme(themed({ "--card-background": "linear-gradient(#000, #111)", "--text": "#fff", "--primary": "#f80" }), false)).toEqual({ theme: "default" });
    expect(resolveMermaidTheme(themed({}), false)).toEqual({ theme: "default" });
  });

  it("uses the surface and the accent where the optional colors are missing", () => {
    const theme = resolveMermaidTheme(themed({ "--card-background": "#fff", "--text": "#111", "--primary": "#06c" }), false);
    expect(theme.themeVariables).toMatchObject({ secondaryColor: "#fff", lineColor: "#111", clusterBorder: "#06c" });
  });
});

describe("diagram labels", () => {
  it("has English fallbacks", () => {
    const labels = resolveMmdLabels(undefined, "en");
    expect(labels.play).toBe("Play");
    expect(labels.title).toBe("Diagrams");
  });

  it.each(["pt", "en", "es"])("is fully translated in %s", (language) => {
    const bundle = (defaultLangMenu as Record<string, Record<string, string>>)[language];
    for (const key of MMD_LABEL_KEYS) expect(bundle[key], key).toEqual(expect.any(String));
    expect(resolveMmdLabels(defaultLangMenu, language).scenario).toBe(bundle.mmdScenario);
  });
});
