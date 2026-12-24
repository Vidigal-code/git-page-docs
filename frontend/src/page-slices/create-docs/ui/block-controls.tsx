"use client";

import { FiArrowDown } from "@react-icons/all-files/fi/FiArrowDown";
import { FiArrowUp } from "@react-icons/all-files/fi/FiArrowUp";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiEye } from "@react-icons/all-files/fi/FiEye";
import { FiLayers } from "@react-icons/all-files/fi/FiLayers";
import { FiSliders } from "@react-icons/all-files/fi/FiSliders";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { MENU_LIST_KEY } from "@gitpagedocs/tools/config-format";
import { PAGE_BLOCK_TYPES } from "@/entities/docs";
import type { HostedContainer, HostedMenuItem } from "@/widgets/docs-shell";
import { positionIn, type BlockPlace, type PageBlock, type ShownBlock } from "../model/arrangement";
import type { ContainerRef } from "../model/containers";
import { containerPart } from "../model/parts";
import { isOneOf } from "../model/project";
import { ContainerControls, type ControlAction, type ControlDrag } from "./container-controls";
import { partTitle } from "./part-title";
import { useStudioScope, type ContainerPartRef, type StudioScope } from "./studio-scope";
import { containerTarget } from "./use-click-edit";
import styles from "./studio.module.css";

/** How what is read stands to the container its page shows in that place. */
type Standing =
  /** It is that container. */
  | { kind: "itself" }
  /** It is another page of the ones that container shows one at a time. */
  | { kind: "page"; owner: ContainerPartRef }
  /** It is shown in the place of that container, which does not page through it. */
  | { kind: "guest" };

/** A container where its page shows it. */
interface BlockTarget {
  /** What is read now. */
  ref: ContainerPartRef;
  standing: Standing;
  /** What its page calls it. */
  block: ShownBlock;
  /** Where it is in that page now. */
  place: BlockPlace;
  /** How many containers the page shows. */
  count: number;
}

/** What is copied and what is removed when a bar says so: what is read, as the page of a sequence or as the container its page shows. */
function ownActions(scope: StudioScope, { ref, standing, place }: BlockTarget): { canCopy: boolean; copy: () => void; remove: () => void } {
  const isShown = place.position >= 0;
  if (standing.kind === "page") return { canCopy: true, copy: () => scope.duplicatePage(standing.owner, ref), remove: () => scope.askRemoval(ref) };
  // What stands in the place of another is removed as the container it is, and is copied where its own page shows it.
  if (standing.kind === "guest") return { canCopy: false, copy: () => undefined, remove: () => scope.askRemoval(ref) };
  return { canCopy: isShown, copy: () => scope.duplicateBlock(place), remove: () => scope.askRemoval(ref, isShown ? place : undefined) };
}

/** Everything done to a container, in the order its bar shows it. */
function blockActions(scope: StudioScope, target: BlockTarget): ControlAction[] {
  const { texts } = scope;
  const { ref, standing, block, place, count } = target;
  const { type, id } = ref;
  const isShown = place.position >= 0;
  const { canCopy, copy, remove } = ownActions(scope, target);
  // A page is made of some types only, and the site pages through those alone: the others are neither copied beside themselves nor given pages.
  const isPageBlock = isOneOf(PAGE_BLOCK_TYPES, ref.type);
  return [
    // The pencil opens what the container shows, to be written.
    { id: "content", label: texts.content, icon: <FiEdit2 aria-hidden />, isNamed: true, isMain: true, onAct: () => scope.edit(ref, { opensOn: "content" }) },
    { id: "options", label: texts.options, icon: <FiSliders aria-hidden />, isNamed: true, onAct: () => scope.edit(ref) },
    // What is hidden is not on the page to be pressed, so what the page shows around the container is turned on and off from here.
    { id: "visibility", label: texts.inPlace.visibility, icon: <FiEye aria-hidden />, onAct: () => scope.showParts({ container: { type, id }, block, ...(standing.kind === "page" && { owner: standing.owner }) }) },
    // A copy stands on the page beside what it copies, so only what shares a page is copied.
    { id: "duplicate", label: texts.duplicate, icon: <FiCopy aria-hidden />, isNamed: true, isDisabled: !canCopy || !isPageBlock, onAct: copy },
    // The place in the page is the one of the container, whatever page of it is read.
    { id: "moveUp", label: texts.moveUp, icon: <FiArrowUp aria-hidden />, isDisabled: place.position <= 0, onAct: () => scope.moveBlock(place, place.position - 1) },
    { id: "moveDown", label: texts.moveDown, icon: <FiArrowDown aria-hidden />, isDisabled: !isShown || place.position >= count - 1, onAct: () => scope.moveBlock(place, place.position + 1) },
    // The next page is one more of the sequence being read.
    { id: "sequence", label: texts.sequence, icon: <FiLayers aria-hidden />, isDisabled: !isPageBlock, onAct: () => scope.askSequencePage(standing.kind === "page" ? standing.owner : ref) },
    { id: "remove", label: texts.remove, icon: <FiTrash2 aria-hidden />, isNamed: true, onAct: remove },
  ];
}

