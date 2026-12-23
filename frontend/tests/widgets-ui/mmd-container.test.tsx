// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { MermaidDocument } from "@/entities/docs";
import { ShellHostProvider, type HostedSourceEdit } from "@/widgets/docs-shell";
import { MmdContainer } from "@/widgets/docs-shell/ui/content-type-containers/mmd-container";

const renderer = vi.hoisted(() => ({ render: vi.fn<(request: { source: string }) => Promise<string | null>>() }));
vi.mock("@/shared/lib/mermaid/render-mermaid", async (original) => ({
  ...(await original<typeof import("@/shared/lib/mermaid/render-mermaid")>()),
  renderMermaid: renderer.render,
}));

const SVG = [
  '<svg viewBox="0 0 400 200">',
  '<g class="node" id="flowchart-cart-0"><rect></rect></g>',
  '<g class="node" id="flowchart-pay-1"><rect></rect></g>',
  '<path class="flowchart-link" id="L_cart_pay_0"></path>',
  '<a href="https://example.com"><text>link</text></a>',
  "</svg>",
].join("");

const DOCUMENT: MermaidDocument = {
  source: "flowchart LR\n  cart --> pay",
  fileName: "checkout.mmd",
  title: "Checkout",
  description: "Order flow",
  playback: { stepDurationMs: 1000, speeds: [1, 2], defaultSpeed: 1, autoPlay: false, loop: false },
  scenarios: [
    {
      id: "paid", title: "Order paid", description: "Everything works", outcome: "success",
      steps: [
        { title: "Cart", nodes: ["cart"], edges: [], selectors: [], status: "active" },
        { title: "Paid", description: "Approved", nodes: ["pay"], edges: ["cart->pay"], selectors: [], status: "success" },
      ],
    },
    { id: "refused", title: "Refused", outcome: "failure", steps: [{ title: "No", nodes: ["pay"], edges: [], selectors: [], status: "failure" }] },
  ],
  details: [{ node: "pay", title: "Payment", text: "The card goes to the provider. Nothing is stored." }, { node: "gone", text: "Not in the diagram." }],
  issues: [],
};

const FRAME = { language: "en", fullscreenCloseLabel: "Close", fullscreenExpandLabel: "Expand" } as const;

function renderContainer(document: MermaidDocument | undefined) {
  return render(<MmdContainer {...FRAME} document={document} config={{ id: 71, descriptionIsVisible: true }} />);
}

async function ready(): Promise<HTMLElement> {
  const viewport = screen.getByTestId("mmd-viewport");
  await waitFor(() => expect(viewport.getAttribute("data-status")).toBe("ready"));
  // The drawing is on the page before the effects that hand it to the editing handlers have run.
  await act(async () => {});
  return viewport;
}

/** What the page answers to the small-screen media query. */
let smallScreen = false;

