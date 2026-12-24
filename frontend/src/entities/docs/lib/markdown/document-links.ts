import { LANGUAGE_URL_PARAM, MENU_URL_PARAM, PAGE_URL_PARAM } from "@/shared/config/constants";
import type { ContentTypeRouteConfig } from "../../model/types/config";
import type { LanguageCode } from "../../model/types/site";
import { withLinkAddresses } from "./link-addresses";

/** Where the files of a documentation are read from, only for the address of one to be read from the place of another. */
const ROOT = "https://documentation.invalid/";
/** An address with no file in it: a heading of the text itself, or another view of its page. */
const NAMES_NO_FILE = /^(?:[#?]|$)/;

/** A route that shows a file, one for each language: a document, or the PDF, the video or the audio it plays. */
type DocumentRoute = Pick<ContentTypeRouteConfig, "id" | "path" | "pdf" | "video" | "audio">;

/** The page that shows a file, and the languages it shows it in. */
interface DocumentPage {
  id: number;
  languages: LanguageCode[];
}

/** The page that shows each file of a documentation, by the place of the file. */
export type DocumentPages = ReadonlyMap<string, DocumentPage>;

/** The place an address names, read from another one; nothing for an address outside the documentation. */
function placeOf(address: string, from = ROOT): URL | undefined {
  if (!URL.canParse(address, from)) return undefined;
  const place = new URL(address, from);
  return place.href.startsWith(ROOT) ? place : undefined;
}

/** The files a route shows, by the language of each. The music of a page is not what the page shows. */
const filesOf = ({ path, pdf, video, audio }: DocumentRoute): [LanguageCode, string][] =>
  [path, pdf?.pathPdf, video?.pathVideo, audio && "pathAudio" in audio ? audio.pathAudio : undefined].flatMap(files => Object.entries(files ?? {}));

/** The pages that show the files of these routes. A file several routes show is known by the first of them. */
export function documentPages(routes: Iterable<DocumentRoute>): DocumentPages {
  const pages = new Map<string, DocumentPage>();
  for (const route of routes) {
    const { id } = route;
    for (const [language, file] of filesOf(route)) {
      const place = placeOf(file)?.pathname;
      if (place === undefined) continue;
      const known = pages.get(place);
      if (!known) pages.set(place, { id, languages: [language] });
      else if (known.id === id) known.languages.push(language);
    }
  }
  return pages;
}

interface LinkedDocument {
  /** The file of the text. */
  path: string;
  language: LanguageCode;
  pages: DocumentPages;
}

/**
 * Leads the links of a text to other files of the documentation to the pages
 * that show them. A text links to a file from its own place, as it does where
 * its files are kept, and a page of the site has another address.
 */
export function linkDocuments(html: string, { path, language, pages }: LinkedDocument): string {
  const from = placeOf(path)?.href;
  return withLinkAddresses(html, (address) => {
    const file = NAMES_NO_FILE.test(address) ? undefined : placeOf(address, from);
    const page = file && pages.get(file.pathname);
    if (!page) return undefined;
    const shown = page.languages.includes(language) ? language : page.languages[0];
    const query = new URLSearchParams({ [MENU_URL_PARAM]: shown, [LANGUAGE_URL_PARAM]: shown, [PAGE_URL_PARAM]: String(page.id) });
    return `?${query.toString()}${file.hash}`;
  });
}
