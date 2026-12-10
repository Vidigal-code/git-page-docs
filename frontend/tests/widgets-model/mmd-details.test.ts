// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { DETAIL_ATTRIBUTE, mountNodeDetailMarks, serializeDiagram, type OpenNodeDetail } from "@/widgets/docs-shell/model/mmd-details";

function drawing(): SVGSVGElement {
  const holder = document.createElement("div");
  holder.innerHTML = [
    '<svg xmlns="http://www.w3.org/2000/svg">',
    '<g class="node" id="flowchart-cart-0"><rect></rect><text>Cart</text></g>',
    '<rect class="actor" name="Alice"></rect>',
    "</svg>",
  ].join("");
  return holder.querySelector("svg") as SVGSVGElement;
}

function mount(svg: SVGSVGElement, details: Parameters<typeof mountNodeDetailMarks>[1]) {
  const onOpen = vi.fn<(detail: OpenNodeDetail) => void>();
  const unmount = mountNodeDetailMarks(svg, details, { openLabel: "More about", onOpen });
  return { onOpen, unmount, marks: () => Array.from(svg.querySelectorAll(`[${DETAIL_ATTRIBUTE}]`)) };
}

it("puts a mark in the group of a node and names it after the text drawn there", () => {
  const svg = drawing();
  const { marks, onOpen } = mount(svg, [{ node: "cart", text: "Items of the customer." }]);

  const [mark] = marks();
  expect(mark.parentElement?.id).toBe("flowchart-cart-0");
  expect(mark.getAttribute("role")).toBe("button");
  expect(mark.getAttribute("tabindex")).toBe("0");
  expect(mark.getAttribute("aria-label")).toBe("More about: Cart");
  expect(mark.querySelector("text")?.textContent).toBe("?");

  mark.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  expect(onOpen).toHaveBeenCalledWith({ node: "cart", title: "Cart", text: "Items of the customer." });
});

it("uses the written title, opens with Enter and the space bar and ignores other keys", () => {
  const svg = drawing();
  const { marks, onOpen } = mount(svg, [{ node: "cart", title: "The cart", text: "Items." }]);
  const [mark] = marks();

  for (const key of ["Enter", " ", "a"]) mark.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  expect(onOpen).toHaveBeenCalledTimes(2);
  expect(onOpen.mock.calls[0][0].title).toBe("The cart");
});

it("keeps a press on the mark from the diagram, which would start dragging it", () => {
  const svg = drawing();
  const pressed = vi.fn();
  svg.addEventListener("pointerdown", pressed);
  const { marks } = mount(svg, [{ node: "cart", text: "Items." }]);

  marks()[0].dispatchEvent(new Event("pointerdown", { bubbles: true }));
  expect(pressed).not.toHaveBeenCalled();
});

it("marks a node drawn as one shape beside it, falls back to its id and skips a node that is not drawn", () => {
  const svg = drawing();
  const { marks } = mount(svg, [{ node: "Alice", text: "Starts the talk." }, { node: "missing", text: "Nowhere." }]);

  expect(marks()).toHaveLength(1);
  expect(marks()[0].parentElement).toBe(svg);
  expect(marks()[0].getAttribute("aria-label")).toBe("More about: Alice");
});

it("sits on the corner of a box and on the side of a shape with slanted sides", () => {
  const svg = drawing();
  svg.insertAdjacentHTML("beforeend", '<g class="node" id="flowchart-ask-1"><polygon></polygon></g>');
  const box = { x: 10, y: 20, width: 100, height: 40 };
  for (const node of svg.querySelectorAll("g.node")) Object.assign(node, { getBBox: () => box });
  const { marks } = mount(svg, [{ node: "cart", text: "Items." }, { node: "ask", text: "A decision." }]);

  expect(marks().map((mark) => mark.getAttribute("transform"))).toEqual(["translate(110 20)", "translate(85 30)"]);
  // An unseen circle around each mark gives the finger room.
  expect(marks()[0].querySelectorAll("circle")).toHaveLength(2);
});

it("removes its marks and leaves them out of the diagram saved as a file", () => {
  const svg = drawing();
  const { marks, unmount } = mount(svg, [{ node: "cart", text: "Items." }]);

  const saved = serializeDiagram(svg);
  expect(saved).toContain("flowchart-cart-0");
  expect(saved).not.toContain(DETAIL_ATTRIBUTE);
  expect(marks()).toHaveLength(1);

  unmount();
  expect(marks()).toHaveLength(0);
});