beforeEach(() => {
  renderer.render.mockReset();
  renderer.render.mockResolvedValue(SVG);
  smallScreen = false;
  vi.stubGlobal("matchMedia", () => ({ matches: smallScreen, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(cleanup);

it("renders the diagram without its links and names it after the configuration", async () => {
  renderContainer(DOCUMENT);
  const viewport = await ready();

  expect(renderer.render.mock.calls[0][0].source).toBe(DOCUMENT.source);
  expect(viewport.getAttribute("aria-label")).toBe("Checkout");
  expect(viewport.querySelector("a")).toBeNull();
  expect(viewport.querySelector(":not([data-mmd-detail]) > text")?.textContent).toBe("link");
  // Drawn at its own size; the viewport scrolls when that is larger than the container.
  const canvas = viewport.firstElementChild as HTMLElement;
  expect([canvas.style.width, canvas.style.height]).toEqual(["400px", "200px"]);
  expect(screen.getByText("Order flow")).toBeTruthy();
});

it("walks a scenario with the step buttons and clears the marks on restart", async () => {
  renderContainer(DOCUMENT);
  const viewport = await ready();
  const cart = viewport.querySelector("#flowchart-cart-0");
  const edge = viewport.querySelector("#L_cart_pay_0");

  expect(screen.getByText("Step 0/2")).toBeTruthy();
  expect(screen.getByText("Everything works")).toBeTruthy();
  expect(screen.getByText("Success")).toBeTruthy();
  expect((screen.getByRole("button", { name: "Previous step" }) as HTMLButtonElement).disabled).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "Next step" }));
  expect(cart?.getAttribute("data-mmd-status")).toBe("active");
  expect(cart?.hasAttribute("data-mmd-current")).toBe(true);
  expect(viewport.querySelector("svg")?.hasAttribute("data-mmd-walking")).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "Next step" }));
  expect(edge?.getAttribute("data-mmd-status")).toBe("success");
  expect(cart?.hasAttribute("data-mmd-current")).toBe(false);
  expect(screen.getByText("Approved")).toBeTruthy();
  expect((screen.getByRole("button", { name: "Next step" }) as HTMLButtonElement).disabled).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "Restart" }));
  expect(viewport.querySelectorAll("[data-mmd-status]")).toHaveLength(0);
  expect(viewport.querySelector("svg")?.hasAttribute("data-mmd-walking")).toBe(false);
});

it("starts the chosen scenario from the beginning", async () => {
  renderContainer(DOCUMENT);
  const viewport = await ready();
  fireEvent.click(screen.getByRole("button", { name: "Next step" }));

  fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "refused" } });

  expect(screen.getByText("Step 0/1")).toBeTruthy();
  expect(screen.getByText("Failure")).toBeTruthy();
  expect(viewport.querySelectorAll("[data-mmd-status]")).toHaveLength(0);
});

