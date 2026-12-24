// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import type { BlockPlace, PageBlocks } from "@/page-slices/create-docs/model/arrangement";
import type { ContainerRef, ContainerSummary } from "@/page-slices/create-docs/model/containers";
import { BlockControls, MenuItemControls, PageControls } from "@/page-slices/create-docs/ui/block-controls";
import { ContainerControls, type ControlAction, type ControlDrag } from "@/page-slices/create-docs/ui/container-controls";
import { StudioScopeProvider, type StudioScope } from "@/page-slices/create-docs/ui/studio-scope";
import type { HostedContainer } from "@/widgets/docs-shell";

const TEXTS = getStudioTexts("en");
/** What a drag carries, as much of it as the controls ask for: jsdom has none of its own. */
const carried = () => ({ dataTransfer: { effectAllowed: "", dropEffect: "", setData: vi.fn() } });

afterEach(cleanup);

const button = (name: string): HTMLButtonElement => screen.getByRole<HTMLButtonElement>("button", { name });
const handle = (): HTMLElement | null => screen.queryByTitle("Drag to move");

describe("the bar above something of the documentation", () => {
  function open(drag?: ControlDrag) {
    const onEdit = vi.fn();
    const onRemove = vi.fn();
    const onMore = vi.fn();
    const onFile = vi.fn();
    const actions: ControlAction[] = [
      { id: "edit", label: "Edit", icon: null, isNamed: true, isMain: true, onAct: onEdit },
      { id: "up", label: "Move up", icon: null, isDisabled: true, onAct: vi.fn() },
      { id: "remove", label: "Remove", icon: null, onAct: onRemove },
    ];
    // The studio around the bar brings in the files dropped on it.
    const view = render(<div onDrop={onFile}><ContainerControls name="Video: Tour" actions={actions} moreLabel="Actions" onMore={onMore} drag={drag} /></div>);
    const bar = view.container.firstElementChild?.firstElementChild;
    if (!(bar instanceof HTMLElement)) throw new Error("The bar was not drawn.");
    return { onEdit, onRemove, onMore, onFile, bar };
  }

  it("names what it acts on, and has a button for each thing done to it and one that lists them", () => {
    const { onEdit, onRemove, onMore, bar } = open();

    expect(bar.textContent).toContain("Video: Tour");
    fireEvent.click(button("Edit: Video: Tour"));
    expect(onEdit).toHaveBeenCalledTimes(1);
    fireEvent.click(button("Remove: Video: Tour"));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(button("Move up: Video: Tour").disabled).toBe(true);

    // What a bar with no room for its buttons keeps: the one used most, and the one that lists the others.
    expect(button("Edit: Video: Tour").dataset.main).toBe("true");
    expect(button("Remove: Video: Tour").dataset.main).toBeUndefined();
    expect(button("Edit: Video: Tour").dataset.named).toBe("true");
    fireEvent.click(button("Actions: Video: Tour"));
    expect(onMore).toHaveBeenCalledTimes(1);
    expect(handle()).toBeNull();
  });

  it("is dragged by its handle, and takes what is dropped on it when it can", () => {
    const drag: ControlDrag = { label: "Drag to move", accepts: true, onStart: vi.fn(), onEnd: vi.fn(), onDrop: vi.fn() };
    const { bar, onFile } = open(drag);
    const grip = handle();
    if (!grip) throw new Error("The bar has no handle.");

    expect(grip.draggable).toBe(true);
    fireEvent.dragStart(grip, carried());
    expect(drag.onStart).toHaveBeenCalledTimes(1);
    fireEvent.dragEnd(grip, carried());
    expect(drag.onEnd).toHaveBeenCalledTimes(1);

    // An event that is cancelled is what tells a browser that a drop is taken here, from the moment the bar is come over.
    expect(fireEvent.dragEnter(bar, carried())).toBe(false);
    expect(bar.dataset.drop).toBe("true");
    fireEvent.dragLeave(bar, carried());
    expect(bar.dataset.drop).toBeUndefined();

    expect(fireEvent.dragOver(bar, carried())).toBe(false);
    expect(bar.dataset.drop).toBe("true");
    fireEvent.drop(bar, carried());
    expect(drag.onDrop).toHaveBeenCalledTimes(1);
    expect(bar.dataset.drop).toBeUndefined();
    // What is dropped on a bar is a part of the page: the studio does not take it for a file.
    expect(onFile).not.toHaveBeenCalled();
  });

  it("leaves what it cannot take to whatever is around it", () => {
    const drag: ControlDrag = { label: "Drag to move", accepts: false, onStart: vi.fn(), onEnd: vi.fn(), onDrop: vi.fn() };
    const { bar, onFile } = open(drag);

    expect(fireEvent.dragEnter(bar, carried())).toBe(true);
    expect(fireEvent.dragOver(bar, carried())).toBe(true);
    expect(bar.dataset.drop).toBeUndefined();
    fireEvent.drop(bar, carried());
    expect(drag.onDrop).not.toHaveBeenCalled();
    expect(onFile).toHaveBeenCalledTimes(1);
  });
});

