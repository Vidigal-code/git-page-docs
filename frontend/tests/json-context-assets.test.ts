import { afterEach, expect, it } from "vitest";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { JSON_CONTEXT_DIRECTORY } from "@gitpagedocs/tools/json-context/viewer";
import { prepareDocumentAssets } from "../build/prepare-document-assets";

const roots: string[] = [];
function projectDirectory(): string {
  const root = mkdtempSync(path.join(tmpdir(), "gpd-json-context-assets-"));
  roots.push(root);
  return root;
}
afterEach(() => {
  for (const root of roots.splice(0)) {
    if (path.dirname(root) !== path.resolve(tmpdir())) throw new Error("Unexpected temporary directory");
    rmSync(root, { recursive: true, force: true });
  }
});

it("serves the JSON context of each language, and no other JSON file of the documentation", () => {
  const root = projectDirectory();
  const language = path.join(root, "gitpagedocs/docs/versions/1.0.0/pt");
  mkdirSync(path.join(language, JSON_CONTEXT_DIRECTORY), { recursive: true });
  writeFileSync(path.join(language, JSON_CONTEXT_DIRECTORY, "contextjsondocs.json"), '{"format":"gitpagedocs-json-context"}');
  writeFileSync(path.join(root, "gitpagedocs/docs/versions/1.0.0/config.json"), "{}");

  expect(prepareDocumentAssets(root)).toBe(1);

  const served = path.join(root, "frontend/public/gitpagedocs/docs/versions/1.0.0");
  expect(readFileSync(path.join(served, "pt", JSON_CONTEXT_DIRECTORY, "contextjsondocs.json"), "utf8")).toBe('{"format":"gitpagedocs-json-context"}');
  expect(existsSync(path.join(served, "config.json"))).toBe(false);
});
