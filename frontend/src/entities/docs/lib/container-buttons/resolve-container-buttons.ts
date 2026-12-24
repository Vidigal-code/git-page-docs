import siteBaseline from "@/shared/config/site-baseline.json";
import type {
  ContainerButtonIconPosition,
  ContainerButtonOpen,
  ContainerButtonPlacement,
  ContainerButtonsDefaults,
  ContainerButtonsOptions,
  ContainerButtonsSettings,
  ResolvedContainerButton,
} from "../../model/types/container-buttons";
import type { HomeActionStyle } from "../../model/types/home";
import type { LanguageCode } from "../../model/types/site";
import { isRecord, oneOf, type ConfigRecord } from "../config/config-value-reader";
import { isAlignment, isSwitch, isWrittenText } from "../config/option-checks";

type Places = Required<ContainerButtonsDefaults>;

const SHIPPED = siteBaseline.containerButtons as Places;
/** What an address a button opens may be: a page of the web, a message, a call, or a path of the site. Anything else could run a script. */
const ADDRESS_PROTOCOLS: ReadonlySet<string> = new Set(["http:", "https:", "mailto:", "tel:"]);
/** Where a path of the site is read from, only to tell whether it is one. */
const SITE_ORIGIN = "https://site.invalid/";

const isPlacement = oneOf<ContainerButtonPlacement>({ top: true, bottom: true, both: true });
const isOpen = oneOf<ContainerButtonOpen>({ direct: true, sameTab: true, newTab: true, inPage: true });
const isStyle = oneOf<HomeActionStyle>({ primary: true, secondary: true });
const isIconPosition = oneOf<ContainerButtonIconPosition>({ start: true, end: true });

function withPlaces(before: Places, written: unknown): Places {
  if (!isRecord(written)) return before;
  return {
    enabled: isSwitch(written.enabled) ? written.enabled : before.enabled,
    alignment: isAlignment(written.alignment) ? written.alignment : before.alignment,
    placement: isPlacement(written.placement) ? written.placement : before.placement,
  };
}

/** What a text says in a language: the one written for it, or else the English one, or the one written for all of them. */
function textIn(written: unknown, language: LanguageCode): string | undefined {
  const text = isRecord(written) ? [written[language], written.en].find(isWrittenText) : written;
  return isWrittenText(text) ? text.trim() : undefined;
}

/** Whether a button can open an address. */
export function isButtonAddress(url: string): boolean {
  return URL.canParse(url, SITE_ORIGIN) && ADDRESS_PROTOCOLS.has(new URL(url, SITE_ORIGIN).protocol);
}

/** Where a button leads, in a language. */
type Destination = Pick<ResolvedContainerButton, "route" | "anchor" | "url">;

/** A page of the documentation, or else an address: what a button that says both leads to is the page. */
function destinationOf(written: ConfigRecord, language: LanguageCode): Destination {
  const { route } = written;
  const anchor = textIn(written.anchor, language);
  const heading = anchor === undefined ? {} : { anchor };
  if (typeof route === "number" && Number.isSafeInteger(route)) return { route, ...heading };
  const url = textIn(written.url, language);
  return url !== undefined && isButtonAddress(url) ? { url, ...heading } : heading;
}

/** How a button opens what it leads to: as it says, where that can be, or else an address leaves the documentation and the rest stays in it. */
function openOf(written: unknown, { route, anchor, url }: Destination): ContainerButtonOpen {
  if (isOpen(written) && (written !== "inPage" || url !== undefined)) return written;
  return route === undefined && anchor === undefined ? "newTab" : "direct";
}

function resolveButton(written: unknown, position: number, language: LanguageCode): ResolvedContainerButton | string {
  const name = `buttons.items[${position}]`;
  if (!isRecord(written)) return `"${name}" must be an object`;
  const label = textIn(written.label, language);
  const icon = isWrittenText(written.icon) ? written.icon.trim() : undefined;
  const destination = destinationOf(written, language);
  if (Object.keys(destination).length === 0) return `"${name}" must say where it leads: a "route", an "anchor" or a "url" of the web`;
  if (label === undefined && icon === undefined) return `"${name}" must have a "label" or an "icon"`;
  return {
    position,
    ...(label !== undefined && { label }),
    ...(icon !== undefined && { icon }),
    iconPosition: isIconPosition(written.iconPosition) ? written.iconPosition : "start",
    style: isStyle(written.style) ? written.style : "primary",
    open: openOf(written.open, destination),
    ...destination,
  };
}

/**
 * The buttons a container shows in a language, or nothing when it has none.
 * Where they stand is what the route says, or else the site, or else what is
 * shipped. A button that is not written whole is left out, and what it lacks
 * is said among the issues.
 */
export function resolveContainerButtons(
  site: ContainerButtonsDefaults | undefined,
  route: ContainerButtonsOptions | undefined,
  language: LanguageCode,
): ContainerButtonsSettings | undefined {
  const { enabled, ...places } = withPlaces(withPlaces(SHIPPED, site), route);
  const written: unknown = isRecord(route) ? route.items : undefined;
  if (!enabled || !Array.isArray(written)) return undefined;
  const items: ResolvedContainerButton[] = [];
  const issues: string[] = [];
  for (const [position, entry] of written.entries()) {
    if (isRecord(entry) && entry.enabled === false) continue;
    const button = resolveButton(entry, position, language);
    if (typeof button === "string") issues.push(button);
    else items.push(button);
  }
  return items.length + issues.length > 0 ? { ...places, items, issues } : undefined;
}