const summary = (type: ContainerSummary["type"], id: number, title: string): ContainerSummary => ({ type, id, title: { en: title }, description: {}, targets: {} });
const CONTAINERS = [summary("md", 1, "Guide"), summary("video", 2, "Tour"), summary("links", 3, "More"), summary("md", 5, "Second"), summary("md", 8, "Elsewhere"), summary("source-viewer", 9, "Code")];
/** A page made of three containers, each under the name the page gives it. */
const COMPOSED: PageBlocks = { isComposed: true, blocks: [{ type: "md", id: 1, name: "text" }, { type: "video", id: 2, name: "clip" }, { type: "links", id: 3, name: "more" }] };

function scopeWith(blocks: PageBlocks, given: Partial<StudioScope> = {}): StudioScope {
  return {
    texts: TEXTS,
    names: { texts: TEXTS, containers: CONTAINERS, themes: [], language: "en" },
    blocksOf: vi.fn(() => blocks),
    // A container shows itself alone, unless a test gives it more pages.
    pagesOf: vi.fn((ref: ContainerRef): ContainerRef[] => [{ type: ref.type, id: ref.id }]),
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
    cardsOf: vi.fn(() => undefined),
    changeCards: vi.fn(),
    addCard: vi.fn(),
    askRowRemoval: vi.fn(),
    ...given,
  };
}

const drawn = (scope: StudioScope, container: HostedContainer) => render(<StudioScopeProvider value={scope}><BlockControls container={container} /></StudioScopeProvider>);

