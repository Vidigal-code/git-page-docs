import { STANDARD_PROJECT_FOLDERS } from "@gitpagedocs/tools/config-format";
import type { LayoutsSettings, LoadedLayouts } from "@/entities/docs";
import { loadLayoutsAndThemes } from "@/entities/docs/server";

/** The layouts a documentation kept in the workspace is drawn with, read while its page is built. `settings` is what its site says about where they are. */
export function loadWorkspaceLayouts(settings: LayoutsSettings): Promise<LoadedLayouts> {
  return loadLayoutsAndThemes({ settings, folders: STANDARD_PROJECT_FOLDERS });
}
