"use client";

import { FiArrowDown } from "@react-icons/all-files/fi/FiArrowDown";
import { FiArrowUp } from "@react-icons/all-files/fi/FiArrowUp";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiMoreHorizontal } from "@react-icons/all-files/fi/FiMoreHorizontal";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import type { HostedCard, HostedCardList } from "@/widgets/docs-shell";
import { isRepeatedPress } from "./browser";
import type { ControlAction } from "./container-controls";
import { useStudioScope, type ContainerPartRef, type StudioScope } from "./studio-scope";
import styles from "./studio.module.css";

const refOf = ({ type, routeId }: HostedCardList): ContainerPartRef => ({ kind: "container", type, id: routeId });

/** What is done to a card besides editing it, in a list of `count` cards that is changed one card at a time. */
function placeActions({ texts, changeCards }: StudioScope, ref: ContainerPartRef, position: number, count: number): ControlAction[] {
  return [
    { id: "duplicate", label: texts.duplicate, icon: <FiCopy aria-hidden />, onAct: () => changeCards(ref, { kind: "copy", position }) },
    { id: "moveUp", label: texts.moveUp, icon: <FiArrowUp aria-hidden />, isDisabled: position <= 0, onAct: () => changeCards(ref, { kind: "move", position, to: position - 1 }) },
    { id: "moveDown", label: texts.moveDown, icon: <FiArrowDown aria-hidden />, isDisabled: position >= count - 1, onAct: () => changeCards(ref, { kind: "move", position, to: position + 1 }) },
    { id: "remove", label: texts.remove, icon: <FiTrash2 aria-hidden />, onAct: () => changeCards(ref, { kind: "remove", position }) },
  ];
}

/**
 * What the studio puts inside a card of a list, a link or a file to download:
 * the card is edited, copied after itself, moved among the others and removed,
 * right where it is drawn. A card with room has a button for each; a narrow
 * one, and every card of a small screen, keeps the pencil beside a button that
 * lists them all at the center of the page. A list that is not written as JSON
 * is edited as the file it is, so its cards have the pencil alone.
 */
export function CardControls({ card }: Readonly<{ card: HostedCard }>) {
  const scope = useStudioScope();
  const { texts } = scope;
  const ref = refOf(card);
  const { position, name } = card;
  const count = scope.cardsOf(ref);
  const named = (label: string): string => `${label}: ${name}`;
  const actions: ControlAction[] = [
    // The pencil opens the list where the card is, to be written.
    { id: "edit", label: texts.edit, icon: <FiEdit2 aria-hidden />, isMain: true, onAct: () => scope.edit(ref, { opensOn: "content", field: name }) },
    ...(count === undefined ? [] : placeActions(scope, ref, position, count)),
  ];
  return (
    <fieldset className={styles.cardControls} aria-label={named(texts.actions)} data-card={name} data-position={position}>
      {actions.map(action => (
        <button key={action.id} type="button" className={styles.cardButton} data-action={action.id} data-main={action.isMain || undefined}
          aria-label={named(action.label)} title={action.label} disabled={action.isDisabled}
          // The second of two quick presses would be done to the card that took the place of this one.
          onClick={event => !isRepeatedPress(event) && action.onAct()}>
          {action.icon}
        </button>
      ))}
      {actions.length > 1 && (
        <button type="button" className={`${styles.cardButton} ${styles.cardMore}`} aria-label={named(texts.actions)} title={texts.actions} aria-haspopup="dialog"
          onClick={() => scope.listActions(name, actions)}>
          <FiMoreHorizontal aria-hidden />
        </button>
      )}
    </fieldset>
  );
}

/** The button the studio puts under a list of cards, which adds one to it; absent for a list that is not written as JSON. */
export function CardListControls({ list }: Readonly<{ list: HostedCardList }>) {
  const { texts, cardsOf, addCard } = useStudioScope();
  const ref = refOf(list);
  if (cardsOf(ref) === undefined) return null;
  return (
    <button type="button" className={`${styles.addItem} ${styles.addCard}`} data-action="addCard" onClick={() => addCard(ref)}>
      <FiPlus aria-hidden />{texts.addItem}
    </button>
  );
}
