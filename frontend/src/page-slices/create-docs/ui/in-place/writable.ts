/** What an element says of itself while it is written. */
const WRITING_ATTRIBUTES = ["contenteditable", "role", "aria-multiline", "aria-label", "data-hint", "data-writing", "data-empty"] as const;

export interface WritableOptions {
  /** What is written, for who does not see it. */
  label: string;
  /** What an element with nothing in it shows, for something to be written there. */
  hint?: string;
  /** Whether it may have more than one line. */
  isMultiline?: boolean;
}

/** Marks an element of the page as the one that is written now, for its look and for who does not see it. */
export function markWritten(element: HTMLElement, label: string): void {
  element.setAttribute("aria-label", label);
  element.dataset.writing = "";
}

/** Lets the browser write in an element of the page: letters alone, where it knows how to keep them so. */
export function makeWritable(element: HTMLElement, { label, hint, isMultiline = false }: WritableOptions): void {
  markWritten(element, label);
  element.setAttribute("contenteditable", "plaintext-only");
  if (element.contentEditable !== "plaintext-only" && !element.isContentEditable) element.setAttribute("contenteditable", "true");
  element.setAttribute("role", "textbox");
  if (isMultiline) element.setAttribute("aria-multiline", "true");
  if (hint !== undefined) element.dataset.hint = hint;
}

/** Leaves an element as the page has it for its reader. */
export function leaveWritten(element: HTMLElement): void {
  for (const name of WRITING_ATTRIBUTES) element.removeAttribute(name);
}
