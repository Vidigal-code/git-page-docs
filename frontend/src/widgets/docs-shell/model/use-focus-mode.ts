import { useMemo, useState } from "react";
import type { FocusModeOptions } from "@/entities/docs";
import { headingIn } from "@/features/route-guide";
import { resolveFocusNavigationIndex, type FocusNavigationTarget } from "./focus-navigation";
import type { SoughtHeading } from "./use-sought-heading";

const HEADING = /^H[1-6]$/;

function partOf(html: string): HTMLTemplateElement {
  const part = document.createElement("template");
  part.innerHTML = html;
  return part;
}

/** The sections of a document: what stands before its first heading, and then each heading with what follows it. A heading inside of something else, as a quote, starts none. */
function splitIntoSections(html: string): string[] {
  const { content } = partOf(html);
  const sections: HTMLTemplateElement[] = [];
  // Each part leaves the document for the section it is of, until none is left.
  while (content.firstChild) {
    if (sections.length === 0 || HEADING.test(content.firstChild.nodeName)) sections.push(partOf(""));
    sections.at(-1)?.content.append(content.firstChild);
  }
  return sections.map((section) => section.innerHTML.trim()).filter(Boolean);
}

/** The place of the section that has a heading, when one has it. */
function sectionWith(sections: readonly string[], headingId: string): number | undefined {
  const place = sections.findIndex((section) => headingIn(partOf(section).content, headingId));
  return place < 0 ? undefined : place;
}

interface FocusModeSettings extends Pick<FocusModeOptions, "sectionNavigationEnabled"> {
  /** The heading the reader asked for: its section is the one shown. */
  sought?: SoughtHeading | null;
}

export function useFocusMode(markdownHtml: string, documentId = markdownHtml, { sectionNavigationEnabled = true, sought = null }: FocusModeSettings = {}) {
  const [focusModeOpen, setFocusModeOpen] = useState(false);
  const hasSections = focusModeOpen && sectionNavigationEnabled;
  const focusModePages = useMemo(() => (hasSections ? splitIntoSections(markdownHtml) : [markdownHtml]), [hasSections, markdownHtml]);
  const [position, setPosition] = useState({ documentId, sought, index: 0 });
  const isSought = sought !== null && sought !== position.sought;
  if (isSought || position.documentId !== documentId) {
    const kept = position.documentId === documentId ? position.index : 0;
    setPosition({ documentId, sought, index: (isSought ? sectionWith(focusModePages, sought.id) : undefined) ?? kept });
  }
  const safeFocusModePageIndex =
    position.documentId === documentId && position.index >= 0 && position.index < focusModePages.length ? position.index : 0;
  const focusModeCurrentHtml = focusModePages[safeFocusModePageIndex] ?? markdownHtml;
  const visibleMarkdown = focusModeOpen
    ? { html: focusModeCurrentHtml, documentId: `${documentId}:section:${safeFocusModePageIndex}` }
    : { html: markdownHtml, documentId };
  const canFocusModeGoPrevious = safeFocusModePageIndex > 0;
  const canFocusModeGoNext = safeFocusModePageIndex < focusModePages.length - 1;

  function openFocusMode() {
    setPosition({ documentId, sought, index: 0 });
    setFocusModeOpen(true);
  }

  function closeFocusMode() {
    setFocusModeOpen(false);
  }

  function onFocusModeNavigate(target: FocusNavigationTarget) {
    setPosition((previous) => {
      const index = resolveFocusNavigationIndex({ target, currentIndex: previous.documentId === documentId ? previous.index : 0, count: focusModePages.length });
      return index < 0 ? previous : { ...previous, documentId, index };
    });
  }

  return {
    focusModeOpen,
    setFocusModeOpen,
    focusModePages,
    safeFocusModePageIndex,
    focusModeCurrentHtml,
    visibleMarkdown,
    canFocusModeGoPrevious,
    canFocusModeGoNext,
    openFocusMode,
    closeFocusMode,
    onFocusModeNavigate,
  };
}