it("opens the options of a select in a dialog on a small screen", async () => {
  smallScreen = true;
  // The page under test has no layout: the dialog asks for its current option to be scrolled to.
  Element.prototype.scrollIntoView = vi.fn();
  const { container } = renderContainer(DOCUMENT);
  await ready();
  const picker = screen.getAllByRole("combobox")[0];
  expect(picker.getAttribute("aria-haspopup")).toBe("dialog");
  expect(screen.queryByRole("dialog")).toBeNull();

  // A press on the field opens the dialog, named after the field, with the current option marked.
  fireEvent.click(picker.closest("label")?.querySelector('button[aria-hidden="true"]') as Element);
  const dialog = screen.getByRole("dialog", { name: "Scenario" });
  expect(dialog.querySelector("[aria-current]")?.textContent).toBe("Order paid");
  expect(container.contains(dialog)).toBe(false);

  fireEvent.click(screen.getByRole("button", { name: "Refused" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByText("Step 0/1")).toBeTruthy();

  // The keyboard opens it from the field, and closing it changes nothing.
  fireEvent.keyDown(screen.getAllByRole("combobox")[1], { key: "Enter" });
  expect(screen.getByRole("dialog", { name: "Speed" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect((screen.getAllByRole("combobox")[1] as HTMLSelectElement).value).toBe("1");
  expect(document.activeElement).toBe(screen.getAllByRole("combobox")[1]);
});

it("keeps the list of the field itself on a large screen", async () => {
  renderContainer(DOCUMENT);
  await ready();
  const picker = screen.getAllByRole("combobox")[0];

  expect(picker.hasAttribute("aria-haspopup")).toBe(false);
  expect(picker.closest("label")?.querySelector("button")).toBeNull();
  fireEvent.keyDown(picker, { key: "Enter" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("plays to the end at the chosen speed and stops", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    renderContainer(DOCUMENT);
    await ready();
    fireEvent.change(screen.getAllByRole("combobox")[1], { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(screen.getByText("Step 1/2")).toBeTruthy();

    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.getByText("Step 2/2")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy();

    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});

function zoomField(): HTMLInputElement {
  return screen.getByRole("textbox", { name: "Zoom, from 25% to 800%" }) as HTMLInputElement;
}

it("zooms to a typed percentage, kept between 25% and 800%", async () => {
  renderContainer({ ...DOCUMENT, scenarios: [] });
  const viewport = await ready();
  const canvas = viewport.firstElementChild as HTMLElement;
  viewport.scrollTo = vi.fn();
  const type = (text: string, key?: string) => {
    fireEvent.change(zoomField(), { target: { value: text } });
    if (key) fireEvent.keyDown(zoomField(), { key });
    else fireEvent.blur(zoomField());
  };

  type("250", "Enter");
  expect(zoomField().value).toBe("250%");
  expect(canvas.style.width).toBe("1000px");

  type("62,5%");
  expect(zoomField().value).toBe("63%");
  expect(canvas.style.width).toBe("250px");

  type("9999", "Enter");
  expect(zoomField().value).toBe("800%");
  expect((screen.getByRole("button", { name: "Zoom in" }) as HTMLButtonElement).disabled).toBe(true);

  type("1", "Enter");
  expect(zoomField().value).toBe("25%");
  expect((screen.getByRole("button", { name: "Zoom out" }) as HTMLButtonElement).disabled).toBe(true);
  expect((screen.getByRole("button", { name: "Zoom in" }) as HTMLButtonElement).disabled).toBe(false);

  // What is no percentage, or is given up, leaves the zoom as it was.
  type("abc", "Enter");
  expect(zoomField().value).toBe("25%");
  type("400", "Escape");
  expect(zoomField().value).toBe("25%");
  expect(canvas.style.width).toBe("100px");
});

it("moves the diagram one step with each of the four arrows", async () => {
  renderContainer({ ...DOCUMENT, scenarios: [] });
  const viewport = await ready();
  const scrollBy = vi.fn();
  viewport.scrollBy = scrollBy;

  for (const name of ["Move up", "Move left", "Move right", "Move down"]) fireEvent.click(screen.getByRole("button", { name }));

  expect(scrollBy.mock.calls.map(([step]) => step)).toEqual([
    { left: 0, top: -96 }, { left: -96, top: 0 }, { left: 96, top: 0 }, { left: 0, top: 96 },
  ]);
  expect(screen.getByTestId("mmd-zoom").contains(screen.getByRole("button", { name: "Move up" }))).toBe(true);
});

it("zooms with the buttons and toggles the source", async () => {
  renderContainer({ ...DOCUMENT, scenarios: [] });
  await ready();

  expect(screen.queryByRole("region", { name: "Scenario" })).toBeNull();
  const viewport = screen.getByTestId("mmd-viewport");
  const canvas = viewport.firstElementChild as HTMLElement;
  // jsdom has no layout: scrolling is observed through the call.
  const scrollTo = vi.fn();
  viewport.scrollTo = scrollTo;
  fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
  expect(zoomField().value).toBe("125%");
  expect(canvas.style.width).toBe("500px");
  fireEvent.click(screen.getByRole("button", { name: "Reset view" }));
  expect(zoomField().value).toBe("100%");
  expect(canvas.style.width).toBe("400px");
  expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 0 });

  fireEvent.click(screen.getByRole("button", { name: "Show source" }));
  expect(screen.getByText(/cart --> pay/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Hide source" }));
  expect(screen.queryByText(/cart --> pay/)).toBeNull();
});

it("shows the source and an error when the diagram cannot be drawn", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  renderer.render.mockRejectedValue(new Error("Parse error"));
  renderContainer(DOCUMENT);

  expect((await screen.findByRole("alert")).textContent).toBe("The diagram could not be rendered. Check its source.");
  expect(screen.getByText(/cart --> pay/)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Download SVG" }) as HTMLButtonElement).disabled).toBe(true);
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});

it("lists the problems of the files and reports a diagram that is not available", () => {
  renderContainer({ ...DOCUMENT, source: "", scenarios: [], issues: ['the file "docs/en/flow.mmd" could not be read'] });

  expect(screen.getByRole("alert").textContent).toContain('the file "docs/en/flow.mmd" could not be read');
  expect(screen.getByText("The diagram is unavailable.")).toBeTruthy();
  expect(screen.queryByTestId("mmd-viewport")).toBeNull();
  expect(renderer.render).not.toHaveBeenCalled();

  cleanup();
  renderContainer(undefined);
  expect(screen.getByText("The diagram is unavailable.")).toBeTruthy();
});

function renderEditable() {
  return render(<MmdContainer {...FRAME} document={DOCUMENT} config={{ id: 71, editable: true }} />);
}

/** Source of the last diagram sent to be drawn. */
function drawnSource(): string {
  return renderer.render.mock.calls.at(-1)?.[0].source ?? "";
}

it("keeps the zoom controls inside the diagram area and offers no editor unless the route allows it", async () => {
  renderContainer(DOCUMENT);
  const viewport = await ready();

  const zoom = screen.getByTestId("mmd-zoom");
  expect(zoom.parentElement).toBe(viewport.parentElement);
  expect(screen.getByTestId("mmd-toolbar").contains(screen.getByRole("button", { name: "Zoom in" }))).toBe(false);
  expect(screen.queryByTestId("mmd-edit")).toBeNull();
});

it("edits the blocks and connections of the diagram and draws it again", async () => {
  renderEditable();
  await ready();

  fireEvent.click(screen.getByRole("button", { name: "Edit diagram" }));
  const editor = screen.getByTestId("mmd-editor");
  expect(screen.getByRole("button", { name: "Close the editor" }).getAttribute("aria-pressed")).toBe("true");

  fireEvent.change(screen.getByRole("textbox", { name: "Text: cart" }), { target: { value: "Shopping cart" } });
  fireEvent.change(screen.getByRole("combobox", { name: "Shape: pay" }), { target: { value: "decision" } });
  fireEvent.click(screen.getByRole("button", { name: "Add block" }));
  fireEvent.click(screen.getByRole("button", { name: "Add connection" }));
  fireEvent.change(screen.getByRole("combobox", { name: "Line: 2" }), { target: { value: "dotted" } });
  fireEvent.change(screen.getByRole("combobox", { name: "Direction" }), { target: { value: "TD" } });

  const expected = 'flowchart TD\n  cart["Shopping cart"]\n  pay{"pay"}\n  step3["New block"]\n  cart --> pay\n  pay -.-> step3\n';
  expect((editor.querySelector("textarea") as HTMLTextAreaElement).value).toBe(expected);
  await waitFor(() => expect(drawnSource()).toBe(expected));

  fireEvent.click(screen.getByRole("button", { name: "Remove: Shopping cart" }));
  await waitFor(() => expect(drawnSource()).toBe('flowchart TD\n  pay{"pay"}\n  step3["New block"]\n  pay -.-> step3\n'));
});

it("starts a new diagram, downloads what was built and restores the original", async () => {
  const blobs: Blob[] = [];
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: (blob: Blob) => { blobs.push(blob); return "blob:test"; }, revokeObjectURL: () => undefined }));
  renderEditable();
  await ready();
  fireEvent.click(screen.getByTestId("mmd-edit"));

  fireEvent.click(screen.getByRole("button", { name: "New diagram" }));
  fireEvent.click(screen.getByRole("button", { name: "Add group" }));
  fireEvent.change(screen.getByRole("combobox", { name: "Group: step1" }), { target: { value: "group1" } });
  const built = 'flowchart TD\n  subgraph group1["New group"]\n    step1["New block"]\n  end\n';
  await waitFor(() => expect(drawnSource()).toBe(built));

  fireEvent.click(screen.getByRole("button", { name: "Download .mmd" }));
  expect(await blobs[0].text()).toBe(built);

  fireEvent.click(screen.getByRole("button", { name: "Restore the original" }));
  await waitFor(() => expect(drawnSource()).toBe(DOCUMENT.source));
  vi.unstubAllGlobals();
});

it("leaves diagrams the visual editor does not cover to the source text", async () => {
  render(<MmdContainer {...FRAME} document={{ ...DOCUMENT, source: "sequenceDiagram\n  A->>B: hi", scenarios: [] }} config={{ id: 71, editable: true }} />);
  await ready();
  fireEvent.click(screen.getByTestId("mmd-edit"));

  expect(screen.getByText(/The visual editor covers flowcharts/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Add block" })).toBeNull();
  fireEvent.change(screen.getByRole("textbox", { name: "Source" }), { target: { value: "flowchart TD\n  a --> b" } });
  expect(screen.getByRole("button", { name: "Add block" })).toBeTruthy();
  await waitFor(() => expect(drawnSource()).toBe("flowchart TD\n  a --> b"));
});

/** Opens the editor in the mode where the diagram itself is edited. */
async function openDragMode(): Promise<HTMLElement> {
  renderEditable();
  const viewport = await ready();
  fireEvent.click(screen.getByTestId("mmd-edit"));
  fireEvent.click(screen.getByRole("button", { name: "Drag and create" }));
  return viewport;
}

/** Presses on `from`, moves far enough to drag and releases on `to`. */
function dragBetween(from: Element, to: Element) {
  fireEvent.pointerDown(from, { button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(to, { clientX: 80, clientY: 60 });
  fireEvent.pointerUp(to, { clientX: 80, clientY: 60 });
}

function node(viewport: HTMLElement, id: string): Element {
  const element = viewport.querySelector(`[id^="flowchart-${id}-"]`);
  if (!element) throw new Error(`the block "${id}" must be drawn`);
  return element;
}

it("switches between the form and editing on the diagram", async () => {
  const viewport = await openDragMode();

  expect(screen.getByRole("button", { name: "Drag and create" }).getAttribute("aria-pressed")).toBe("true");
  expect(viewport.hasAttribute("data-editing")).toBe(true);
  expect(screen.queryByRole("button", { name: "Add block" })).toBeNull();
  expect(screen.getByRole("button", { name: "Decision" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Form" }));
  expect(viewport.hasAttribute("data-editing")).toBe(false);
  expect(screen.getByRole("button", { name: "Add block" })).toBeTruthy();
});

it("selects the block pressed on the diagram and edits it beside the diagram", async () => {
  const viewport = await openDragMode();
  const cart = node(viewport, "cart");

  fireEvent.pointerDown(cart, { button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerUp(cart, { clientX: 10, clientY: 10 });

  expect(cart.hasAttribute("data-mmd-selected")).toBe(true);
  expect(screen.getByTestId("mmd-selection").textContent).toContain("Selected block");
  // The connection that leaves the block is edited with it.
  expect(screen.getByRole("combobox", { name: "Line: 1" })).toBeTruthy();
  fireEvent.change(screen.getByRole("textbox", { name: "Text: cart" }), { target: { value: "Cart" } });
  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  cart["Cart"]\n  pay["pay"]\n  cart --> pay\n'));
});

it("connects a block dragged onto another and creates a connected block on the empty area", async () => {
  const viewport = await openDragMode();

  dragBetween(node(viewport, "pay"), node(viewport, "cart"));
  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  cart["cart"]\n  pay["pay"]\n  cart --> pay\n  pay --> cart\n'));

  await ready();
  dragBetween(node(viewport, "pay"), viewport.querySelector("svg") as Element);
  const created = 'flowchart LR\n  cart["cart"]\n  pay["pay"]\n  step3["New block"]\n  cart --> pay\n  pay --> cart\n  pay --> step3\n';
  await waitFor(() => expect(drawnSource()).toBe(created));
  // The new block is selected with its text ready to be typed over.
  expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Text: step3" }));
});

it("leaves the diagram as it is when a drag ends outside it or is cancelled", async () => {
  const viewport = await openDragMode();
  const calls = renderer.render.mock.calls.length;

  dragBetween(node(viewport, "cart"), screen.getByTestId("mmd-toolbar"));
  fireEvent.pointerDown(node(viewport, "cart"), { button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(node(viewport, "pay"), { clientX: 80, clientY: 60 });
  expect(node(viewport, "pay").hasAttribute("data-mmd-drop")).toBe(true);
  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(node(viewport, "pay").hasAttribute("data-mmd-drop")).toBe(false);
  fireEvent.pointerUp(node(viewport, "pay"), { clientX: 80, clientY: 60 });

  expect(renderer.render.mock.calls).toHaveLength(calls);
  // The source is edited in the form, where it is still the published one.
  expect(screen.queryByRole("textbox", { name: "Source" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Form" }));
  expect((screen.getByRole("textbox", { name: "Source" }) as HTMLTextAreaElement).value).toBe(DOCUMENT.source);
});

it("adds no block when a shape is dragged and released back on its own button", async () => {
  await openDragMode();
  const calls = renderer.render.mock.calls.length;
  const shape = screen.getByRole("button", { name: "Decision" });

  fireEvent.pointerDown(shape, { button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(shape, { clientX: 80, clientY: 60 });
  fireEvent.pointerUp(shape, { clientX: 12, clientY: 10 });
  fireEvent.click(shape, { detail: 1 });

  expect(screen.queryByTestId("mmd-selection")).toBeNull();
  expect(renderer.render.mock.calls).toHaveLength(calls);
});

it("adds blocks from the shapes, by a click or dropped on a block, and removes the selection with the keyboard", async () => {
  const viewport = await openDragMode();

  fireEvent.click(screen.getByRole("button", { name: "Decision" }));
  const added = 'flowchart LR\n  cart["cart"]\n  pay["pay"]\n  step3{"New block"}\n  cart --> pay\n';
  await waitFor(() => expect(drawnSource()).toBe(added));

  fireEvent.keyDown(viewport, { key: "Delete" });
  const original = 'flowchart LR\n  cart["cart"]\n  pay["pay"]\n  cart --> pay\n';
  await waitFor(() => expect(drawnSource()).toBe(original));

  await ready();
  dragBetween(screen.getByRole("button", { name: "Database" }), node(viewport, "pay"));
  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  cart["cart"]\n  pay["pay"]\n  step3[("New block")]\n  cart --> pay\n  pay --> step3\n'));
});

it("adds a group from the shapes and edits the one selected", async () => {
  await openDragMode();

  fireEvent.click(screen.getByRole("button", { name: "Add group" }));
  expect(screen.getByTestId("mmd-selection").textContent).toContain("Selected group");
  fireEvent.change(screen.getByRole("textbox", { name: "Text: group1" }), { target: { value: "Checkout" } });
  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  subgraph group1["Checkout"]\n  end\n  cart["cart"]\n  pay["pay"]\n  cart --> pay\n'));

  fireEvent.click(screen.getByRole("button", { name: "Remove: Checkout" }));
  expect(screen.queryByTestId("mmd-selection")).toBeNull();
});

it("undoes and redoes a change of the diagram from the editor", async () => {
  renderEditable();
  await ready();
  fireEvent.click(screen.getByTestId("mmd-edit"));
  const undo = screen.getByRole("button", { name: "Undo" }) as HTMLButtonElement;
  const redo = screen.getByRole("button", { name: "Redo" }) as HTMLButtonElement;
  expect([undo.disabled, redo.disabled]).toEqual([true, true]);

  fireEvent.click(screen.getByRole("button", { name: "Add block" }));
  const changed = 'flowchart LR\n  cart["cart"]\n  pay["pay"]\n  step3["New block"]\n  cart --> pay\n';
  expect((screen.getByRole("textbox", { name: "Source" }) as HTMLTextAreaElement).value).toBe(changed);

  fireEvent.click(undo);
  expect((screen.getByRole("textbox", { name: "Source" }) as HTMLTextAreaElement).value).toBe(DOCUMENT.source);
  expect([undo.disabled, redo.disabled]).toEqual([true, false]);

  fireEvent.click(redo);
  await waitFor(() => expect(drawnSource()).toBe(changed));
  expect([undo.disabled, redo.disabled]).toEqual([false, true]);
});

it("colors and duplicates a block and reverses a connection in the form", async () => {
  renderEditable();
  await ready();
  fireEvent.click(screen.getByTestId("mmd-edit"));

  fireEvent.change(screen.getByRole("combobox", { name: "Color: cart" }), { target: { value: "blue" } });
  fireEvent.click(screen.getByRole("button", { name: "Duplicate: cart" }));
  fireEvent.click(screen.getByRole("button", { name: "Reverse the direction: 1" }));

  await waitFor(() => expect(drawnSource()).toBe([
    "flowchart LR",
    '  cart["cart"]',
    '  pay["pay"]',
    '  step3["cart"]',
    "  pay --> cart",
    "  style cart fill:#BFD7FF,stroke:#2F5FB3,color:#1F1F1F",
    "  style step3 fill:#BFD7FF,stroke:#2F5FB3,color:#1F1F1F",
    "",
  ].join("\n")));

  fireEvent.change(screen.getByRole("combobox", { name: "Color: cart" }), { target: { value: "" } });
  await waitFor(() => expect(drawnSource()).not.toContain("style cart"));
});

it("selects a connection on the diagram, removes it with the keyboard and brings it back", async () => {
  const viewport = await openDragMode();
  const line = viewport.querySelector("#L_cart_pay_0") as Element;

  fireEvent.click(line);
  expect(line.hasAttribute("data-mmd-selected")).toBe(true);
  expect(screen.getByTestId("mmd-selection").textContent).toContain("Selected connection");
  expect((screen.getByRole("combobox", { name: "Line: 1" }) as HTMLSelectElement).value).toBe("arrow");

  // Escape drops the selection; a press on the line picks it again.
  fireEvent.keyDown(viewport, { key: "Escape" });
  expect(screen.queryByTestId("mmd-selection")).toBeNull();
  fireEvent.click(line);

  fireEvent.keyDown(viewport, { key: "Delete" });
  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  cart["cart"]\n  pay["pay"]\n'));
  expect(screen.queryByTestId("mmd-selection")).toBeNull();

  fireEvent.keyDown(viewport, { key: "z", ctrlKey: true });
  await waitFor(() => expect(drawnSource()).toBe(DOCUMENT.source));
  fireEvent.keyDown(viewport, { key: "y", ctrlKey: true });
  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  cart["cart"]\n  pay["pay"]\n'));
});

it("duplicates the selected block with the keyboard and selects the copy", async () => {
  const viewport = await openDragMode();
  const cart = node(viewport, "cart");
  fireEvent.pointerDown(cart, { button: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerUp(cart, { clientX: 10, clientY: 10 });

  fireEvent.keyDown(viewport, { key: "d", ctrlKey: true });

  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  cart["cart"]\n  pay["pay"]\n  step3["cart"]\n  cart --> pay\n'));
  // The copy is selected and the diagram keeps the focus, so the next shortcut still reaches it.
  expect(screen.getByRole("textbox", { name: "Text: step3" })).toBeTruthy();
  expect(document.activeElement).not.toBe(screen.getByRole("textbox", { name: "Text: step3" }));
});

it("selects nothing after the selected connection is removed, even when another takes its place", async () => {
  const viewport = await openDragMode();
  dragBetween(node(viewport, "pay"), node(viewport, "cart"));
  await waitFor(() => expect(drawnSource()).toContain("pay --> cart"));
  await ready();

  const line = viewport.querySelector("#L_cart_pay_0") as Element;
  fireEvent.pointerDown(line, { button: 0, clientX: 10, clientY: 10 });
  fireEvent.click(line, { clientX: 10, clientY: 10 });
  expect(screen.getByTestId("mmd-selection").textContent).toContain("Selected connection");
  fireEvent.keyDown(viewport, { key: "Delete" });

  await waitFor(() => expect(drawnSource()).toBe('flowchart LR\n  cart["cart"]\n  pay["pay"]\n  pay --> cart\n'));
  expect(screen.queryByTestId("mmd-selection")).toBeNull();
});

it("marks a node that has information and opens it in a dialog that the X closes", async () => {
  renderContainer(DOCUMENT);
  const viewport = await ready();

  // One mark: the node named in the details that is drawn.
  const marks = viewport.querySelectorAll("[data-mmd-detail]");
  expect(Array.from(marks, (mark) => mark.getAttribute("data-mmd-detail"))).toEqual(["pay"]);
  expect(marks[0].getAttribute("aria-label")).toBe("More about: Payment");
  expect(marks[0].closest("#flowchart-pay-1")).not.toBeNull();
  expect(screen.queryByTestId("mmd-detail-dialog")).toBeNull();

  fireEvent.click(marks[0]);
  const dialog = screen.getByTestId("mmd-detail-dialog");
  expect(dialog.querySelector("h2")?.textContent).toBe("Payment");
  expect(dialog.querySelector("p")?.textContent).toBe("The card goes to the provider. Nothing is stored.");

  fireEvent.click(screen.getByTestId("mmd-detail-close"));
  expect(screen.queryByTestId("mmd-detail-dialog")).toBeNull();

  // The keyboard opens it too, and a click outside closes it.
  fireEvent.keyDown(marks[0], { key: "Enter" });
  fireEvent.pointerDown(screen.getByTestId("mmd-detail-dialog"));
  fireEvent.click(screen.getByTestId("mmd-detail-dialog"));
  expect(screen.queryByTestId("mmd-detail-dialog")).toBeNull();
});

it("hides the marks while the diagram is edited", async () => {
  renderEditable();
  const viewport = await ready();
  expect(viewport.querySelectorAll("[data-mmd-detail]")).toHaveLength(1);

  fireEvent.click(screen.getByTestId("mmd-edit"));
  expect(viewport.querySelectorAll("[data-mmd-detail]")).toHaveLength(0);
});

it("offers its editor whatever the route says where what hosts the documentation keeps the diagram, and hands the diagram over when the editor closes", async () => {
  const onSourceEdit = vi.fn<(edit: HostedSourceEdit) => void>();
  const origin = { path: "docs/en/checkout.mmd", kind: "file" } as const;
  render(
    <ShellHostProvider value={{ onSourceEdit }}>
      <MmdContainer {...FRAME} document={{ ...DOCUMENT, origin }} config={{ id: 71 }} />
    </ShellHostProvider>,
  );
  await ready();

  fireEvent.click(screen.getByTestId("mmd-edit"));
  fireEvent.change(screen.getByRole("textbox", { name: "Text: cart" }), { target: { value: "Shopping cart" } });
  expect(onSourceEdit).not.toHaveBeenCalled();
  fireEvent.click(screen.getByTestId("mmd-edit"));

  expect(onSourceEdit).toHaveBeenCalledTimes(1);
  expect(onSourceEdit).toHaveBeenLastCalledWith({ type: "mmd", routeId: 71, origin, source: 'flowchart LR\n  cart["Shopping cart"]\n  pay["pay"]\n  cart --> pay\n' });
});

it("keeps to what its route says where the diagram has nowhere to be written back to", async () => {
  render(<ShellHostProvider value={{ onSourceEdit: vi.fn() }}><MmdContainer {...FRAME} document={DOCUMENT} config={{ id: 71 }} /></ShellHostProvider>);
  await ready();

  expect(screen.queryByTestId("mmd-edit")).toBeNull();
});
