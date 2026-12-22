/** What a keystroke asks the studio for. */
export type StudioCommand = "undo" | "redo" | "save" | "import" | "export" | "search";

/** The keys of each command, as a button says them and as assistive technology reads them. */
export const SHORTCUTS: Readonly<Record<StudioCommand, { label: string; aria: string }>> = {
  undo: { label: "Ctrl+Z", aria: "Control+Z Meta+Z" },
  redo: { label: "Ctrl+Y", aria: "Control+Y Control+Shift+Z Meta+Shift+Z" },
  save: { label: "Ctrl+S", aria: "Control+S Meta+S" },
  import: { label: "Ctrl+O", aria: "Control+O Meta+O" },
  export: { label: "Ctrl+E", aria: "Control+E Meta+E" },
  search: { label: "/", aria: "/" },
};

export interface Keystroke {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

type KeyCommands = Readonly<Record<string, StudioCommand>>;

/** What Control or Command asks for with a key, wherever the keystroke is made. */
const EVERYWHERE: KeyCommands = { s: "save", o: "import", e: "export" };
/** What they ask for where no text is being typed: a field undoes and redoes what was typed in it. */
const OUTSIDE_TEXT: KeyCommands = { z: "undo", y: "redo" };
const OUTSIDE_TEXT_WITH_SHIFT: KeyCommands = { z: "redo" };
const SEARCH_KEY = "/";

const commandIn = (commands: KeyCommands, key: string): StudioCommand | null => (Object.hasOwn(commands, key) ? commands[key] : null);

/** The command Control or Command asks for with a key. */
function modifiedCommand(key: string, isShifted: boolean, isTyping: boolean): StudioCommand | null {
  const everywhere = isShifted ? null : commandIn(EVERYWHERE, key);
  if (everywhere || isTyping) return everywhere;
  return commandIn(isShifted ? OUTSIDE_TEXT_WITH_SHIFT : OUTSIDE_TEXT, key);
}

/**
 * The command a keystroke asks for. While a text is being typed, the keys a
 * field has a use of its own for (undoing what was typed, a slash) are left to
 * the field.
 */
export function commandOf(event: Keystroke, isTyping: boolean): StudioCommand | null {
  if (event.altKey) return null;
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey) return modifiedCommand(key, event.shiftKey, isTyping);
  return !isTyping && key === SEARCH_KEY ? "search" : null;
}
