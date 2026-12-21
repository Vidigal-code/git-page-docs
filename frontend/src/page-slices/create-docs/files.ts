import { unzipSync } from "fflate";
import { pageDirectory, registerPage, root, versionPath, type Project } from "./project";
import type { Entries } from "./archives";

const maxBytes = 32 * 1024 * 1024;
const maxFiles = 2000;

export function checkPath(path: string): string {
  const parts = path.split("/");
  if (path.length > 512 || parts.some(part => !part || part.startsWith(".") || /[\\:*?"<>|]/.test(part) || /[. ]$/.test(part)
    || Array.from(part).some(char => (char.codePointAt(0) ?? 0) < 32))) {
    throw new Error("Invalid file path");
  }
  return path;
}

export function decode(path: string, bytes: Uint8Array): string | Uint8Array {
  if (!/\.(md|txt|json|mmd|html?|xml|css|js|ts|svg|c|cpp|cs|go|java|py|rs)$/i.test(path)) return bytes;
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
}

export function encode(files: Project): Entries {
  const encoder = new TextEncoder();
  return Object.fromEntries(Object.entries(files).map(([name, body]) =>
    [checkPath(name), typeof body === "string" ? encoder.encode(body) : body]));
}

export async function readFiles(input: File[]): Promise<Project> {
  const files: Project = {};
  let total = 0;
  let count = 0;
  function reserve(path: string, size: number): boolean {
    if (path.endsWith("/")) return false;
    checkPath(path);
    total += size;
    if (++count > maxFiles || total > maxBytes) throw new Error("Import limit is 32 MiB and 2,000 files");
    return true;
  }
  for (const file of input) {
    const path = file.webkitRelativePath || file.name;
    if (!reserve(path, file.size)) continue;
    const data = new Uint8Array(await file.arrayBuffer());
    const entries = !file.webkitRelativePath && /\.zip$/i.test(path)
      ? unzipSync(data, { filter: entry => reserve(entry.name, entry.originalSize) })
      : { [path]: data };
    for (const [key, bytes] of Object.entries(entries)) {
      const index = key.split("/").indexOf("gitpagedocs");
      const name = index < 0 ? key : key.split("/").slice(index).join("/");
      if (Object.hasOwn(files, name)) throw new Error("Duplicate file " + name);
      files[name] = decode(name, bytes);
    }
  }
  return files;
}

export function mergeFiles(project: Project, incoming: Project, language: string): Project {
  if (incoming[root]) {
    versionPath(incoming);
    return incoming;
  }
  let next = project;
  const base = pageDirectory(project, language);
  for (const [path, body] of Object.entries(incoming)) {
    const file = checkPath(base + path);
    if (path.startsWith("gitpagedocs/")) {
      next = { ...next, [path]: body };
    } else if (/\.md$/i.test(path) && typeof body === "string") {
      const title = path.split("/").pop()!.slice(0, -3);
      next = registerPage(next, { title, language, body, file });
    } else {
      next = { ...next, [file]: body };
    }
  }
  return next;
}

type Picker = () => Promise<FileSystemDirectoryHandle>;
export async function exportFolder(files: Entries): Promise<void> {
  const browser = window as Window & { showDirectoryPicker?: Picker };
  if (!browser.showDirectoryPicker) throw new Error("Folder export is unavailable here. Download ZIP instead.");
  const parent = await browser.showDirectoryPicker();
  const target = await parent.getDirectoryHandle("docs-" + Date.now(), { create: true });
  for (const [path, bytes] of Object.entries(files)) {
    const parts = checkPath(path).split("/");
    const name = parts.pop()!;
    let dir = target;
    for (const part of parts) dir = await dir.getDirectoryHandle(part, { create: true });
    const handle = await dir.getFileHandle(name, { create: true });
    const stream = await handle.createWritable();
    await stream.write(new Uint8Array(bytes));
    await stream.close();
  }
}
