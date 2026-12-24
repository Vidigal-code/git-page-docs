import { STANDARD_PROJECT_FOLDERS } from "@gitpagedocs/tools/config-format";
import type { LoadedDocsData } from "../model/types";
import { planLayouts } from "./layouts/plan-layouts";
import { readMemoryLayouts, type LoadedLayouts } from "./layouts/read-layouts";
import { loadSourceDocsData } from "./load-remote-docs-data-client";

/** A documentation kept in the memory of the page that edits it, and what the page draws it with. */
export interface MemoryDocs {
  /** The text of a file by its path; null when the documentation has no such text. */
  readFile: (path: string) => string | null;
  /** The layouts the page already has: a documentation with none of its own is drawn with them. */
  layouts: LoadedLayouts;
  /** The address the page has for a file it keeps (a picture, a document); one without an address is fetched from the site. */
  fileAddress?: (path: string) => string | undefined;
  /** Draws a Markdown document as the page that edits it needs it, one with nothing written in it too; as the site draws it when omitted. */
  renderMarkdown?: (markdown: string) => string;
}

/**
 * Loads a documentation as the page has it in memory, the way one of a
 * repository is loaded, so that what is edited is drawn as it will be
 * published. Null when it has no main configuration.
 *
 * What is written or brought into the page is not the site itself: it says so
 * ("memory"), and is trusted as little as a repository that is visited. It
 * shows the version its settings name and offers no other, since each version
 * of a site is a page of its own and the page that edits has one address.
 */
export async function loadMemoryDocsData({ readFile, layouts, fileAddress, renderMarkdown }: MemoryDocs): Promise<LoadedDocsData | null> {
  const read = async (path: string): Promise<string | null> => readFile(path);
  const data = await loadSourceDocsData({
    folders: STANDARD_PROJECT_FOLDERS,
    readFile: read,
    readFreshFile: read,
    document: { source: "local", fileAddress },
    loadLayouts: (site, folders) => readMemoryLayouts(planLayouts(site, folders), read, layouts),
    repository: { requested: false, hasGitPageDocs: true, source: "memory" },
    renderMarkdown,
  }, {});
  return data && { ...data, availableVersions: data.activeVersion ? [data.activeVersion] : [] };
}
