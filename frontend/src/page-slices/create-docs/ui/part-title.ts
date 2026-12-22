import { fill, type StudioTexts } from "../content";
import type { ContainerSummary } from "../model/containers";
import type { PartRef } from "../model/parts";
import { localized } from "../model/project";

/** What the name of a part is made of. */
export interface PartNames {
  texts: StudioTexts;
  /** The containers of the documentation, for the title of the one named. */
  containers: readonly ContainerSummary[];
  /** The language of the user. */
  language: string;
}

/** What a page made of containers is called: it has no title of its own, only its number. */
export function pageTitle(texts: StudioTexts, id: number): string {
  return fill(texts.parts.page, { name: `#${id}` });
}

/** What a part of the documentation is called where it is edited or removed. */
export function partTitle(ref: PartRef, { texts, containers, language }: PartNames): string {
  if (ref.kind === "container") {
    const title = containers.find(container => container.type === ref.type && container.id === ref.id)?.title ?? {};
    return fill(texts.parts.container, { type: texts.types[ref.type], name: localized(title, language) || `#${ref.id}` });
  }
  if (ref.kind === "page") return pageTitle(texts, ref.id);
  if (ref.kind === "file") return fill(texts.parts.file, { name: ref.path });
  if (ref.kind === "site" && ref.section) return fill(texts.sectionTitle, { name: texts.sections[ref.section] });
  return texts.parts[ref.kind];
}
