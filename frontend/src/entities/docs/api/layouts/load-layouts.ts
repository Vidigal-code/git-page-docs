import { toRawGithubUrl } from "@/shared/lib/remote/github-url";
import { readLocalText } from "../io/file-reader";
import { readRepositoryFile } from "../io/project-repository";
import { tryFetchText } from "../io/remote-fetcher";
import { planLayouts, type LayoutsFolders, type LayoutsSettings } from "./plan-layouts";
import { readLayouts, type LoadedLayouts } from "./read-layouts";

interface LoadLayoutsOptions {
  settings: LayoutsSettings;
  /** The repository whose documentation is shown; absent for the project in the workspace. */
  repository?: { owner: string; repo: string };
  /** What the project file of the repository says about its layouts. */
  folders: LayoutsFolders;
}

/** The plain request: the build prerenders these pages, which an uncached one would prevent. */
const request = (url: string): Promise<Response> => fetch(url);

/** Loads the layouts of a documentation while its pages are built. */
export function loadLayoutsAndThemes({ settings, repository, folders }: LoadLayoutsOptions): Promise<LoadedLayouts> {
  return readLayouts(planLayouts(settings, folders), {
    readAddress: (url) => tryFetchText(toRawGithubUrl(url)),
    readPath: repository ? (path) => readRepositoryFile(repository, path, request) : readLocalText,
  });
}