/** How the route a container shows stands to the container its page has in that place. */
function standingOf(scope: StudioScope, owner: PageBlock | undefined, shown: ContainerPartRef): Standing {
  if (!owner || owner.id === shown.id) return { kind: "itself" };
  if (!scope.pagesOf(owner).some(page => page.id === shown.id)) return { kind: "guest" };
  return { kind: "page", owner: containerPart(owner) };
}

/** A container where its page shows it now. */
function blockTarget(scope: StudioScope, container: ContainerRef, block: ShownBlock): BlockTarget {
  const ref = containerPart(container);
  const { pageId, name } = block;
  const page = scope.blocksOf(pageId);
  const position = positionIn(page, { type: ref.type, name });
  return { ref, standing: standingOf(scope, page.blocks[position], ref), block, place: { pageId, position }, count: page.blocks.length };
}

/** Everything done to a container where its page shows it, for a bar to offer. */
export const containerActions = (scope: StudioScope, container: ContainerRef, block: ShownBlock): ControlAction[] => blockActions(scope, blockTarget(scope, container, block));

/**
 * The bar the studio puts above a container: what it shows and its options
 * are edited, it is copied below itself, moved among what its page shows,
 * given another page of its own, and removed. A container that shows several
 * pages one at a time has the bar of the page being read.
 */
export function BlockControls({ container }: Readonly<{ container: HostedContainer }>) {
  const scope = useStudioScope();
  const { texts, names, dragged, setDragged } = scope;
  const { pageId, blockName } = container;
  const block: ShownBlock = { pageId, ...(blockName !== undefined && { name: blockName }) };
  const target = blockTarget(scope, { type: container.type, id: container.routeId }, block);
  const { ref, standing, place, count } = target;
  const { position } = place;
  const name = partTitle(ref, names);
  const actions = blockActions(scope, target);
  const drag: ControlDrag | undefined = position >= 0 && count > 1
    ? {
      label: texts.drag,
      accepts: dragged?.pageId === pageId && dragged.position !== position,
      onStart: () => setDragged(place),
      onEnd: () => setDragged(null),
      onDrop: () => {
        if (dragged) scope.moveBlock(dragged, position);
        setDragged(null);
      },
    }
    : undefined;
  return (
    <ContainerControls name={name} actions={actions} moreLabel={texts.actions} onMore={() => scope.listActions(name, actions)} drag={drag}
      mark={{ container: containerTarget(ref), owner: standing.kind === "page" ? containerTarget(standing.owner) : undefined, block }} />
  );
}

/** The bar the studio puts above a page made of several containers: what it is made of is edited, and it is removed. */
export function PageControls({ pageId }: Readonly<{ pageId: number }>) {
  const { texts, names, edit, askRemoval, listActions } = useStudioScope();
  const ref = { kind: "page", id: pageId } as const;
  const name = partTitle(ref, names);
  const actions: ControlAction[] = [
    { id: "edit", label: texts.edit, icon: <FiEdit2 aria-hidden />, isNamed: true, isMain: true, onAct: () => edit(ref) },
    { id: "remove", label: texts.remove, icon: <FiTrash2 aria-hidden />, isNamed: true, onAct: () => askRemoval(ref) },
  ];
  return <ContainerControls name={name} actions={actions} moreLabel={texts.actions} onMore={() => listActions(name, actions)} />;
}

/**
 * What the studio puts beside a row of the menu. The pencil opens the menu
 * where the item is, or on the list a heading is above; the bin removes the
 * row with what only it led to, and the heading of a menu with every row of
 * that menu.
 */
export function MenuItemControls({ item }: Readonly<{ item: HostedMenuItem }>) {
  const { texts, edit, askRowRemoval } = useStudioScope();
  return (
    <span className={styles.menuItemControls}>
      <button type="button" className={styles.menuItemEdit} data-action="edit" aria-label={`${texts.editInMenu}: ${item.title}`} title={texts.editInMenu}
        onClick={() => edit({ kind: "menu" }, { field: item.section ? MENU_LIST_KEY[item.section] : item.title })}>
        <FiEdit2 aria-hidden />
      </button>
      <button type="button" className={styles.menuItemEdit} data-action="remove" aria-label={`${texts.remove}: ${item.title}`} title={texts.remove}
        onClick={() => askRowRemoval(item)}>
        <FiTrash2 aria-hidden />
      </button>
    </span>
  );
}
