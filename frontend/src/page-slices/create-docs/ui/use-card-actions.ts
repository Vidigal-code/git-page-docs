"use client";

import { useMemo } from "react";
import { fill, type StudioTexts } from "../content";
import { countCards, withCardChange, type CardChange } from "../model/cards";
import type { ContainerRef } from "../model/containers";
import { newCard } from "../model/content-hints";
import { StudioError, type Project } from "../model/project";
import type { ProjectChange } from "../model/use-project-history";
import type { DoneText } from "./notice-bar";
import type { StudioScope } from "./studio-scope";

/** What the studio says once a card was changed. */
const CARD_DONE: Readonly<Record<CardChange["kind"], DoneText>> = { add: "added", remove: "removed", copy: "duplicated", move: "moved" };

interface CardActionsSource {
  files: Project;
  /** Whether the page draws the documentation as it is, and not still as it was before its last change. */
  isDrawn: boolean;
  /** The language being read, whose list is the one that is changed. */
  language: string;
  texts: StudioTexts;
  apply: (change: ProjectChange) => void;
  /** Does something to the documentation and says that it was done, or why it could not be. */
  attempt: (act: () => DoneText) => void;
  edit: StudioScope["edit"];
}

/** What is done to the cards a container lists, where the documentation draws them. */
export function useCardActions({ files, isDrawn, language, texts, apply, attempt, edit }: CardActionsSource): Pick<StudioScope, "cardsOf" | "changeCards" | "addCard"> {
  /** The cards of each list, counted once for each documentation however many cards ask. */
  const cardsOf = useMemo(() => {
    const counted = new Map<string, number | undefined>();
    return (ref: ContainerRef): number | undefined => {
      const key = `${ref.type}:${ref.id}`;
      if (!counted.has(key)) counted.set(key, countCards(files, ref, language));
      return counted.get(key);
    };
  }, [files, language]);

  return useMemo(() => ({
    cardsOf,
    changeCards: (ref, change) => {
      // A card says the place it is drawn at. While the page still shows the list as it was, that place is another card's: the second of two quick presses would remove what took the place of the first.
      if (!isDrawn) return;
      attempt(() => {
        apply(withCardChange(files, ref, language, change));
        return CARD_DONE[change.kind];
      });
    },
    addCard: ref => attempt(() => {
      const start = newCard(ref.type);
      const count = cardsOf(ref);
      if (!start || count === undefined) throw new StudioError("unknownPart");
      // A card is told from the others by its title until its user writes one.
      const title = fill(texts.item, { position: count + 1 });
      const next = withCardChange(files, ref, language, { kind: "add", card: { ...start, title } });
      apply(next);
      // What was added opens at once, for its address or its file to be written.
      edit({ kind: "container", ...ref }, { from: next, opensOn: "content", field: title });
      return CARD_DONE.add;
    }),
  }), [apply, attempt, cardsOf, edit, files, isDrawn, language, texts]);
}
