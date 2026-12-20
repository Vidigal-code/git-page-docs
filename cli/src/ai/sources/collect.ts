import { describeConnectionFailure, isConnectionFailure } from "../../connection";
import { UsageError } from "../../errors";
import { GitHubSources, parseGitHubAddress } from "./github";
import { type LocalProject, localSources } from "./local";
import type { SourceFile } from "./source-file";
import { webSource } from "./web";

/** Where the paths of a project are read from. */
export interface SourceReaders extends LocalProject {
  fetch: typeof fetch;
  env: NodeJS.ProcessEnv;
}

export interface SourceCollection {
  files: SourceFile[];
  /** What the person should know about how the sources were read. */
  notices: string[];
}

const WEB_ADDRESS = /^https?:\/\//i;

/** Reads what one path names; an address that cannot be reached is told in one line. */
async function reached<T>(written: string, reading: Promise<T>): Promise<T> {
  try {
    return await reading;
  } catch (error) {
    if (!isConnectionFailure(error)) throw error;
    throw new UsageError(describeConnectionFailure(error, { target: written }), { cause: error });
  }
}

/**
 * Everything the paths of a project name, each file once: folders and files
 * of the project, repositories, folders and files of GitHub, and pages of the
 * web. Files keep the order of the paths that named them.
 */
export async function collectSources(paths: readonly string[], readers: SourceReaders): Promise<SourceCollection> {
  const github = new GitHubSources(readers);
  const byName = new Map<string, SourceFile>();
  const notices = new Set<string>();
  const keep = (files: readonly SourceFile[]): void => {
    for (const file of files) if (!byName.has(file.name)) byName.set(file.name, file);
  };
  for (const written of paths) {
    const address = WEB_ADDRESS.test(written) ? parseGitHubAddress(written) : undefined;
    if (address) {
      const remote = await reached(written, github.sources(address));
      keep(remote.files);
      for (const notice of remote.notices) notices.add(notice);
    } else if (WEB_ADDRESS.test(written)) {
      keep([await reached(written, webSource(written, readers.fetch))]);
    } else {
      keep(await localSources(written, readers));
    }
  }
  if (byName.size === 0) throw new UsageError(`Nothing to document was found in ${paths.join(", ")}. Check the paths of the project with "gitpagedocs config".`);
  return { files: [...byName.values()], notices: [...notices] };
}
