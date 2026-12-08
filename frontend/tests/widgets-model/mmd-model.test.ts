// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import type { MermaidPlayback, MermaidScenario, MermaidScenarioStep } from "@/entities/docs";
import {
  applyScenarioHighlight,
  clearScenarioHighlight,
  findEdgeElements,
  findEdgeLabelElements,
  findNodeElements,
  findStepNodeElements,
} from "@/widgets/docs-shell/model/mmd-highlight";
import { centerScroll, followElements, followTarget, unionBox } from "@/widgets/docs-shell/model/mmd-follow";
import { MMD_LABEL_KEYS, resolveMmdLabels } from "@/widgets/docs-shell/model/mmd-labels";
import { INITIAL_SCALE, MAX_SCALE, MIN_SCALE, SMALLEST_WHOLE_SCALE, actionForKey, fitScale, percentOf, pointUnder, scaleFromPercent, scrollToPoint, zoomScale } from "@/widgets/docs-shell/model/mmd-pan-zoom";
import {
  BEFORE_FIRST_STEP,
  createScenarioPlayerState,
  reduceScenarioPlayer,
  stepDelayMs,
  type ScenarioPlayerState,
} from "@/widgets/docs-shell/model/mmd-scenario-player";
import { resolveMermaidTheme } from "@/shared/lib/mermaid/mermaid-theme";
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
      '<g class="edgeLabel"><g class="label" data-id="L_cart_pay.now_0"><text>pay</text></g></g>',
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

  it("finds the text of a connection and the blocks a step arrives at", () => {
    const root = diagram();
    expect(findEdgeLabelElements(root, "cart->pay.now").map((element) => element.textContent)).toEqual(["pay"]);
    expect(findEdgeLabelElements(root, "cart->cartoon")).toEqual([]);
    expect(findEdgeLabelElements(root, "cart->")).toEqual([]);
    expect(ids(findStepNodeElements(root, step({ nodes: ["cart", "cartoon"], edges: ["cart->cartoon"] })))).toEqual(["mmd-diagram-1-flowchart-cart-0", "flowchart-cartoon-4"]);
    expect(findStepNodeElements(root, undefined)).toEqual([]);
  });

  it("marks the text of every connection walked so far and clears it", () => {
    const root = diagram();
    const steps = [step({ nodes: ["cart"] }), step({ nodes: ["pay.now"], edges: ["cart->pay.now"] })];
    const label = root.querySelector(".edgeLabel .label");

    applyScenarioHighlight(root, steps, 0);
    expect(label?.hasAttribute("data-mmd-label")).toBe(false);
    applyScenarioHighlight(root, steps, 1);
    expect(label?.hasAttribute("data-mmd-label")).toBe(true);
    // The text is lit, not outlined like a block.
    expect(label?.hasAttribute("data-mmd-status")).toBe(false);
    clearScenarioHighlight(root);
    expect(root.querySelectorAll("[data-mmd-label]")).toHaveLength(0);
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

describe("following the step being shown", () => {
  const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height });

  it("surrounds every part of the step", () => {
    expect(unionBox([])).toBeUndefined();
    expect(unionBox([box(10, 20, 30, 40), box(100, 5, 50, 10)])).toEqual(box(10, 5, 140, 55));
  });

  it("centers the step in the viewport and never scrolls before the start", () => {
    expect(centerScroll({ x: 0, y: 0 }, { width: 400, height: 200 }, box(900, 500, 100, 40))).toEqual({ x: 750, y: 420 });
    expect(centerScroll({ x: 300, y: 100 }, { width: 400, height: 200 }, box(-250, -90, 100, 40))).toEqual({ x: 0, y: 0 });
  });

  it("aims at the whole step when it fits, else at its blocks, else at the block it arrives at", () => {
    const viewport = { width: 400, height: 200 };
    const from = box(0, 0, 100, 40);
    const to = box(900, 50, 100, 40);
    const near = box(250, 100, 100, 40);

    expect(followTarget(viewport, [from, near], [near])).toEqual(box(0, 0, 350, 140));
    // A long connection does not pull the block it reaches out of sight.
    expect(followTarget(viewport, [from, to, box(100, 20, 800, 60)], [to])).toEqual(to);
    expect(followTarget(viewport, [from, to], [from, to])).toEqual(to);
    expect(followTarget(viewport, [from, to], [])).toEqual(box(0, 0, 1000, 90));
    expect(followTarget(viewport, [], [])).toBeUndefined();
  });

  function viewportAt(scrollLeft: number, scrollTop: number) {
    const viewport = document.createElement("div");
    Object.defineProperties(viewport, { clientWidth: { value: 400 }, clientHeight: { value: 200 }, scrollLeft: { value: scrollLeft }, scrollTop: { value: scrollTop } });
    viewport.getBoundingClientRect = () => new DOMRect(50, 100, 400, 200);
    viewport.scrollTo = vi.fn() as unknown as typeof viewport.scrollTo;
    return viewport;
  }

  it("scrolls the viewport to the parts of the current step", () => {
    const viewport = viewportAt(20, 10);
    const node = document.createElement("div");
    node.getBoundingClientRect = () => new DOMRect(950, 600, 100, 40);

    followElements(viewport, [node]);

    expect(viewport.scrollTo).toHaveBeenCalledWith({ left: 770, top: 430, behavior: "smooth" });
  });

  it("keeps the block the step arrives at in sight when the step is larger than the viewport", () => {
    const viewport = viewportAt(0, 0);
    const edge = document.createElement("div");
    edge.getBoundingClientRect = () => new DOMRect(60, 110, 900, 30);
    const node = document.createElement("div");
    node.getBoundingClientRect = () => new DOMRect(950, 120, 100, 40);

    followElements(viewport, [edge, node], [node]);

    expect(viewport.scrollTo).toHaveBeenCalledWith({ left: 750, top: 0, behavior: "smooth" });
  });

  it("returns to the start when no step is shown", () => {
    const viewport = viewportAt(300, 120);

    followElements(viewport, []);

    expect(viewport.scrollTo).toHaveBeenCalledWith({ left: 0, top: 0, behavior: "smooth" });
  });
});