describe("the controls of a container, where its page shows it", () => {
  const CLIP: HostedContainer = { type: "video", routeId: 2, pageId: 39, blockName: "clip" };
  const CLIP_REF = { kind: "container", type: "video", id: 2 };
  const CLIP_PLACE: BlockPlace = { pageId: 39, position: 1 };

  it("edit what it shows and its options, say what is shown around it, copy it below, move it, give it another page and remove it", () => {
    const scope = scopeWith(COMPOSED);
    drawn(scope, CLIP);

    expect(scope.blocksOf).toHaveBeenCalledWith(39);
    fireEvent.click(button("Content: Video: Tour"));
    expect(scope.edit).toHaveBeenLastCalledWith(CLIP_REF, { opensOn: "content" });
    fireEvent.click(button("Options: Video: Tour"));
    expect(scope.edit).toHaveBeenLastCalledWith(CLIP_REF);
    fireEvent.click(button("What is shown: Video: Tour"));
    expect(scope.showParts).toHaveBeenLastCalledWith({ container: { type: "video", id: 2 }, block: { pageId: 39, name: "clip" } });
    fireEvent.click(button("Duplicate below: Video: Tour"));
    expect(scope.duplicateBlock).toHaveBeenLastCalledWith(CLIP_PLACE);
    fireEvent.click(button("Move up: Video: Tour"));
    expect(scope.moveBlock).toHaveBeenLastCalledWith(CLIP_PLACE, 0);
    fireEvent.click(button("Move down: Video: Tour"));
    expect(scope.moveBlock).toHaveBeenLastCalledWith(CLIP_PLACE, 2);
    fireEvent.click(button("New page in sequence: Video: Tour"));
    expect(scope.askSequencePage).toHaveBeenLastCalledWith(CLIP_REF);
    fireEvent.click(button("Remove: Video: Tour"));
    expect(scope.askRemoval).toHaveBeenLastCalledWith(CLIP_REF, CLIP_PLACE);
  });

  it("list everything they do in a dialog, for a bar with no room for it", () => {
    const scope = scopeWith(COMPOSED);
    drawn(scope, CLIP);

    fireEvent.click(button("Actions: Video: Tour"));
    const [title, actions] = vi.mocked(scope.listActions).mock.calls[0];
    expect(title).toBe("Video: Tour");
    expect(actions.map(action => action.id)).toEqual(["content", "options", "visibility", "duplicate", "moveUp", "moveDown", "sequence", "remove"]);
    expect(actions.filter(action => action.isDisabled)).toEqual([]);
  });

  it("move no further than the ends of the page", () => {
    const first = drawn(scopeWith(COMPOSED), { type: "md", routeId: 1, pageId: 39, blockName: "text" });
    expect(button("Move up: Text (Markdown): Guide").disabled).toBe(true);
    expect(button("Move down: Text (Markdown): Guide").disabled).toBe(false);
    first.unmount();

    drawn(scopeWith(COMPOSED), { type: "links", routeId: 3, pageId: 39, blockName: "more" });
    expect(button("Move up: Links: More").disabled).toBe(false);
    expect(button("Move down: Links: More").disabled).toBe(true);
  });

  it("find a container of a page of one id by its type", () => {
    const scope = scopeWith({ isComposed: false, blocks: [{ type: "md", id: 7 }, { type: "video", id: 7 }] }, { names: { texts: TEXTS, containers: [summary("video", 7, "Clip")], themes: [], language: "en" } });
    drawn(scope, { type: "video", routeId: 7, pageId: 7 });

    expect(scope.blocksOf).toHaveBeenCalledWith(7);
    fireEvent.click(button("Move up: Video: Clip"));
    expect(scope.moveBlock).toHaveBeenLastCalledWith({ pageId: 7, position: 1 }, 0);
  });

  it("neither copy nor move what its page does not show, and remove it as the container it is", () => {
    const scope = scopeWith({ isComposed: false, blocks: [] });
    drawn(scope, { type: "source-viewer", routeId: 9, pageId: 9 });

    for (const action of ["Duplicate below", "Move up", "Move down"]) expect(button(`${action}: Source code of a repository: Code`).disabled).toBe(true);
    expect(handle()).toBeNull();
    fireEvent.click(button("Remove: Source code of a repository: Code"));
    expect(scope.askRemoval).toHaveBeenLastCalledWith({ kind: "container", type: "source-viewer", id: 9 }, undefined);
  });

  it("give no page in sequence to a container the site does not page through", () => {
    const scope = scopeWith({ isComposed: false, blocks: [{ type: "source-viewer", id: 9 }] });
    drawn(scope, { type: "source-viewer", routeId: 9, pageId: 9 });

    expect(button("New page in sequence: Source code of a repository: Code").disabled).toBe(true);
    fireEvent.click(button("Actions: Source code of a repository: Code"));
    // What cannot be done is said so to the list of the actions, which leaves it out.
    const [, actions] = vi.mocked(scope.listActions).mock.calls[0];
    expect(actions.filter(action => action.isDisabled).map(action => action.id)).toEqual(["duplicate", "moveUp", "moveDown", "sequence"]);
  });

  it("drag a container to the place of another of its page", () => {
    const dragging = scopeWith(COMPOSED);
    const started = drawn(dragging, CLIP);
    const grip = handle();
    if (!grip) throw new Error("The bar has no handle.");
    fireEvent.dragStart(grip, carried());
    expect(dragging.setDragged).toHaveBeenLastCalledWith(CLIP_PLACE);
    fireEvent.dragEnd(grip, carried());
    expect(dragging.setDragged).toHaveBeenLastCalledWith(null);
    started.unmount();

    // The bar of another container of the page, while the first is being dragged.
    const receiving = scopeWith(COMPOSED, { dragged: CLIP_PLACE });
    const view = drawn(receiving, { type: "links", routeId: 3, pageId: 39, blockName: "more" });
    const bar = view.container.firstElementChild;
    if (!bar) throw new Error("The bar was not drawn.");
    fireEvent.dragOver(bar, carried());
    fireEvent.drop(bar, carried());
    expect(receiving.moveBlock).toHaveBeenCalledWith(CLIP_PLACE, 2);
    expect(receiving.setDragged).toHaveBeenLastCalledWith(null);
  });

  it("take nothing dragged from another page, nor a container dropped on itself", () => {
    const fromElsewhere = scopeWith(COMPOSED, { dragged: { pageId: 40, position: 0 } });
    const other = drawn(fromElsewhere, CLIP);
    fireEvent.drop(other.container.firstElementChild ?? other.container, carried());
    expect(fromElsewhere.moveBlock).not.toHaveBeenCalled();
    other.unmount();

    const onItself = scopeWith(COMPOSED, { dragged: CLIP_PLACE });
    const same = drawn(onItself, CLIP);
    fireEvent.drop(same.container.firstElementChild ?? same.container, carried());
    expect(onItself.moveBlock).not.toHaveBeenCalled();
  });

  it("have no handle where the page shows one container alone", () => {
    drawn(scopeWith({ isComposed: false, blocks: [{ type: "md", id: 1 }] }), { type: "md", routeId: 1, pageId: 1 });
    expect(handle()).toBeNull();
    expect(button("Move up: Text (Markdown): Guide").disabled).toBe(true);
    expect(button("Move down: Text (Markdown): Guide").disabled).toBe(true);
  });
});

