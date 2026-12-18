import { promises as fs } from "node:fs";
import path from "node:path";
import { isConfigFilePath, readConfigFile } from "@gitpagedocs/tools/config-format";
import type { FileReader } from "./types";

const JSON_FILE = /\.json$/i;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export async function readLocalText(filePath: string): Promise<string | null> {
  if (isBrowser()) {
    try {
      const baseUrl = window.location.origin;
      const configuredBasePath = process.env.NEXT_PUBLIC_GITPAGEDOCS_BASE_PATH?.trim() ?? "";
      const pathPrefix = configuredBasePath && window.location.pathname.startsWith(configuredBasePath) ? configuredBasePath : "";
      const url = `${baseUrl}${pathPrefix}/${filePath.replace(/^\//, "")}`;
      const response = await fetch(url);
      if (!response.ok) return null;
      return await response.text();
    } catch {
      return null;
    }
  }
  try {
    const fullPath = path.join(process.cwd(), filePath);
    return await fs.readFile(fullPath, "utf-8");
  } catch {
    return null;
  }
}

export async function readJsonFile<T>(filePath: string): Promise<T> {
  const text = await readLocalText(filePath);
  if (text === null) {
    throw new Error(`Failed to read local file: ${filePath}`);
  }
  // A JSON file that is broken says where, as it always did; the other formats are read as data.
  if (JSON_FILE.test(filePath) || !isConfigFilePath(filePath)) return JSON.parse(text.trimStart()) as T;
  const value = readConfigFile(text, filePath);
  if (value === null) throw new Error(`Failed to read local file: ${filePath}`);
  return value as T;
}

export async function tryReadJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    return await readJsonFile<T>(filePath);
  } catch {
    return null;
  }
}

export const defaultFileReader: FileReader = {
  readLocalText,
};
