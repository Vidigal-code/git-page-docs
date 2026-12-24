import type { TextMark } from "../../model/in-place/text-runs";

/** What the keys of a text ask for, and what a browser asks besides them. */
export interface TextCommands {
  /** Keeps how the text is before letters come to it. `how` is what the browser calls the way they come. */
  type: (how: string, at: number) => void;
  /** Starts another text after the caret. */
  breakText: () => void;
  breakLine: () => void;
  /** Deletes over the edge of the text, into the one beside it. Whether there is nothing more to be deleted. */
  deleteOver: (step: 1 | -1) => boolean;
  /** Deletes what has no letters. Whether the text is such. */
  deleteWhole: () => boolean;
  /** Brings letters in. */
  paste: (text: string) => void;
  mark: (mark: TextMark) => void;
  undo: () => void;
  redo: () => void;
  /** Goes on to the cell of a table beside this one. Whether there is one. */
  goToCell: (step: 1 | -1) => boolean;
  /** Goes on to the text beside this one, when a key takes the caret out of it. Whether it does. */
  goBeside: (key: string) => boolean;
  end: () => void;
}

/** The keys that mark what is chosen, with Control or Command. */
const MARK_KEYS: Readonly<Record<string, TextMark>> = { b: "strong", i: "em" };
/** What a browser is asked to do to a text that is done here instead. */
const FORMATTING = /^(?:format|insertOrderedList|insertUnorderedList|insertHorizontalRule|insertLink)/;

/** What a browser asks for that is done here. */
function askedBy(inputType: string, commands: TextCommands): (() => unknown) | undefined {
  const acts: Readonly<Record<string, () => unknown>> = {
    // A keyboard on the screen may ask for a new text without saying which key it is; where letters alone are written, a browser calls it a break of line.
    insertParagraph: commands.breakText,
    insertLineBreak: commands.breakText,
    historyUndo: commands.undo,
    historyRedo: commands.redo,
    // What is brought in is heard where it is pasted.
    insertFromPaste: () => undefined,
    insertFromDrop: () => undefined,
  };
  return Object.hasOwn(acts, inputType) ? acts[inputType] : undefined;
}

function onBeforeInput(event: InputEvent, commands: TextCommands): void {
  const { inputType } = event;
  const act = askedBy(inputType, commands);
  const isDeleted = (): boolean => inputType.startsWith("deleteContent") && commands.deleteOver(inputType.endsWith("Backward") ? -1 : 1);
  if (act || FORMATTING.test(inputType) || isDeleted()) event.preventDefault();
  else commands.type(inputType, event.timeStamp);
  act?.();
}

/** What a key asks for with Control or Command. Whether it asks for something. */
function onCommand({ key, shiftKey, altKey }: KeyboardEvent, commands: TextCommands): boolean {
  const letter = key.toLowerCase();
  if (altKey) return false;
  if (letter === "z" && !shiftKey) commands.undo();
  else if (letter === "z" || letter === "y") commands.redo();
  else if (Object.hasOwn(MARK_KEYS, letter)) commands.mark(MARK_KEYS[letter]);
  else return false;
  return true;
}

/** What a key asks for by itself. Whether it asks for something. */
function onPlainKey({ key, shiftKey }: KeyboardEvent, commands: TextCommands): boolean {
  if (key === "Escape") commands.end();
  else if (key === "Enter" && shiftKey) commands.breakLine();
  else if (key === "Enter") commands.breakText();
  else if (key === "Delete" || key === "Backspace") return commands.deleteWhole();
  else if (key === "Tab") return commands.goToCell(shiftKey ? -1 : 1);
  else return !shiftKey && commands.goBeside(key);
  return true;
}

function onKeyDown(event: KeyboardEvent, commands: TextCommands): void {
  // What is being composed, as an accent is, has the keys for itself.
  if (event.isComposing) return;
  const isDone = event.ctrlKey || event.metaKey ? onCommand(event, commands) : onPlainKey(event, commands);
  if (!isDone) return;
  event.preventDefault();
  event.stopPropagation();
}

/** Hears what a text is asked for while it is written, until the signal says it is not any more. */
export function hearKeys(element: HTMLElement, commands: TextCommands, signal: AbortSignal): void {
  element.addEventListener("beforeinput", event => onBeforeInput(event, commands), { signal });
  element.addEventListener("keydown", event => onKeyDown(event, commands), { signal });
  element.addEventListener("paste", (event) => {
    event.preventDefault();
    const lines = (event.clipboardData?.getData("text/plain") ?? "").split(/\r\n|[\r\n]/);
    // The lines left empty at its end are of the program it was copied from.
    const text = lines.slice(0, lines.findLastIndex(Boolean) + 1).join("\n");
    if (text) commands.paste(text);
  }, { signal });
  element.addEventListener("drop", event => event.preventDefault(), { signal });
}
