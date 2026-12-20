import { readFile } from "node:fs/promises";
import path from "node:path";

/** What the installed package says about itself. */
export interface PackageInfo {
  name: string;
  version: string;
}

export async function readPackageInfo(packageDir: string): Promise<PackageInfo> {
  const { name, version } = JSON.parse(await readFile(path.join(packageDir, "package.json"), "utf-8")) as PackageInfo;
  return { name, version };
}
