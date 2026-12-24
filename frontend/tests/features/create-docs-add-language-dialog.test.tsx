// @vitest-environment jsdom
import { cleanup, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts, problemText } from "@/page-slices/create-docs/content";
import { StudioError } from "@/page-slices/create-docs/model/project";
import type { AddableType } from "@/page-slices/create-docs/model/containers";
import { AddDialog } from "@/page-slices/create-docs/ui/add-dialog";
import { openLanguage } from "@/page-slices/create-docs/ui/browser";
import { useSpokenLanguage } from "@/page-slices/create-docs/ui/use-spoken-language";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("a language that is asked for", () => {
  const ask = (language: string, onCreate: (type: AddableType, title: string) => void = vi.fn()) => {
    const texts = getStudioTexts(language);
    render(<AddDialog texts={texts} language={language} onCreate={onCreate} onCancel={vi.fn()} />);
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByRole("combobox", { name: texts.type }), { target: { value: "language" } });
    return { texts, dialog, code: within(dialog).getByRole<HTMLInputElement>("combobox", { name: texts.languageCode }) };
  };

  it("is written by its code, with the usual ones to choose from, each by its name", () => {
    const { texts, code } = ask("pt");
    const offered = [...(code.list?.options ?? [])].map(({ value, label }) => [value, label]);
    expect(offered).toContainEqual(["fr", "Francês"]);
    expect(offered).toContainEqual(["ja", "Japonês"]);
    expect(offered.map(([value]) => value)).not.toContain("id");
    expect(screen.getByText(texts.languageHint)).toBeTruthy();
  });

  it("is created by the code that was written", () => {
    const onCreate = vi.fn();
    const { texts, dialog, code } = ask("en", onCreate);
    fireEvent.change(code, { target: { value: " fr " } });
    fireEvent.click(within(dialog).getByRole("button", { name: texts.create }));
    expect(onCreate).toHaveBeenCalledWith("language", "fr");
  });

  it("is told why it cannot be, in the dialog and in the language of who asks", () => {
    const { texts, dialog, code } = ask("es", () => { throw new StudioError("languageExists", "pt"); });
    fireEvent.change(code, { target: { value: "pt" } });
    fireEvent.click(within(dialog).getByRole("button", { name: texts.create }));
    expect(within(dialog).getByRole("alert").textContent).toBe(problemText(texts, new StudioError("languageExists", "pt")));
    expect(texts.problems.languageExists).toContain("{detail}");
  });

  it("is only asked for as one: a container is still asked for by its title", () => {
    const { texts, dialog } = ask("en");
    fireEvent.change(within(dialog).getByRole("combobox", { name: texts.type }), { target: { value: "md" } });
    expect(within(dialog).getByRole<HTMLInputElement>("textbox", { name: texts.name }).list).toBeNull();
    expect(screen.queryByText(texts.languageHint)).toBeNull();
  });
});

describe("the language the studio speaks", () => {
  const speak = (first: string) => {
    const { result, rerender } = renderHook(({ language }) => useSpokenLanguage(language), { initialProps: { language: first } });
    return (language: string): string => {
      rerender({ language });
      return result.current;
    };
  };

  it("is the one of the documentation it shows", () => {
    const spoken = speak("en");
    expect([spoken("pt"), spoken("es"), spoken("en")]).toEqual(["pt", "es", "en"]);
  });

  it("stays the one it spoke while the documentation is shown in one it has no texts in", () => {
    const spoken = speak("pt");
    expect([spoken("fr"), spoken("ja"), spoken("es"), spoken("fr")]).toEqual(["pt", "pt", "es", "es"]);
  });

  it("is English when the first it is asked for is one it does not speak", () => {
    expect(speak("fr")("fr")).toBe("en");
  });

  it("is the same whatever the country", () => {
    expect(getStudioTexts("pt-BR")).toBe(getStudioTexts("pt"));
    expect(speak("en")("es-MX")).toBe("es");
  });
});

describe("the documentation in another language", () => {
  it("is shown at the page that was being read", () => {
    window.history.replaceState(null, "", "/create-docs/?theme=nord-dark&menu=pt&lang=pt&id=12#a-heading");
    openLanguage("fr");
    expect(`${window.location.pathname}${window.location.search}`).toBe("/create-docs/?theme=nord-dark&menu=fr&lang=fr&id=12");
  });
});
