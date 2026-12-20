import type { CliContext } from "../context";
import { readPackageInfo } from "../package-info";
import { type Published, findPublished } from "../update/registry";
import { compareVersions } from "../update/versions";

const LOOKUP_TIMEOUT_MS = 6_000;
const LATEST_TAG = "latest";

function latestLine(published: Published, packageName: string): string {
  if (published.status === "found") return published.version;
  if (published.status === "missing") return `not published (the registry has no ${packageName})`;
  return "unknown (the npm registry could not be reached)";
}

function adviceLines(published: Published, context: CliContext, packageName: string): string[] {
  if (published.status === "missing") return [];
  const ahead = published.status === "found" ? compareVersions(context.version, published.version) : -1;
  if (ahead > 0) return ["", "  This version is newer than the latest published one."];
  if (ahead === 0) return ["", "  Already on the latest published version."];
  const target = published.status === "found" ? published.version : LATEST_TAG;
  return ["", "  To update the global CLI:", `    npm i -g ${packageName}@${target}`, "  Or, in a project:", `    npm i -D ${packageName}@${target}`];
}

/** `gitpagedocs update`: the installed version, the newest published one and how to install it. */
export async function runUpdate(context: CliContext): Promise<void> {
  const { name } = await readPackageInfo(context.packageDir);
  const published = await findPublished(context, { packageName: name, timeoutMs: LOOKUP_TIMEOUT_MS });
  context.out.line(
    ["", `  Installed: gitpagedocs ${context.version}  (${name})`, `  Latest:    ${latestLine(published, name)}`, ...adviceLines(published, context, name), ""].join("\n"),
  );
}
