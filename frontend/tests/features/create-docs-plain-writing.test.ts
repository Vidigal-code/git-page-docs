// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { writePlainText, type PlainWriting } from "@/page-slices/create-docs/ui/in-place/plain-writing";

let writing: PlainWriting | undefined;
const onEnd = vi.fn<(text: string | null) => void>();
function open(html: string, offset?: number): HTMLElement {
  document.body.innerHTML = html;
  const element = document.body.firstElementChild as HTMLElement;
  writing = writePlainText({ element, label: "Title", offset, isHeld: () => false, onEnd });
  return element;
}
const press = (element: HTMLElement, key: string): boolean => element.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

afterEach(() => {
  writing?.end();
  onEnd.mockReset();
});

describe("a text of the page that is one field", () => {
  it.each(["Enter", "Escape"])("is handed over when %s ends the writing, in the elements the page drew it with", (key) => {
    const element = open("<h1>Old</h1>");
    const [text] = [...element.childNodes];
    element.textContent = "New  title";
    press(element, key);
    expect(onEnd).toHaveBeenCalledExactlyOnceWith("New title");
    expect(element.childNodes[0]).toBe(text);
    expect(element.textContent).toBe("New title");
    expect(element.hasAttribute("contenteditable")).toBe(false);
  });

  it("is as it was when nothing was written", () => {
    const element = open("<h1>Old</h1>");
    writing?.end();
    expect(onEnd).toHaveBeenCalledExactlyOnceWith(null);
    expect(element.textContent).toBe("Old");
  });

  it("says nothing new when it was left empty: hiding it is another thing", () => {
    const element = open("<h1>Old</h1>");
    element.textContent = " ";
    writing?.end();
    expect(onEnd).toHaveBeenCalledExactlyOnceWith(null);
    expect(element.textContent).toBe("Old");
  });

  it("starts where it was pressed, and ends when the focus goes elsewhere", async () => {
    const element = open("<h1>Old</h1>", 1);
    expect(document.getSelection()?.anchorOffset).toBe(1);
    element.textContent = "New";
    element.blur();
    await vi.waitFor(() => expect(onEnd).toHaveBeenCalledExactlyOnceWith("New"));
  });

  it("takes what is pasted as letters alone", () => {
    const element = open("<h1>Old</h1>", 3);
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => "a\nb" } });
    element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(element.textContent).toBe("Olda b");
  });
});
