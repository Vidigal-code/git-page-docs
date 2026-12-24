// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import type { PageBlocks } from "@/page-slices/create-docs/model/arrangement";
import type { ContainerRef } from "@/page-slices/create-docs/model/containers";
import { StudioError, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";
import type { ProjectChange } from "@/page-slices/create-docs/model/use-project-history";
import { CardControls, CardListControls } from "@/page-slices/create-docs/ui/card-controls";
import type { ControlAction } from "@/page-slices/create-docs/ui/container-controls";
import type { DoneText } from "@/page-slices/create-docs/ui/notice-bar";
import { StudioScopeProvider, type StudioScope } from "@/page-slices/create-docs/ui/studio-scope";
import { useCardActions } from "@/page-slices/create-docs/ui/use-card-actions";
import type { HostedCard } from "@/widgets/docs-shell";
import { VERSION_FOLDER, official, withVersion } from "./create-docs-fixtures";

const TEXTS = getStudioTexts("en");
const NO_BLOCKS: PageBlocks = { isComposed: false, blocks: [] };
const REF = { kind: "container", type: "links", id: 110 } as const;
const CARD: HostedCard = { type: "links", routeId: 110, position: 1, name: "Repository" };

afterEach(cleanup);

function scopeWith(given: Partial<StudioScope> = {}): StudioScope {
  return {
    texts: TEXTS,
    names: { texts: TEXTS, containers: [], themes: [], language: "en" },
    blocksOf: vi.fn(() => NO_BLOCKS),
    pagesOf: vi.fn((ref: ContainerRef): ContainerRef[] => [ref]),
    dragged: null,
    setDragged: vi.fn(),
    edit: vi.fn(),
    showParts: vi.fn(),
    askRemoval: vi.fn(),
    listActions: vi.fn(),
    duplicateBlock: vi.fn(),
    duplicatePage: vi.fn(),
    moveBlock: vi.fn(),
    askSequencePage: vi.fn(),
    cardsOf: vi.fn(() => 3),
    changeCards: vi.fn(),
    addCard: vi.fn(),
    askRowRemoval: vi.fn(),
    ...given,
  };
}

const button = (name: string): HTMLButtonElement => screen.getByRole<HTMLButtonElement>("button", { name });
const drawn = (scope: StudioScope, card: HostedCard = CARD) => render(<StudioScopeProvider value={scope}><CardControls card={card} /></StudioScopeProvider>);

describe("the controls the studio puts inside a card of a list", () => {
  it("open the list where the card is, and copy, move and remove the card by its place in the file", () => {
    const scope = scopeWith();
    drawn(scope);

    // What the card is called is written on its controls, for a press on the card to be told which one it is.
    expect(screen.getByRole("group", { name: "Actions: Repository" }).dataset.card).toBe("Repository");
    fireEvent.click(button("Edit: Repository"));
    expect(scope.edit).toHaveBeenLastCalledWith(REF, { opensOn: "content", field: "Repository" });
    fireEvent.click(button("Duplicate below: Repository"));
    expect(scope.changeCards).toHaveBeenLastCalledWith(REF, { kind: "copy", position: 1 });
    fireEvent.click(button("Move up: Repository"));
    expect(scope.changeCards).toHaveBeenLastCalledWith(REF, { kind: "move", position: 1, to: 0 });
    fireEvent.click(button("Move down: Repository"));
    expect(scope.changeCards).toHaveBeenLastCalledWith(REF, { kind: "move", position: 1, to: 2 });
    fireEvent.click(button("Remove: Repository"));
    expect(scope.changeCards).toHaveBeenLastCalledWith(REF, { kind: "remove", position: 1 });
  });

  it.each([
    ["first", 0, "Move up: Repository", "Move down: Repository"],
    ["last", 2, "Move down: Repository", "Move up: Repository"],
  ])("do not move the %s card past the end of its list", (_, position, stopped, offered) => {
    drawn(scopeWith(), { ...CARD, position });

    expect(button(stopped).disabled).toBe(true);
    expect(button(offered).disabled).toBe(false);
  });

  it("list everything at the center of the page from one button, for a card or a screen with no room", () => {
    const scope = scopeWith();
    drawn(scope);

    const more = button("Actions: Repository");
    expect(more.getAttribute("aria-haspopup")).toBe("dialog");
    fireEvent.click(more);

    expect(scope.listActions).toHaveBeenCalledTimes(1);
    const [title, actions] = vi.mocked(scope.listActions).mock.calls[0] as [string, readonly ControlAction[]];
    expect(title).toBe("Repository");
    expect(actions.map(action => action.id)).toEqual(["edit", "duplicate", "moveUp", "moveDown", "remove"]);
    // The pencil is the one a narrow card keeps beside that button.
    expect(actions.filter(action => action.isMain).map(action => action.id)).toEqual(["edit"]);
    expect(button("Edit: Repository").dataset.main).toBe("true");
    expect(button("Remove: Repository").dataset.main).toBeUndefined();
  });

  it("do one thing for a double press: its second press lands on the card that took the place of the first", () => {
    const scope = scopeWith();
    drawn(scope);

    fireEvent.click(button("Remove: Repository"), { detail: 1 });
    fireEvent.click(button("Remove: Repository"), { detail: 2 });
    expect(scope.changeCards).toHaveBeenCalledTimes(1);
    // A key presses with no count at all.
    fireEvent.click(button("Remove: Repository"), { detail: 0 });
    expect(scope.changeCards).toHaveBeenCalledTimes(2);
  });

  it("are the pencil alone in a list that is not changed one card at a time", () => {
    const scope = scopeWith({ cardsOf: vi.fn(() => undefined) });
    drawn(scope);

    expect(screen.getAllByRole("button").map(each => each.getAttribute("aria-label"))).toEqual(["Edit: Repository"]);
  });
});

describe("the button the studio puts under a list of cards", () => {
  const list = { type: "downloads", routeId: 90 } as const;

  it("adds a card to the list", () => {
    const scope = scopeWith({ cardsOf: vi.fn(() => 0) });
    render(<StudioScopeProvider value={scope}><CardListControls list={list} /></StudioScopeProvider>);

    fireEvent.click(button("Add item"));
    expect(scope.addCard).toHaveBeenLastCalledWith({ kind: "container", type: "downloads", id: 90 });
  });

  it("is not drawn under a list that is not changed one card at a time", () => {
    render(<StudioScopeProvider value={scopeWith({ cardsOf: vi.fn(() => undefined) })}><CardListControls list={list} /></StudioScopeProvider>);

    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("what the studio does to the cards of a list", () => {
  const LIST = `${VERSION_FOLDER}en/links/useful.json`;
  const REPOSITORY = { title: "Repository", url: "https://example.test/code" };
  const SITE = { title: "Site", url: "https://example.test/" };
  const LINKS: ContainerRef = { type: "links", id: 2 };

  function documentation(): Project {
    const project = withVersion(official(), (config) => {
      config.routesLinks = [{ id: 2, title: { en: "Useful" }, path: { en: LIST } }];
    });
    return { ...project, [LIST]: JSON.stringify({ items: [REPOSITORY, SITE] }) };
  }

  function open(files: Project = documentation()) {
    const apply = vi.fn<(change: ProjectChange) => void>();
    const edit = vi.fn<StudioScope["edit"]>();
    const said: (DoneText | StudioError)[] = [];
    const attempt = (act: () => DoneText): void => {
      try {
        said.push(act());
      } catch (reason) {
        if (!(reason instanceof StudioError)) throw reason;
        said.push(reason);
      }
    };
    const { result } = renderHook(() => useCardActions({ files, isDrawn: true, language: "en", texts: TEXTS, apply, attempt, edit }));
    const applied = (): Project => apply.mock.calls.at(-1)?.[0] as Project;
    const itemsOf = (project: Project): JsonObject[] => (JSON.parse(String(project[LIST])) as { items: JsonObject[] }).items;
    return { actions: result.current, apply, edit, said, applied, itemsOf };
  }

  it("counts the cards of a list once, and says what it did to one of them", () => {
    const { actions, applied, itemsOf, said } = open();

    expect(actions.cardsOf(LINKS)).toBe(2);
    act(() => actions.changeCards(LINKS, { kind: "remove", position: 0 }));
    expect(itemsOf(applied())).toEqual([SITE]);
    act(() => actions.changeCards(LINKS, { kind: "copy", position: 1 }));
    expect(itemsOf(applied())).toEqual([REPOSITORY, SITE, SITE]);
    act(() => actions.changeCards(LINKS, { kind: "move", position: 1, to: 0 }));
    expect(itemsOf(applied())).toEqual([SITE, REPOSITORY]);
    expect(said).toEqual(["removed", "duplicated", "moved"]);
  });

  it("adds a card that is told apart by its title, and opens it at once to be written", () => {
    const { actions, applied, edit, itemsOf, said } = open();

    act(() => actions.addCard(LINKS));

    expect(itemsOf(applied())).toEqual([REPOSITORY, SITE, { title: "Item 3", url: "" }]);
    expect(edit).toHaveBeenLastCalledWith({ kind: "container", type: "links", id: 2 }, { from: applied(), opensOn: "content", field: "Item 3" });
    expect(said).toEqual(["added"]);
  });

  it("says why a card could not be changed, and changes nothing", () => {
    const { actions, apply, edit, said } = open();

    act(() => actions.changeCards(LINKS, { kind: "remove", position: 7 }));
    act(() => actions.addCard({ type: "md", id: 1 }));

    expect(apply).not.toHaveBeenCalled();
    expect(edit).not.toHaveBeenCalled();
    expect(said.map(reason => (reason instanceof StudioError ? reason.problem : reason))).toEqual(["unknownPart", "unknownPart"]);
  });
});