describe("the controls of a container that shows another page of its sequence", () => {
  const GUIDE = { kind: "container", type: "md", id: 1 } as const;
  const SECOND = { kind: "container", type: "md", id: 5 } as const;
  /** The guide shows itself, then a second page. */
  const paged = (blocks: PageBlocks): StudioScope => scopeWith(blocks, { pagesOf: vi.fn((): ContainerRef[] => [{ type: "md", id: 1 }, { type: "md", id: 5 }]) });
  const BOTH: PageBlocks = { isComposed: true, blocks: [{ type: "video", id: 2, name: "clip" }, { type: "md", id: 1, name: "text" }] };
  const READING_SECOND: HostedContainer = { type: "md", routeId: 5, pageId: 39, blockName: "text" };

  it("edit, copy and remove the page that is read, and give the next page to the container that shows it", () => {
    const scope = paged(BOTH);
    drawn(scope, READING_SECOND);

    expect(scope.blocksOf).toHaveBeenCalledWith(39);
    expect(scope.pagesOf).toHaveBeenCalledWith({ type: "md", id: 1, name: "text" });
    fireEvent.click(button("Content: Text (Markdown): Second"));
    expect(scope.edit).toHaveBeenLastCalledWith(SECOND, { opensOn: "content" });
    fireEvent.click(button("Options: Text (Markdown): Second"));
    expect(scope.edit).toHaveBeenLastCalledWith(SECOND);
    fireEvent.click(button("Duplicate below: Text (Markdown): Second"));
    expect(scope.duplicatePage).toHaveBeenLastCalledWith(GUIDE, SECOND);
    expect(scope.duplicateBlock).not.toHaveBeenCalled();
    fireEvent.click(button("New page in sequence: Text (Markdown): Second"));
    expect(scope.askSequencePage).toHaveBeenLastCalledWith(GUIDE);
    // The page goes, and not the container that shows it: nothing is said of a place in the page.
    fireEvent.click(button("Remove: Text (Markdown): Second"));
    expect(scope.askRemoval).toHaveBeenLastCalledWith(SECOND);
  });

  it("move the container itself among what its page shows, whatever page of it is read", () => {
    const scope = paged(BOTH);
    drawn(scope, READING_SECOND);

    fireEvent.click(button("Move up: Text (Markdown): Second"));
    expect(scope.moveBlock).toHaveBeenLastCalledWith({ pageId: 39, position: 1 }, 0);
    expect(button("Move down: Text (Markdown): Second").disabled).toBe(true);
  });

  it("find its place in a page of one id by the page that is read, not by the page of the sequence", () => {
    const scope = paged({ isComposed: false, blocks: [{ type: "md", id: 1 }, { type: "video", id: 1 }] });
    drawn(scope, { type: "md", routeId: 5, pageId: 1 });

    expect(scope.blocksOf).toHaveBeenCalledWith(1);
    fireEvent.click(button("Move down: Text (Markdown): Second"));
    expect(scope.moveBlock).toHaveBeenLastCalledWith({ pageId: 1, position: 0 }, 1);
    fireEvent.click(button("New page in sequence: Text (Markdown): Second"));
    expect(scope.askSequencePage).toHaveBeenLastCalledWith(GUIDE);
  });

  it("act on the container itself while it reads its own first page", () => {
    const scope = paged(BOTH);
    drawn(scope, { type: "md", routeId: 1, pageId: 39, blockName: "text" });

    fireEvent.click(button("Duplicate below: Text (Markdown): Guide"));
    expect(scope.duplicateBlock).toHaveBeenLastCalledWith({ pageId: 39, position: 1 });
    expect(scope.duplicatePage).not.toHaveBeenCalled();
    fireEvent.click(button("New page in sequence: Text (Markdown): Guide"));
    expect(scope.askSequencePage).toHaveBeenLastCalledWith(GUIDE);
    fireEvent.click(button("Remove: Text (Markdown): Guide"));
    expect(scope.askRemoval).toHaveBeenLastCalledWith(GUIDE, { pageId: 39, position: 1 });
  });

  it("neither copy a container shown in the place of another that does not page through it, nor remove that other", () => {
    const scope = scopeWith({ isComposed: false, blocks: [{ type: "md", id: 1 }] });
    drawn(scope, { type: "md", routeId: 8, pageId: 1 });
    const elsewhere = { kind: "container", type: "md", id: 8 };

    expect(button("Duplicate below: Text (Markdown): Elsewhere").disabled).toBe(true);
    fireEvent.click(button("New page in sequence: Text (Markdown): Elsewhere"));
    expect(scope.askSequencePage).toHaveBeenLastCalledWith(elsewhere);
    fireEvent.click(button("Remove: Text (Markdown): Elsewhere"));
    expect(scope.askRemoval).toHaveBeenLastCalledWith(elsewhere);
  });
});

