import { execFile } from "node:child_process";
import { access, constants, realpath } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import type { ServerContext } from "./context";

const MAX_CONTEXT = 24_000;
const MAX_DOC_FILES = 40;
const MAX_DOC_BYTES = 40_000;
const GIT_BINARY = process.platform === "win32" ? "git.exe" : "git";
const runFile = promisify(execFile);

function clamp(text: string): string {
  return text.length > MAX_CONTEXT ? `${text.slice(0, MAX_CONTEXT)}\n…[truncated]` : text;
}

export async function repoListing(ctx: ServerContext): Promise<string> {
  const files = await ctx.files.list(".", { recursive: true, maxEntries: 400 });
  return `Project files:\n${files.join("\n")}`;
}

export async function fileContext(ctx: ServerContext, path: string): Promise<string> {
  return clamp(`File: ${path}\n\n${await ctx.files.read(path)}`);
}

export async function packageContext(ctx: ServerContext): Promise<string> {
  const manifest = await ctx.files.readOptional("package.json");
  return manifest === undefined ? "" : `package.json:\n${manifest}`;
}

async function findGit(root: string): Promise<string | undefined> {
  const project = await realpath(root);
  for (const directory of (process.env.PATH ?? "").split(path.delimiter)) {
    if (!path.isAbsolute(directory)) continue;
    try {
      const executable = await realpath(path.join(directory, GIT_BINARY));
      const relative = path.relative(project, executable);
      if (!relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)) continue;
      await access(executable, constants.X_OK);
      return executable;
    } catch {
      // A PATH entry may be absent or contain no executable Git binary.
      continue;
    }
  }
  return undefined;
}

export async function gitLog(ctx: ServerContext, count = 50): Promise<string> {
  const executable = await findGit(ctx.root);
  if (!executable) return "";
  try {
    const { stdout } = await runFile(executable, ["log", "--oneline", "-n", String(count)], { cwd: ctx.root, windowsHide: true });
    const commits = stdout.trim();
    return commits ? `Recent commits:\n${commits}` : "";
  } catch {
    // Projects without a commit history fall back to the file listing.
    return "";
  }
}

export async function docsContext(ctx: ServerContext, dir = "."): Promise<string> {
  const files = (await ctx.files.list(dir, { recursive: true, maxEntries: 2000 })).filter((f) =>
    /\.(md|markdown|mdx)$/i.test(f),
  );
  let context = "";
  for (const file of files.slice(0, MAX_DOC_FILES)) {
    try {
      const content = await ctx.files.read(file, MAX_DOC_BYTES);
      context += `${context ? "\n\n" : ""}### ${file}\n${content}`;
    } catch {
      /* skip unreadable */
    }
    if (context.length > MAX_CONTEXT) break;
  }
  return clamp(context);
}

export { clamp };
