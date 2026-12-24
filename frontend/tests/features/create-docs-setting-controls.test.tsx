// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import type { PageSetting } from "@/page-slices/create-docs/model/in-place/page-settings";
import { AlignButtons, LiveInput, ReachButtons, SettingRow, SwitchRow, TagChips } from "@/page-slices/create-docs/ui/in-place/setting-controls";

const TEXTS = getStudioTexts("en");
const WORDS = TEXTS.inPlace;

beforeEach(() => {
  vi.stubGlobal("matchMedia", (media: string) => ({ matches: false, media, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the side something stands at", () => {
  it("is one of three buttons, the one it stands at pressed", () => {
    const onChoose = vi.fn();
    render(<AlignButtons label="Alignment" texts={TEXTS} value="center" onChoose={onChoose} />);
    const group = screen.getByRole("group", { name: "Alignment" });
    expect(within(group).getAllByRole("button").map(button => [button.getAttribute("aria-label"), button.getAttribute("aria-pressed")]))
      .toEqual([["Alignment: Left", "false"], ["Alignment: Center", "true"], ["Alignment: Right", "false"]]);
    fireEvent.click(within(group).getByRole("button", { name: "Alignment: Right" }));
    expect(onChoose).toHaveBeenCalledWith("right");
  });

  it("is above the text for what stands beside it at neither side", () => {
    render(<AlignButtons label="Position" texts={TEXTS} value="left" isPlace onChoose={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Position: Above the text" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Position: Center" })).toBeNull();
  });

  it("is not chosen for what has no side", () => {
    render(<AlignButtons label="Alignment" texts={TEXTS} value="left" isDisabled onChoose={vi.fn()} />);
    expect(screen.getAllByRole<HTMLButtonElement>("button").every(button => button.matches(":disabled"))).toBe(true);
  });
});

describe("a field the page follows", () => {
  const setup = () => {
    const onDraft = vi.fn();
    const onWrite = vi.fn();
    const onOuterKey = vi.fn();
    function Panel() {
      const [value, setValue] = useState("Before");
      return (
        // It stands for the panel, which hears the keys the field leaves.
        <div onKeyDown={onOuterKey}>
          <LiveInput label="Title" value={value} onDraft={onDraft} onWrite={(written) => { onWrite(written); setValue(written); }} />
          <button type="button" onClick={() => setValue("From outside")}>Change</button>
        </div>
      );
    }
    render(<Panel />);
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Title" });
    const type = (value: string): void => {
      fireEvent.focus(field);
      fireEvent.change(field, { target: { value } });
    };
    return { field, type, onDraft, onWrite, onOuterKey };
  };

  it("draws each letter and is one change once it is left", () => {
    const { field, type, onDraft, onWrite } = setup();
    type("After");
    type("After all");
    expect(onDraft.mock.calls).toEqual([["After"], ["After all"]]);
    expect(onWrite).not.toHaveBeenCalled();
    fireEvent.blur(field);
    expect(onWrite.mock.calls).toEqual([["After all"]]);
  });

  it("is written with Enter, and not once more as it is left", () => {
    const { field, type, onWrite } = setup();
    type("After");
    fireEvent.keyDown(field, { key: "Enter" });
    fireEvent.blur(field);
    expect(onWrite.mock.calls).toEqual([["After"]]);
  });

  it("goes back to what it said with Escape, which closes the panel only once nothing is being written", () => {
    const { field, type, onDraft, onWrite, onOuterKey } = setup();
    type("After");
    fireEvent.keyDown(field, { key: "Escape" });
    expect(field.value).toBe("Before");
    expect(onDraft).toHaveBeenLastCalledWith(null);
    expect(onWrite).not.toHaveBeenCalled();
    expect(onOuterKey).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: "Escape" });
    expect(onOuterKey).toHaveBeenCalledTimes(1);
  });

  it("is no change when it is left as it was", () => {
    const { field, type, onDraft, onWrite } = setup();
    type("After");
    type("Before");
    fireEvent.blur(field);
    expect(onWrite).not.toHaveBeenCalled();
    expect(onDraft).toHaveBeenLastCalledWith(null);
  });

  it("follows what changes it elsewhere, but not while it is being written", () => {
    const { field, type } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(field.value).toBe("From outside");
    type("Mine");
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(field.value).toBe("Mine");
  });
});