describe("the controls of a page made of containers, and of an item of the menu", () => {
  it("edit what the page is made of and remove it", () => {
    const scope = scopeWith(COMPOSED);
    render(<StudioScopeProvider value={scope}><PageControls pageId={39} /></StudioScopeProvider>);

    fireEvent.click(button("Edit: Page made of containers: #39"));
    expect(scope.edit).toHaveBeenLastCalledWith({ kind: "page", id: 39 });
    fireEvent.click(button("Remove: Page made of containers: #39"));
    expect(scope.askRemoval).toHaveBeenLastCalledWith({ kind: "page", id: 39 });
    fireEvent.click(button("Actions: Page made of containers: #39"));
    expect(vi.mocked(scope.listActions).mock.calls[0][1].map(action => action.id)).toEqual(["edit", "remove"]);
  });

  it("open the menu where the item is", () => {
    const scope = scopeWith(COMPOSED);
    render(<StudioScopeProvider value={scope}><MenuItemControls item={{ title: "Getting Started", pathClick: "page:1" }} /></StudioScopeProvider>);

    fireEvent.click(button("Edit in the menu: Getting Started"));
    expect(scope.edit).toHaveBeenLastCalledWith({ kind: "menu" }, { field: "Getting Started" });
  });

  it("ask before a row is removed, an item or the heading of a menu, with what the row shows", () => {
    const scope = scopeWith(COMPOSED);
    const { rerender } = render(<StudioScopeProvider value={scope}><MenuItemControls item={{ title: "Getting Started", pathClick: "page:1" }} /></StudioScopeProvider>);

    fireEvent.click(button("Remove: Getting Started"));
    expect(scope.askRowRemoval).toHaveBeenLastCalledWith({ title: "Getting Started", pathClick: "page:1" });
    expect(scope.edit).not.toHaveBeenCalled();

    rerender(<StudioScopeProvider value={scope}><MenuItemControls item={{ title: "Markdown", pathClick: "", section: "md" }} /></StudioScopeProvider>);
    fireEvent.click(button("Remove: Markdown"));
    expect(scope.askRowRemoval).toHaveBeenLastCalledWith({ title: "Markdown", pathClick: "", section: "md" });
  });

  it("open the list of a type from the heading above its items", () => {
    const scope = scopeWith(COMPOSED);
    render(<StudioScopeProvider value={scope}><MenuItemControls item={{ title: "Markdown", pathClick: "", section: "md" }} /></StudioScopeProvider>);

    fireEvent.click(button("Edit in the menu: Markdown"));
    expect(scope.edit).toHaveBeenLastCalledWith({ kind: "menu" }, { field: "menusHeaderMd" });
  });

  it("say that a control outside the studio has nothing to work with", () => {
    const silenced = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<PageControls pageId={1} />)).toThrow("A control of the studio has to be inside the studio.");
    silenced.mockRestore();
  });
});
