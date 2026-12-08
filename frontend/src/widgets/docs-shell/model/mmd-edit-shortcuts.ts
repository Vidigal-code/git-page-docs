/** What a key press does to a diagram that is being edited. */
export type EditShortcut = "undo" | "redo" | "duplicate" | "remove" | "deselect";

/** The part of a keyboard event the shortcuts are read from. */
export interface KeyPress {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}

/** Shortcuts pressed with Ctrl or ⌘, by their letter. */
const COMMAND_SHORTCUTS: Readonly<Record<string, EditShortcut>> = { z: "undo", y: "redo", d: "duplicate" };
/** Shortcuts pressed on their own. */
const PLAIN_SHORTCUTS: Readonly<Record<string, EditShortcut>> = { Delete: "remove", Backspace: "remove", Escape: "deselect" };

/** The shortcut of a key press, or `undefined` when the key is left to the viewport. */
export function editShortcutFor(press: KeyPress): EditShortcut | undefined {
  if (!press.ctrlKey && !press.metaKey) return PLAIN_SHORTCUTS[press.key];
  const shortcut = COMMAND_SHORTCUTS[press.key.toLowerCase()];
  return shortcut === "undo" && press.shiftKey ? "redo" : shortcut;
}
