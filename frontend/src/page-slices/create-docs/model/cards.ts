import { routesOfType, type ContainerRef } from "./containers";
import { readPart, writePart, type PartDocument } from "./parts";
import { StudioError, format, isJsonObject, readConfig, versionPath, type JsonObject, type JsonValue, type Project } from "./project";

/** What is done to the cards a container lists: its links, or its files to download. */
export type CardChange =
  | { kind: "add"; card: JsonObject }
  | { kind: "remove"; position: number }
  | { kind: "copy"; position: number }
  | { kind: "move"; position: number; to: number };

/** A list of cards, as a file writes it. */
interface CardList {
  list: JsonObject;
  cards: JsonValue[];
}

/** What says which card a card is, whatever language its texts are written in: the address it opens, or the file it gives. */
const CARD_ADDRESS_KEYS = ["url", "file"] as const;

const isJsonFile = (path: string): boolean => /\.json$/i.test(path);

/** The value a text writes as JSON; undefined for a text that is not JSON, which its user repairs as the text it is. */
function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** The cards a file lists; undefined for a file that is not a list of cards written as JSON. */
function cardsIn({ path, text }: PartDocument): CardList | undefined {
  const list = isJsonFile(path) ? parsed(text) : undefined;
  return isJsonObject(list) && Array.isArray(list.items) ? { list, cards: list.items } : undefined;
}

function isSameCard(one: JsonValue | undefined, other: JsonValue | undefined): boolean {
  return isJsonObject(one) && isJsonObject(other) && CARD_ADDRESS_KEYS.every(key => one[key] === other[key]);
}

const hasPlace = (cards: readonly JsonValue[], position: number): boolean => Number.isInteger(position) && position >= 0 && position < cards.length;

function changedCards(cards: readonly JsonValue[], change: CardChange): JsonValue[] {
  if (change.kind === "add") return [...cards, change.card];
  if (change.kind === "remove") return cards.filter((_, position) => position !== change.position);
  if (change.kind === "copy") return cards.flatMap((card, position) => (position === change.position ? [card, structuredClone(card)] : [card]));
  const moved = cards.filter((_, position) => position !== change.position);
  moved.splice(change.to, 0, cards[change.position]);
  return moved;
}

/** Whether a list takes a change made to the card `target` of another list: a new card always, and any other change where it has that same card at that place. */
function takes(cards: readonly JsonValue[], change: CardChange, target: JsonValue | undefined): boolean {
  if (change.kind === "add") return true;
  if (!isSameCard(cards[change.position], target)) return false;
  return change.kind !== "move" || hasPlace(cards, change.to);
}

function documentIn(documents: readonly PartDocument[], language: string): PartDocument | undefined {
  return documents.find(document => document.language === language);
}

/**
 * How many cards a container lists in the language being read, the entries
 * its page leaves out included. Undefined for a list that is not changed one
 * card at a time: that language has no file, or writes its list otherwise
 * than as JSON.
 */
export function countCards(files: Project, ref: ContainerRef, language: string): number | undefined {
  // A container the documentation no longer has lists nothing, where its cards are still drawn for a moment.
  const isThere = routesOfType(readConfig(files, versionPath(files)), ref.type).some(route => route.id === ref.id);
  if (!isThere) return undefined;
  const read = documentIn(readPart(files, { kind: "container", ...ref }).documents, language);
  return read && cardsIn(read)?.cards.length;
}

/**
 * The documentation after a change to the cards a container lists. The change
 * is made to the list of the language being read and to the list of every
 * other language that has the same card at that place, so a card that is
 * removed, copied or moved is so in all of them; a new card goes to the end of
 * each. A list written otherwise than as JSON is refused where it is read, and
 * left as it is elsewhere.
 */
export function withCardChange(files: Project, ref: ContainerRef, language: string, change: CardChange): Project {
  const partRef = { kind: "container", ...ref } as const;
  const part = readPart(files, partRef);
  const read = documentIn(part.documents, language);
  const own = read && cardsIn(read);
  if (!own) throw new StudioError("invalidJson", read?.path);
  const target = change.kind === "add" ? undefined : own.cards[change.position];
  if (change.kind !== "add" && !(hasPlace(own.cards, change.position) && takes(own.cards, change, target))) throw new StudioError("unknownPart");
  const documents = part.documents.map((document) => {
    const listed = cardsIn(document);
    if (!listed || !takes(listed.cards, change, target)) return document;
    return { ...document, text: format({ ...listed.list, items: changedCards(listed.cards, change) }) };
  });
  return writePart(files, partRef, { ...part, documents });
}
