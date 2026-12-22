import type { JsonContextReport, JsonContextSkip } from "@gitpagedocs/tools/json-context";
import type { Repository } from "../publish/git";
import { siteUrl } from "../publish/site-address";

const WRITTEN = "JSON context written, the whole documentation in one file for each language:";

/** Why a site that exists got no JSON context, as a person is told. */
const SKIP_REASONS: Record<Exclude<JsonContextSkip, "noSite">, string> = {
  disabled: '"site.jsonContext.enabled" is off in the configuration of the site.',
  passwordProtected:
    'the site asks for a password, and the file would be open to everyone who reaches it. Set "site.jsonContext.include.protectedPages" to write it all the same.',
  noVersions: "the site lists no version whose configuration can be read.",
};

/**
 * The address the site of a project is published at, which the JSON context
 * links its pages from: the one of its repository, under the folder it is
 * published in. Unknown while the repository is.
 */
export function publishedAddress(repository: Repository | undefined, publishPath = ""): string | undefined {
  return repository ? siteUrl(repository, publishPath) : undefined;
}

/** The files a run wrote the JSON context to; nothing when it wrote none. */
export function writtenContextLines({ files }: JsonContextReport): string[] {
  return files.length > 0 ? [`  ${WRITTEN}`, ...files.map((file) => `    ${file}`)] : [];
}

/** What a run that was asked for the JSON context tells: the files, or why there are none. */
export function contextReportLines(report: JsonContextReport): string[] {
  const { skipped } = report;
  return skipped && skipped !== "noSite" ? [`  Nothing was written: ${SKIP_REASONS[skipped]}`] : writtenContextLines(report);
}
