import { describe, expect, it } from "vitest";
import { editShortcutFor } from "@/widgets/docs-shell/model/mmd-edit-shortcuts";

const PLAIN = { ctrlKey: false, metaKey: false, shiftKey: false };

describe("editShortcutFor", () => {
  it.each([
    [{ ...PLAIN, key: "z", ctrlKey: true }, "undo"],
    [{ ...PLAIN, key: "Z", metaKey: true }, "undo"],
    [{ ...PLAIN, key: "Z", ctrlKey: true, shiftKey: true }, "redo"],
    [{ ...PLAIN, key: "y", ctrlKey: true }, "redo"],
    [{ ...PLAIN, key: "d", ctrlKey: true }, "duplicate"],
    [{ ...PLAIN, key: "Delete" }, "remove"],
    [{ ...PLAIN, key: "Backspace" }, "remove"],
    [{ ...PLAIN, key: "Escape" }, "deselect"],
  ] as const)("reads %o as %s", (press, shortcut) => {
    expect(editShortcutFor(press)).toBe(shortcut);
  });

  it.each([
    { ...PLAIN, key: "z" },
    { ...PLAIN, key: "d" },
    { ...PLAIN, key: "Delete", ctrlKey: true },
    { ...PLAIN, key: "ArrowLeft" },
  ])("leaves %o to the viewport", (press) => {
    expect(editShortcutFor(press)).toBeUndefined();
  });
});
