import { CONTAINER_BUTTON_OPENS, type ContainerButtonOpen } from "@/entities/docs";
import { projectLanguages } from "../containers";
import { valueAt, withMovedItem } from "../form";
import { StudioError, isJsonObject, isOneOf, plainText, type JsonObject, type JsonValue, type Project } from "../project";
import { toldOptions, withOwnOption, type ShownContainer } from "./container-options";
import { headingInLanguages } from "./page-guide";
import { saidIn, withSaidIn } from "./said-in-languages";

/** Where the buttons of a container are written among its options. */
const BUTTONS = ["buttons", "items"] as const;
/** What a new button is drawn with: an arrow after its text. */
const NEW_BUTTON = { icon: "FiArrowRight", iconPosition: "end" } as const;

/** Where a button leads in a language, and how it opens it. */
export interface ButtonTarget {
  open: ContainerButtonOpen;
  /** The id of a page of the documentation. */
  route?: number;
  /** The id of a heading, of that page or else of the one being read. */
  anchor?: string;
  /** An address, when it leads out of the documentation. */
  url?: string;
}

/** What is done to the buttons of a container. */
export type ButtonChange =
  /** One more at the end, which goes to a page until it is told where else. */
  | { kind: "add"; labels: Readonly<Record<string, string>>; route: number }
  | { kind: "copy"; position: number }
  | { kind: "remove"; position: number }
  | { kind: "move"; position: number; step: 1 | -1 }
  | { kind: "target"; position: number; language: string; target: ButtonTarget };

/** The buttons a page draws of a container, as they are written. */
export function buttonsOf(files: Project, drawn: ShownContainer): JsonValue[] {
  const items = valueAt(toldOptions(files, drawn), BUTTONS);
  return Array.isArray(items) ? items : [];
}

/** The page whose points a button leads to when it names no other: the one that shows its container, or the container itself while it is one of the pages of another. */
export const pageOfButton = ({ container, owner, block }: ShownContainer): number => (owner ? container.id : block?.pageId ?? container.id);

/** How a button opens what it leads to when it does not say: an address in a tab of its own, and the rest where it is read. */
const usualOpen = ({ url }: Pick<ButtonTarget, "url">): ContainerButtonOpen => (url === undefined ? "direct" : "newTab");

/** Where a button leads in a language, as the page follows it. */
export function buttonTarget(button: JsonValue | undefined, language: string): ButtonTarget {
  const written = isJsonObject(button) ? button : {};
  const anchor = plainText(saidIn(written.anchor, language));
  const url = plainText(saidIn(written.url, language));
  const target = { ...(typeof written.route === "number" && { route: written.route }), ...(anchor && { anchor }), ...(url && { url }) };
  return { ...target, open: isOneOf(CONTAINER_BUTTON_OPENS, written.open) ? written.open : usualOpen(target) };
}

/** What a button is changed in. */
interface ButtonPlace {
  files: Project;
  /** The page whose points it leads to when it names no other. */
  page: number;
}

/** What leads to a heading in every language, each by its own id of it. A language whose text has other headings keeps the one it led to. */
function anchorIn({ files, page }: ButtonPlace, before: JsonValue | undefined, { language, id }: { language: string; id: string }): JsonValue {
  const same = headingInLanguages(files, page, { language, id });
  const said = { ...Object.fromEntries(projectLanguages(files).map(other => [other, same[other] ?? saidIn(before, other) ?? id])), [language]: id };
  return Object.values(said).every(other => other === id) ? id : said;
}

/** A button that leads somewhere else. The other languages go to the same heading, and keep an address of their own. */
function withTarget(place: ButtonPlace, button: JsonValue, { language, target }: Extract<ButtonChange, { kind: "target" }>): JsonObject {
  const { route, anchor, url, open: _open, ...kept } = isJsonObject(button) ? button : {};
  const { files, page } = place;
  const addressIn = (value: string): JsonValue => (url === undefined ? value : withSaidIn(url, { language, value, languages: projectLanguages(files), isTogether: true }));
  const isSameHeading = target.route === route && target.anchor === saidIn(anchor, language);
  const headingOf = (id: string): JsonValue => (anchor !== undefined && isSameHeading ? anchor : anchorIn({ files, page: target.route ?? page }, anchor, { language, id }));
  return {
    ...kept,
    ...(target.route !== undefined && { route: target.route }),
    ...(target.anchor && { anchor: headingOf(target.anchor) }),
    ...(target.url && { url: addressIn(target.url) }),
    ...(target.open !== usualOpen(target) && { open: target.open }),
  };
}

function changedButtons(place: ButtonPlace, items: readonly JsonValue[], change: ButtonChange): JsonValue[] {
  if (change.kind === "add") return [...items, { label: { ...change.labels }, ...NEW_BUTTON, route: change.route }];
  const { position } = change;
  if (!(position in items)) throw new StudioError("unknownPart");
  if (change.kind === "copy") return items.flatMap((item, at) => (at === position ? [item, structuredClone(item)] : [item]));
  if (change.kind === "remove") return items.filter((_, at) => at !== position);
  if (change.kind === "target") return items.map((item, at) => (at === position ? withTarget(place, item, change) : item));
  const moved = withMovedItem([...items], [], { from: position, to: position + change.step });
  return Array.isArray(moved) ? moved : [...items];
}

/** The documentation after a change to the buttons a page draws of a container. */
export function withButtonChange(files: Project, drawn: ShownContainer, change: ButtonChange): Project {
  const items = changedButtons({ files, page: pageOfButton(drawn) }, buttonsOf(files, drawn), change);
  return withOwnOption(files, drawn, { path: BUTTONS, value: items, isUsual: items.length === 0 });
}
