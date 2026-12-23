// @vitest-environment jsdom
import { useRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContainerRef } from "@/page-slices/create-docs/model/containers";
import { containerTarget, pressedContainer, useClickEdit } from "@/page-slices/create-docs/ui/use-click-edit";

afterEach(() => {
  cleanup();
  document.getSelection()?.removeAllRanges();
});

/** A page as the documentation draws it under the studio: the bar of each container right before the container. */
function Page({ isOn = true, onEdit, onLink = () => undefined }: Readonly<{ isOn?: boolean; onEdit: (ref: ContainerRef) => void; onLink?: () => void }>) {
  const region = useRef<HTMLDivElement>(null);
  useClickEdit(region, isOn, onEdit);
  return (
    <div ref={region} data-testid="region">
      <header><p>Above every container</p></header>
      <div>
        <div data-container={containerTarget({ type: "md", id: 1 })}><span>Bar of the text</span><button type="button">Options</button></div>
        <article>
          <h1>Guide</h1>
          <p>Read <a href="#elsewhere" onClick={onLink}>the other page</a> first.</p>
          <button type="button">Copy</button>
          <textarea aria-label="Program" defaultValue="1" />
          <div role="application" aria-label="Diagram"><span>Block</span></div>
        </article>
        <p>What follows the text</p>
        <div data-container={containerTarget({ type: "links", id: 110 })}><span>Bar of the links</span></div>
        <section><ul><li><h3>Repository</h3></li></ul></section>
        <div data-container="unknown:1"><span>Not a bar of a container</span></div>
      </div>
      <footer><p>Under every container</p></footer>
    </div>
  );
}

const pressed = (text: string): boolean => fireEvent.click(screen.getByText(text));

describe("a press on a container, while a press edits", () => {
  it("opens the container that was pressed: the one of the nearest bar before it", () => {
    const onEdit = vi.fn();
    render(<Page onEdit={onEdit} />);

    pressed("Guide");
    expect(onEdit).toHaveBeenLastCalledWith({ type: "md", id: 1 }, expect.anything());
    pressed("What follows the text");
    expect(onEdit).toHaveBeenLastCalledWith({ type: "md", id: 1 }, expect.anything());
    pressed("Repository");
    expect(onEdit).toHaveBeenLastCalledWith({ type: "links", id: 110 }, expect.anything());
    expect(onEdit).toHaveBeenCalledTimes(3);
  });

  it("is taken before the page hears it, so a link is not followed", () => {
    const onEdit = vi.fn();
    const onLink = vi.fn();
    render(<Page onEdit={onEdit} onLink={onLink} />);

    // A press that is not cancelled returns true.
    expect(pressed("the other page")).toBe(false);
    expect(onLink).not.toHaveBeenCalled();
    expect(onEdit).toHaveBeenLastCalledWith({ type: "md", id: 1 }, expect.anything());
  });

  it.each([
    ["a button of the container", () => screen.getByRole("button", { name: "Copy" })],
    ["a field of the container", () => screen.getByRole("textbox", { name: "Program" })],
    ["what moves under the pointer", () => screen.getByText("Block")],
    ["the bar of the studio", () => screen.getByText("Bar of the text")],
    ["a button of that bar", () => screen.getByRole("button", { name: "Options" })],
    ["what is above every container", () => screen.getByText("Above every container")],
    ["what is under every container", () => screen.getByText("Under every container")],
  ])("is left to %s", (_, find) => {
    const onEdit = vi.fn();
    render(<Page onEdit={onEdit} />);

    expect(fireEvent.click(find())).toBe(true);
    expect(onEdit).not.toHaveBeenCalled();
  });

  it.each([
    ["with a key that asks the browser for something else", { ctrlKey: true }],
    ["with the key that opens a link in a tab of its own", { metaKey: true }],
    ["of another button", { button: 1 }],
    ["that is the second of a double one, which may land there from a dialog the first one closed", { detail: 2 }],
  ])("is left alone %s", (_, press) => {
    const onEdit = vi.fn();
    render(<Page onEdit={onEdit} />);

    fireEvent.click(screen.getByText("Guide"), press);
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("is left alone while a text of the page is selected", () => {
    const onEdit = vi.fn();
    render(<Page onEdit={onEdit} />);
    const range = document.createRange();
    range.selectNodeContents(screen.getByText("Guide"));
    document.getSelection()?.addRange(range);

    pressed("Guide");
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("edits nothing once it is turned off, and edits again when it is turned back on", () => {
    const onEdit = vi.fn();
    const onLink = vi.fn();
    const { rerender } = render(<Page isOn={false} onEdit={onEdit} onLink={onLink} />);

    expect(pressed("the other page")).toBe(true);
    expect(onLink).toHaveBeenCalledTimes(1);
    expect(onEdit).not.toHaveBeenCalled();

    rerender(<Page onEdit={onEdit} onLink={onLink} />);
    pressed("Guide");
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("reads no container from a bar that names none", () => {
    render(<Page onEdit={vi.fn()} />);
    const region = screen.getByTestId("region");

    expect(pressedContainer(screen.getByText("Not a bar of a container"), region)).toBeUndefined();
    expect(pressedContainer(screen.getByText("Repository"), region)).toEqual({ type: "links", id: 110 });
    expect(pressedContainer(region, region)).toBeUndefined();
  });
});
