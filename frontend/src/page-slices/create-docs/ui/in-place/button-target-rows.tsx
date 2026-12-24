"use client";

import { useMemo, useState } from "react";
import { isButtonAddress, type ContainerButtonOpen } from "@/entities/docs";
import { ModalSelect } from "@/shared/ui/modal-select";
import type { StudioTexts } from "../../content";
import type { Choice } from "../../model/form";
import type { ButtonTarget } from "../../model/in-place/page-buttons";
import { LiveInput, PanelRow } from "./setting-controls";

/** What a button may lead to. */
const LEADS = ["page", "heading", "address"] as const;
type Lead = (typeof LEADS)[number];

/** How each of them can be opened. */
const OPENS: Readonly<Record<Lead, readonly ContainerButtonOpen[]>> = {
  page: ["direct", "newTab"],
  heading: ["direct", "newTab"],
  address: ["newTab", "sameTab", "inPage"],
};

function leadOf({ url, anchor, route }: ButtonTarget): Lead {
  if (url !== undefined) return "address";
  return anchor !== undefined && route === undefined ? "heading" : "page";
}

/** What a documentation has for a button to lead to. */
export interface ButtonDestinations {
  /** The page being read. */
  page: number;
  /** Every page, by its id. */
  pagesOf: () => readonly Choice[];
  /** The headings of a page, by their ids; none for a page that is not a document. */
  headingsOf: (page: number) => readonly Choice[];
}

interface ButtonTargetRowsProps {
  target: ButtonTarget;
  destinations: ButtonDestinations;
  texts: StudioTexts;
  onWrite: (target: ButtonTarget) => void;
  /** Told of an address that no button opens. */
  onRefuse: (address: string) => void;
}

/** Where a button leads: a page of the documentation, a point of the page being read or an address, and how it opens it. */
export function ButtonTargetRows({ target, destinations, texts, onWrite, onRefuse }: Readonly<ButtonTargetRowsProps>) {
  const words = texts.inPlace;
  /** What was chosen of the three, while nothing of its kind is written yet: a button with no address is not on the page. */
  const [chosen, setChosen] = useState<Lead | null>(null);
  const lead = chosen ?? leadOf(target);
  const { page, pagesOf, headingsOf } = destinations;
  const route = target.route ?? page;
  const pages = useMemo(pagesOf, [pagesOf]);
  /** The points of the page being read, and of the one the button leads to. */
  const own = useMemo(() => headingsOf(page), [headingsOf, page]);
  const headings = useMemo(() => (lead === "page" && route !== page ? headingsOf(route) : own), [headingsOf, lead, own, page, route]);
  const isOffered = (other: Lead): boolean => other !== "heading" || other === lead || own.length > 0;

  const choose = (next: Lead): void => {
    setChosen(next === "address" ? next : null);
    if (next === "page") onWrite({ open: "direct", route });
    if (next === "heading") onWrite({ open: "direct", anchor: own[0]?.id });
  };
  const write = (address: string): void => {
    const url = address.trim();
    if (url === "" || !isButtonAddress(url)) {
      onRefuse(url);
      return;
    }
    setChosen(null);
    onWrite({ open: target.url === undefined ? "newTab" : target.open, url });
  };
  const startOfPage: Choice = { id: "", label: words.startOfPage };
  const opens = OPENS[lead].includes(target.open) ? OPENS[lead] : [target.open, ...OPENS[lead]];

  return (
    <>
      <PanelRow label={words.leadsTo}>
        <ModalSelect label={words.leadsTo} closeLabel={texts.close} value={lead} options={LEADS.filter(isOffered).map(id => ({ id, label: words.leads[id] }))}
          onValueChange={id => choose(LEADS.find(other => other === id) ?? lead)} />
      </PanelRow>
      {lead === "page" && (
        <PanelRow label={words.buttonPage} isWide>
          <ModalSelect label={words.buttonPage} closeLabel={texts.close} value={String(route)} options={pages} onValueChange={id => onWrite({ open: target.open, route: Number(id) })} />
        </PanelRow>
      )}
      {lead !== "address" && headings.length > 0 && (
        <PanelRow label={words.buttonHeading} isWide>
          <ModalSelect label={words.buttonHeading} closeLabel={texts.close} value={target.anchor ?? ""} options={lead === "page" ? [startOfPage, ...headings] : headings}
            onValueChange={anchor => onWrite({ open: target.open, ...(lead === "page" && { route }), ...(anchor && { anchor }) })} />
        </PanelRow>
      )}
      {lead === "address" && (
        <PanelRow label={words.address} isWide>
          <LiveInput label={words.address} placeholder="https://" value={target.url ?? ""} onWrite={write} />
        </PanelRow>
      )}
      {(lead !== "address" || target.url !== undefined) && (
        <PanelRow label={words.opens}>
          <ModalSelect label={words.opens} closeLabel={texts.close} value={target.open} options={opens.map(id => ({ id, label: words.opensAs[id] }))}
            onValueChange={id => onWrite({ ...target, open: opens.find(open => open === id) ?? target.open })} />
        </PanelRow>
      )}
    </>
  );
}