describe("scroll and zoom", () => {
  it("zooms within the limits", () => {
    expect(zoomScale(INITIAL_SCALE, 2)).toBe(2);
    expect(zoomScale(2, 0.5)).toBe(INITIAL_SCALE);
    expect(zoomScale(INITIAL_SCALE, 1000)).toBe(MAX_SCALE);
    expect(zoomScale(INITIAL_SCALE, 0.0001)).toBe(MIN_SCALE);
  });

  it("keeps the point under the origin in place when the diagram grows or shrinks", () => {
    const nowhere = { x: 0, y: 0 };
    const origin = { x: 100, y: 50 };
    const grown = pointUnder(nowhere, origin, nowhere, 1);
    expect(scrollToPoint(grown, origin, nowhere, 2)).toEqual({ x: 100, y: 50 });
    const shrunk = pointUnder({ x: 100, y: 50 }, origin, nowhere, 1);
    expect(scrollToPoint(shrunk, origin, nowhere, 0.5)).toEqual({ x: 0, y: 0 });
    expect(scrollToPoint(pointUnder({ x: 40, y: 10 }, nowhere, nowhere, 2), nowhere, nowhere, 2)).toEqual({ x: 40, y: 10 });
  });

  it("leaves the margin around the diagram out of what grows", () => {
    const margin = { x: 20, y: 10 };
    const origin = { x: 100, y: 50 };
    expect(scrollToPoint(pointUnder({ x: 0, y: 0 }, origin, margin, 1), origin, margin, 2)).toEqual({ x: 80, y: 40 });
  });

  it("keeps the middle of a centered diagram in the middle once it is larger than its area", () => {
    // A 200px diagram centered in a 1000px area starts 400px in; at 8 times its size it starts at the margin.
    const middle = { x: 500, y: 0 };
    const point = pointUnder({ x: 0, y: 0 }, middle, { x: 400, y: 0 }, 1);
    expect(point.x).toBe(100);
    const scroll = scrollToPoint(point, middle, { x: 32, y: 0 }, 8);
    // The whole is 1600 + 64 wide: scrolled halfway through what does not fit.
    expect(scroll.x).toBe((1664 - 1000) / 2);
  });

  it("reads a typed percentage, from 25% to 800%", () => {
    expect(scaleFromPercent("150")).toBe(1.5);
    expect(scaleFromPercent(" 62,5 % ")).toBe(0.625);
    expect(scaleFromPercent("33.5%")).toBe(0.335);
    expect(scaleFromPercent("5")).toBe(MIN_SCALE);
    expect(scaleFromPercent("9000%")).toBe(MAX_SCALE);
    for (const text of ["", "%", "abc", "0", "-50", "1e400", "12 34"]) expect(scaleFromPercent(text)).toBeNull();
    expect([percentOf(MIN_SCALE), percentOf(0.625), percentOf(MAX_SCALE)]).toEqual(["25%", "63%", "800%"]);
  });

  it("fits a diagram whole in the room it is given, never above its own size nor too small to read", () => {
    expect(fitScale({ width: 2000, height: 400 }, { width: 1000, height: 600 })).toBe(0.5);
    expect(fitScale({ width: 400, height: 1200 }, { width: 1000, height: 600 })).toBe(0.5);
    expect(fitScale({ width: 300, height: 200 }, { width: 1000, height: 600 })).toBe(INITIAL_SCALE);
    expect(fitScale({ width: 1500, height: 200 }, { width: 1000, height: 600 })).toBeCloseTo(2 / 3);
    expect(fitScale({ width: 90_000, height: 200 }, { width: 1000, height: 600 })).toBe(SMALLEST_WHOLE_SCALE);
  });

  it("keeps a diagram at its own size while there is no measured room", () => {
    expect(fitScale({ width: 2000, height: 400 }, { width: 0, height: 0 })).toBe(INITIAL_SCALE);
    expect(fitScale({ width: 0, height: 0 }, { width: 1000, height: 600 })).toBe(INITIAL_SCALE);
    expect(fitScale({ width: 2000, height: 400 }, { width: -64, height: 600 })).toBe(INITIAL_SCALE);
  });

  it("maps keys to scrolling, zoom and reset", () => {
    expect(actionForKey("ArrowRight")).toEqual({ type: "scroll", delta: { x: 48, y: 0 } });
    expect(actionForKey("ArrowLeft")).toEqual({ type: "scroll", delta: { x: -48, y: 0 } });
    expect(actionForKey("ArrowDown")).toEqual({ type: "scroll", delta: { x: 0, y: 48 } });
    expect(actionForKey("ArrowUp")).toEqual({ type: "scroll", delta: { x: 0, y: -48 } });
    expect(actionForKey("+")).toEqual(actionForKey("="));
    expect(actionForKey("+")).toMatchObject({ type: "zoom" });
    expect((actionForKey("-") as { factor: number }).factor).toBeLessThan(1);
    expect(actionForKey("0")).toEqual({ type: "reset" });
    expect(actionForKey("a")).toBeUndefined();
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
      lineColor: "#aaaaaa", clusterBkg: "transparent", edgeLabelBackground: "#000000", clusterBorder: "#333333",
    });
  });

  it("falls back to the built-in themes without an element or without solid colors", () => {
    expect(resolveMermaidTheme(null, true)).toEqual({ theme: "dark" });
    expect(resolveMermaidTheme(themed({ "--card-background": "linear-gradient(#000, #111)", "--text": "#fff", "--primary": "#f80" }), false)).toEqual({ theme: "default" });
    expect(resolveMermaidTheme(themed({}), false)).toEqual({ theme: "default" });
  });

  it("takes the page color for the blocks of a layout whose cards are not one solid color", () => {
    const theme = resolveMermaidTheme(themed({
      "--card-background": "linear-gradient(#000, #111)", "--background": "#0b1020", "--text": "#fff", "--primary": "#f80",
    }), true);

    expect(theme.theme).toBe("base");
    expect(theme.themeVariables).toMatchObject({ primaryColor: "#0b1020", mainBkg: "#0b1020", primaryBorderColor: "#f80", primaryTextColor: "#fff" });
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
