import type { ThemeMode } from "@/entities/docs";
import { LANGUAGE_URL_PARAM, MENU_URL_PARAM, PAGE_URL_PARAM, THEME_MODE_URL_PARAM, THEME_URL_PARAM } from "@/shared/config/constants";
import { replaceAddress } from "@/shared/lib/replace-address";

/** How long the address of a file that was handed to the browser is kept, for the browser to finish saving it. */
const DOWNLOAD_RELEASE_MS = 30_000;

/**
 * Shows a page of the documentation: the address of the studio names the page,
 * and the documentation follows its address. What else the address says, its
 * language and its theme among them, stays.
 */
export function openPage(id: number, language: string): void {
  const address = new URL(window.location.href);
  address.searchParams.set(MENU_URL_PARAM, language);
  address.searchParams.set(PAGE_URL_PARAM, String(id));
  window.history.pushState(null, "", address);
}

/** Shows the documentation in a language, at the page that is being read. */
export function openLanguage(language: string): void {
  const address = new URL(window.location.href);
  address.searchParams.set(MENU_URL_PARAM, language);
  address.searchParams.set(LANGUAGE_URL_PARAM, language);
  address.hash = "";
  window.history.pushState(null, "", address);
}

/** Shows the documentation with a theme, as if its reader had chosen it: the address names the theme and its mode. */
export function openTheme(id: string, mode: ThemeMode): void {
  const address = new URL(window.location.href);
  address.searchParams.set(THEME_URL_PARAM, id);
  address.searchParams.set(THEME_MODE_URL_PARAM, mode);
  replaceAddress(address);
}

/** Takes from the address what it says of the documentation, as on a first visit in a language, and answers what it asks for from then on. */
export function clearAddress(language: string): string {
  const address = new URL(window.location.href);
  address.search = new URLSearchParams({ [LANGUAGE_URL_PARAM]: language }).toString();
  address.hash = "";
  replaceAddress(address);
  return address.searchParams.toString();
}

/** The theme the address says the page is drawn with; null while it says none. */
export const shownTheme = (): string | null => new URL(window.location.href).searchParams.get(THEME_URL_PARAM);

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

/** The kinds of a field no text is written in: a switch, a slider, a color. */
const WITHOUT_TEXT: ReadonlySet<string> = new Set(["button", "checkbox", "color", "file", "image", "radio", "range", "reset", "submit"]);

/** Whether a key was pressed where a text is written, or where letters choose something from a list. */
export function isTypingIn(target: EventTarget | null): boolean {
  if (target instanceof HTMLInputElement) return !WITHOUT_TEXT.has(target.type);
  return target instanceof HTMLElement && (target.isContentEditable || ["TEXTAREA", "SELECT"].includes(target.tagName));
}
