// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SelectionDialog } from "@/shared/ui/selection-dialog";
import { LanguageSelector } from "@/features/language-selector";
import { ThemeSelector } from "@/features/theme-selector";

beforeEach(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
});

it("offers a localized heading and close action with language codes and a current-choice marker", () => {
  const onClose = vi.fn();
  const options = [{ id: "en", label: "Inglês", prefix: "EN" }, { id: "pt", label: "Português", prefix: "PT" }];
  render(<SelectionDialog title="Idioma" closeLabel="Fechar" options={options} selectedId="pt" onSelect={vi.fn()} onClose={onClose} />);
  const dialog = screen.getByRole("dialog", { name: "Idioma" });
  expect(within(dialog).getByRole("heading", { name: "Idioma" })).toBeTruthy();
  expect(within(dialog).getByText("EN")).toBeTruthy();
  const selected = within(dialog).getByRole("button", { name: "Português" });
  expect(selected.getAttribute("aria-current")).toBe("true");
  expect(selected.querySelector("svg")).not.toBeNull();
  fireEvent.click(within(dialog).getByRole("button", { name: "Fechar" }));
  expect(onClose).toHaveBeenCalledOnce();
});

it("opens the language modal on a 768px screen", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: 768 <= Number(query.match(/max-width:\s*(\d+)/)?.[1] ?? 0),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  render(<LanguageSelector languages={["en", "pt"]} value="pt"
    getLabel={lang => lang === "pt" ? "Português" : "Inglês"} onChange={vi.fn()} dialogTitle="Idioma" closeLabel="Fechar" />);
  fireEvent.click(screen.getByRole("button", { name: "Language" }));
  expect(screen.getByRole("dialog", { name: "Idioma" })).toBeTruthy();
});

it("returns focus to the invoker when pointer activation did not focus its button", () => {
  vi.stubGlobal("matchMedia", (media: string) => ({ media, matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  render(<><button type="button">Previous control</button>
    <ThemeSelector layouts={[{ id: "light", name: "Light" }, { id: "dark", name: "Dark" }]} value="light" onChange={vi.fn()} dialogTitle="Theme" />
  </>);
  screen.getByRole("button", { name: "Previous control" }).focus();
  const trigger = screen.getByRole("button", { name: "Theme selector" });
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(document.activeElement).toBe(trigger);
});
it("opens in the native modal layer and closes it on unmount", () => {
  const showModal = vi.fn(function(this: HTMLDialogElement) { this.setAttribute("open", ""); });
  const close = vi.fn(function(this: HTMLDialogElement) { this.removeAttribute("open"); });
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value: showModal },
    close: { configurable: true, value: close },
  });
  const { unmount } = render(<SelectionDialog title="Theme" options={[]} selectedId="" onSelect={vi.fn()} onClose={vi.fn()} />);
  expect(showModal).toHaveBeenCalledOnce();
  unmount();
  expect(close).toHaveBeenCalledOnce();
});