describe("a setting of a part", () => {
  const row = (setting: Omit<PageSetting, "reach" | "reaches">, drawnAt?: number) => {
    const onSet = vi.fn();
    const onDraft = vi.fn();
    render(<ul><SettingRow setting={{ ...setting, reach: "page", reaches: ["page"] }} texts={TEXTS} onSet={onSet} onDraft={onDraft} measure={() => drawnAt} /></ul>);
    return { onSet, onDraft };
  };

  it("that is on or off is a switch with its name", () => {
    const { onSet } = row({ id: "visible", kind: "switch", value: true });
    const shown = screen.getByRole<HTMLInputElement>("switch", { name: WORDS.settings.visible });
    expect(shown.checked).toBe(true);
    fireEvent.click(shown);
    expect(onSet).toHaveBeenCalledWith(false);
  });

  it("with a few values is chosen from them, each by its name", () => {
    const { onSet } = row({ id: "display", kind: "choice", value: "icon", choices: ["icon", "text"] });
    const list = screen.getByRole<HTMLSelectElement>("combobox", { name: WORDS.settings.display });
    expect([...list.options].map(option => option.text)).toEqual([WORDS.choices.icon, WORDS.choices.text]);
    fireEvent.change(list, { target: { value: "text" } });
    expect(onSet).toHaveBeenCalledWith("text");
  });

  it("that is a size is moved inside its limits: the page follows it, and it is one change once it is let go", () => {
    const { onSet, onDraft } = row({ id: "iconSize", kind: "size", value: "20px" });
    const range = screen.getByRole<HTMLInputElement>("slider", { name: `${TEXTS.adjust}: ${WORDS.settings.iconSize}` });
    expect([range.min, range.max, range.value]).toEqual(["12", "28", "20"]);
    fireEvent.change(range, { target: { value: "22" } });
    fireEvent.change(range, { target: { value: "24" } });
    expect(onDraft.mock.calls).toEqual([["22px"], ["24px"]]);
    expect(screen.getByText("24px")).toBeTruthy();
    expect(onSet).not.toHaveBeenCalled();
    fireEvent.pointerUp(range);
    fireEvent.blur(range);
    expect(onSet.mock.calls).toEqual([["24px"]]);
  });

  it("that is a number has the limits of its place", () => {
    const { onSet } = row({ id: "columns", kind: "number", value: 2 });
    const range = screen.getByRole<HTMLInputElement>("slider", { name: `${TEXTS.adjust}: ${WORDS.settings.columns}` });
    expect(Number(range.max)).toBeLessThanOrEqual(6);
    fireEvent.change(range, { target: { value: "3" } });
    fireEvent.keyUp(range, { key: "ArrowRight" });
    expect(onSet).toHaveBeenCalledWith(3);
  });

  it("that nobody says is automatic, and is moved from where the page draws it", () => {
    const { onSet } = row({ id: "height", kind: "number", value: undefined, isAutomatic: true }, 640);
    const range = screen.getByRole<HTMLInputElement>("slider", { name: `${TEXTS.adjust}: ${WORDS.settings.height}` });
    expect(range.value).toBe("640");
    expect(screen.getByText(WORDS.choices.auto)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.change(range, { target: { value: "700" } });
    fireEvent.pointerUp(range);
    expect(onSet).toHaveBeenCalledWith(700);
  });

  it("that is automatic follows the page, which draws it at another height once something else is changed", () => {
    let drawnAt = 640;
    const height: PageSetting = { id: "height", kind: "number", value: undefined, isAutomatic: true, reach: "page", reaches: ["page"] };
    const control = () => <ul><SettingRow setting={height} texts={TEXTS} onSet={vi.fn()} onDraft={vi.fn()} measure={() => drawnAt} /></ul>;
    const { rerender } = render(control());
    drawnAt = 480;
    rerender(control());
    expect(screen.getByRole<HTMLInputElement>("slider").value).toBe("480");
  });

  it("that may be automatic goes back to it", () => {
    const { onSet } = row({ id: "height", kind: "number", value: 900, isAutomatic: true }, 640);
    fireEvent.click(screen.getByRole("button", { name: `${WORDS.settings.height}: ${WORDS.choices.auto}` }));
    expect(onSet).toHaveBeenCalledWith(null);
  });

  it("that is a text is written in a field of its own row", () => {
    const { onSet, onDraft } = row({ id: "text", kind: "text", value: "Title" });
    const field = screen.getByRole("textbox", { name: WORDS.settings.text });
    fireEvent.change(field, { target: { value: "Another" } });
    fireEvent.blur(field);
    expect(onDraft).toHaveBeenCalledWith("Another");
    expect(onSet).toHaveBeenCalledWith("Another");
    expect(field.closest("li")?.dataset.wide).toBe("true");
  });
});

describe("the tags of a guide", () => {
  it("are turned on and off, each with how many of it the text has", () => {
    const onToggle = vi.fn();
    render(<TagChips texts={TEXTS} onToggle={onToggle} tags={[{ tag: "h2", count: 3, isTaken: true }, { tag: "strong", count: 0, isTaken: false }]} />);
    const [taken, left] = within(screen.getByRole("group", { name: WORDS.settings.headings })).getAllByRole("button");
    expect([taken.getAttribute("aria-label"), taken.getAttribute("aria-pressed"), taken.dataset.none]).toEqual(["h2: 3 in the text", "true", undefined]);
    expect([left.getAttribute("aria-label"), left.getAttribute("aria-pressed"), left.dataset.none]).toEqual(["strong: 0 in the text", "false", "true"]);
    fireEvent.click(taken);
    fireEvent.click(left);
    expect(onToggle.mock.calls).toEqual([["h2", false], ["strong", true]]);
  });
});

describe("what is turned on for a page or for all of them", () => {
  it("says which it is, and changes with a press", () => {
    const onChange = vi.fn();
    render(<ReachButtons texts={TEXTS} isEveryPage={false} onChange={onChange} />);
    expect(screen.getByRole("button", { name: WORDS.thisPage }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: WORDS.everyPage }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("is a switch with its name, which may not be turned", () => {
    const onChange = vi.fn();
    render(<ul><SwitchRow label="Title" isOn isDisabled onChange={onChange} /><SwitchRow label="Description" isOn={false} onChange={onChange} /></ul>);
    expect(screen.getByRole<HTMLInputElement>("switch", { name: "Title" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("switch", { name: "Description" }));
    expect(onChange.mock.calls).toEqual([[true]]);
  });
});
