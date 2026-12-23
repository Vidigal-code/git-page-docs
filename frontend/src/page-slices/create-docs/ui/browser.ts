/** How long the address of a file that was handed to the browser is kept, for the browser to finish saving it. */
const DOWNLOAD_RELEASE_MS = 30_000;

/**
 * Shows a page of the documentation: the address of the studio names the page,
 * and the documentation follows its address. What else the address says, its
 * language and its theme among them, stays.
 */
export function openPage(id: number, language: string): void {
  const address = new URL(window.location.href);
  address.searchParams.set("menu", language);
  address.searchParams.set("id", String(id));
  window.history.pushState(null, "", address);
}

/** Hands a file to the browser, to be saved under a name. */
export function download(file: Blob, name: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), DOWNLOAD_RELEASE_MS);
}

/**
 * Whether a press is the second one of a double press, or a later one. What
 * the first did may have put something else under the pointer by then. A key
 * has no count.
 */
export const isRepeatedPress = ({ detail }: Pick<UIEvent, "detail">): boolean => detail > 1;

/** Whether a press was made with a key, which presses no point of the page. */
export const isKeyPress = ({ detail }: Pick<UIEvent, "detail">): boolean => detail === 0;

/** Whether a key was pressed where a text is written. */
export function isTypingIn(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}
