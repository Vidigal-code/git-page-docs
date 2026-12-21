import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { notFound } from "next/navigation";
import { isRepositorySearchEnabled } from "@/shared/lib/repository-search";
import { Studio, decode, folder, format, root, version, type Project } from "@/page-slices/create-docs";

export const dynamic = "force-static";
export const metadata = { title: "Create documentation" };

export default function CreateDocs() {
  if (!isRepositorySearchEnabled()) notFound();
  const base = resolve(process.cwd(), "tools");
  const config = JSON.parse(readFileSync(join(base, root), "utf8"));
  config.versionControl.versions = config.versionControl.versions.filter((entry: { id: string }) => entry.id === version);
  const files: Project = { [root]: format(config) };
  function load(path: string): void {
    files[path] = decode(path, new Uint8Array(readFileSync(join(base, path))));
  }
  load("gitpagedocs/icon.svg");
  for (const dir of [folder + version, "gitpagedocs/langs"]) {
    for (const entry of readdirSync(join(base, dir), { recursive: true, withFileTypes: true })) {
      if (entry.isFile()) load(join(entry.parentPath, entry.name).slice(base.length + 1).replaceAll("\\", "/"));
    }
  }
  return <Studio initial={files} />;
}
