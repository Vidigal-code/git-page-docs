// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import type { Choice } from "@/page-slices/create-docs/model/form";
import type { ButtonTarget } from "@/page-slices/create-docs/model/in-place/page-buttons";
import { ButtonTargetRows } from "@/page-slices/create-docs/ui/in-place/button-target-rows";

const TEXTS = getStudioTexts("en");
const WORDS = TEXTS.inPlace;
/** The page being read is the first. */
const PAGES: readonly Choice[] = [{ id: "1", label: "Start" }, { id: "2", label: "Guide" }, { id: "3", label: "Video" }];
const HEADINGS: Readonly<Record<number, readonly Choice[]>> = {
  1: [{ id: "first-steps", label: "First steps" }, { id: "next", label: "Next" }],
  2: [{ id: "set-up", label: "Set up" }],
};
const pagesOf = (): readonly Choice[] => PAGES;
const headingsOf = (page: number): readonly Choice[] => HEADINGS[page] ?? [];

function setup(first: ButtonTarget, page = 1) {
  const onWrite = vi.fn();
  const onRefuse = vi.fn();
  const destinations = { page, pagesOf, headingsOf };
  function Rows() {
    const [target, setTarget] = useState(first);
    return <ButtonTargetRows target={target} destinations={destinations} texts={TEXTS} onRefuse={onRefuse} onWrite={(next) => { onWrite(next); setTarget(next); }} />;
  }
  render(<Rows />);
  const select = (name: string): HTMLSelectElement => screen.getByRole<HTMLSelectElement>("combobox", { name });
  const optionsOf = (name: string): string[] => within(select(name)).getAllByRole("option").map(option => option.textContent ?? "");
  const choose = (name: string, value: string): void => { fireEvent.change(select(name), { target: { value } }); };
  const type = (value: string): void => {
    const field = screen.getByRole("textbox", { name: WORDS.address });
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value } });
    fireEvent.keyDown(field, { key: "Enter" });
  };
  return { onWrite, onRefuse, select, optionsOf, choose, type };
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", (media: string) => ({ matches: false, media, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("where a button of a container leads", () => {
  it("is a page, at its start or at one of its headings, and another page has headings of its own", () => {
    const { onWrite, optionsOf, choose } = setup({ open: "direct", route: 1 });
    expect(optionsOf(WORDS.buttonPage)).toEqual(["Start", "Guide", "Video"]);
    choose(WORDS.buttonHeading, "next");
    expect(onWrite).toHaveBeenLastCalledWith({ open: "direct", route: 1, anchor: "next" });
    choose(WORDS.buttonPage, "2");
    expect(onWrite).toHaveBeenLastCalledWith({ open: "direct", route: 2 });
    expect(optionsOf(WORDS.buttonHeading)).toEqual([WORDS.startOfPage, "Set up"]);
    choose(WORDS.buttonPage, "3");
    expect(screen.queryByRole("combobox", { name: WORDS.buttonHeading }), "a page that is no document has no headings").toBeNull();
  });

  it("is a point of the page being read, the first one until another is chosen", () => {
    const { onWrite, optionsOf, choose } = setup({ open: "newTab", route: 2 });
    choose(WORDS.leadsTo, "heading");
    expect(onWrite).toHaveBeenLastCalledWith({ open: "direct", anchor: "first-steps" });
    expect(optionsOf(WORDS.buttonHeading)).toEqual(["First steps", "Next"]);
    expect(optionsOf(WORDS.opens)).toEqual([WORDS.opensAs.direct, WORDS.opensAs.newTab]);
  });

  it("is no point of a page that has none", () => {
    const { optionsOf } = setup({ open: "direct", route: 1 }, 3);
    expect(optionsOf(WORDS.leadsTo)).toEqual([WORDS.leads.page, WORDS.leads.address]);
  });

  it("is an address once it is written, which opens in another tab until something else is chosen", () => {
    const { onWrite, optionsOf, choose, type } = setup({ open: "direct", route: 1 });
    choose(WORDS.leadsTo, "address");
    expect(onWrite, "a button with no address is not on the page").not.toHaveBeenCalled();
    expect(screen.queryByRole("combobox", { name: WORDS.opens })).toBeNull();
    type("  https://example.com/guide ");
    expect(onWrite).toHaveBeenLastCalledWith({ open: "newTab", url: "https://example.com/guide" });
    expect(optionsOf(WORDS.opens)).toEqual([WORDS.opensAs.newTab, WORDS.opensAs.sameTab, WORDS.opensAs.inPage]);
    choose(WORDS.opens, "inPage");
    type("https://example.com/other");
    expect(onWrite).toHaveBeenLastCalledWith({ open: "inPage", url: "https://example.com/other" });
  });

  it.each(["javascript:alert(1)", "   "])("is never an address no button opens: %j", (address) => {
    const { onWrite, onRefuse, type } = setup({ open: "newTab", url: "https://example.com" });
    type(address);
    expect(onRefuse).toHaveBeenCalledExactlyOnceWith(address.trim());
    expect(onWrite).not.toHaveBeenCalled();
  });

  it("opens as its file says, even in a way that is not offered", () => {
    const { select, optionsOf } = setup({ open: "sameTab", route: 2 });
    expect(select(WORDS.opens).value).toBe("sameTab");
    expect(optionsOf(WORDS.opens)).toEqual([WORDS.opensAs.sameTab, WORDS.opensAs.direct, WORDS.opensAs.newTab]);
  });
});
