// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SelectionDialog } from "@/shared/ui/selection-dialog";
import { ConfirmPopup } from "@/shared/ui/confirm-popup/confirm-popup";

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  // A test that stands in for the modal opening of a browser leaves none behind.
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
});

const OPTIONS = [
  { id: "en", label: "English" },
  { id: "pt", label: "Português" },
];

describe("SelectionDialog", () => {
  it("renders a native, open dialog named by its title and focuses the current choice", () => {
    render(
      <SelectionDialog
        title="Language"
        options={OPTIONS}
        selectedId="pt"
        onSelect={vi.fn()}
        onClose={vi.fn()}
        themeVarsStyle={{ "--primary": "#123456" } as React.CSSProperties}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Language" });
    expect(dialog.tagName).toBe("DIALOG");
    expect(dialog.hasAttribute("open")).toBe(true);
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement?.textContent).toContain("Português");
    expect(dialog.style.getPropertyValue("--primary")).toBe("#123456");
  });

  it("selects an option and closes the native dialog before notifying the caller", () => {
    const onSelect = vi.fn();
    render(
      <SelectionDialog title="Language" options={OPTIONS} selectedId="en" onSelect={onSelect} onClose={vi.fn()} />,
    );
    const dialog = screen.getByRole("dialog", { name: "Language" });
    fireEvent.click(screen.getByRole("button", { name: "Português" }));
    expect(onSelect).toHaveBeenCalledWith("pt");
    expect(dialog.hasAttribute("open")).toBe(false);
  });

  it.each([
    { name: "Escape", dismiss: () => fireEvent.keyDown(document, { key: "Escape" }) },
    { name: "native cancel", dismiss: (dialog: HTMLElement) => fireEvent(dialog, new Event("cancel", { cancelable: true })) },
    { name: "backdrop", dismiss: (dialog: HTMLElement) => fireEvent(dialog, new MouseEvent("pointerup", { bubbles: true, clientX: -1 })) },
  ])("closes on $name and removes listeners on unmount", ({ dismiss }) => {
    const onClose = vi.fn();
    const { unmount } = render(
      <SelectionDialog title="Language" options={OPTIONS} selectedId="en" onSelect={vi.fn()} onClose={onClose} />,
    );
    const dialog = screen.getByRole("dialog", { name: "Language" });
    dismiss(dialog);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(dialog.hasAttribute("open")).toBe(false);
    unmount();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ConfirmPopup", () => {
  const baseProps = {
    title: "Delete everything?",
    description: "This cannot be undone.",
    confirmText: "Delete",
    cancelText: "Keep",
  };

  it("renders nothing while closed", () => {
    render(<ConfirmPopup {...baseProps} isOpen={false} onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders a native dialog labelled by its title", () => {
    render(<ConfirmPopup {...baseProps} isOpen onConfirm={vi.fn()} onCancel={vi.fn()} />);
    const dialog = screen.getByRole("dialog", { name: "Delete everything?" });
    expect(dialog.tagName).toBe("DIALOG");
    expect(dialog.hasAttribute("open")).toBe(true);
    expect(screen.getByText("This cannot be undone.")).toBeTruthy();
  });

  it("confirms then closes, and cancels", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ConfirmPopup {...baseProps} isOpen onConfirm={onConfirm} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm.mock.invocationCallOrder[0]).toBeLessThan(onCancel.mock.invocationCallOrder[0]);

    fireEvent.click(screen.getByText("Keep"));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});

const QUESTION = { title: "Delete everything?", description: "This cannot be undone.", confirmText: "Delete", cancelText: "Keep" };

/** Something that asks before it acts, as every user of the question does: its answer handlers are made again at each render. */
function Asker({ onConfirm }: Readonly<{ onConfirm: () => void }>) {
  const [isAsking, setIsAsking] = useState(false);
  const [renders, setRenders] = useState(0);
  return (
    <>
      <button type="button" onClick={() => setIsAsking(true)}>Delete all</button>
      <button type="button" onClick={() => setRenders(renders + 1)}>Again {renders}</button>
      <ConfirmPopup {...QUESTION} isOpen={isAsking} onConfirm={onConfirm} onCancel={() => setIsAsking(false)} />
    </>
  );
}

describe("the question asked before something is taken away", () => {
  it("opens over the page as a modal dialog, once, however often what asks is drawn again", () => {
    // What a browser does when a dialog is shown as a modal one, as much of it as is read here.
    const showModal = vi.fn(function open(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.showModal = showModal;
    render(<Asker onConfirm={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete all" }));
    const dialog = screen.getByRole("dialog", { name: "Delete everything?" });
    expect(dialog.tagName).toBe("DIALOG");
    expect(showModal).toHaveBeenCalledTimes(1);
    // The page behind is out of reach: nothing of it is a button of the question.
    expect(dialog.querySelectorAll("button")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: /^Again/, hidden: true }));
    expect(showModal).toHaveBeenCalledTimes(1);
  });

  it("is left with Escape or a press beside it, and gives the focus back to what asked", () => {
    const onConfirm = vi.fn();
    render(<Asker onConfirm={onConfirm} />);
    const opener = screen.getByRole("button", { name: "Delete all" });

    opener.focus();
    fireEvent.click(opener);
    const asked = screen.getByRole("dialog", { name: "Delete everything?" });
    // Escape is told to the dialog by the browser, as a cancel.
    fireEvent(asked, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);

    fireEvent.click(opener);
    const again = screen.getByRole("dialog", { name: "Delete everything?" });
    fireEvent.pointerDown(again);
    fireEvent.click(again);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("does what was asked and then closes; a press inside it is no press beside it", () => {
    const onConfirm = vi.fn();
    render(<Asker onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete all" }));
    fireEvent.pointerDown(screen.getByText("This cannot be undone."));
    fireEvent.click(screen.getByText("This cannot be undone."));
    expect(screen.getByRole("dialog", { name: "Delete everything?" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
