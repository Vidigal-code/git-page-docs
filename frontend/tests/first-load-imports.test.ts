import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SOURCES = path.resolve("frontend/src");
const CODE = /\.(?:ts|tsx)$/;
const ENDINGS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];
/** A module asked for when the file itself is loaded: `import â€¦ from "x"`, `export â€¦ from "x"` and `import "x"`, types left out. */
const STATIC_IMPORT = /^[ \t]*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm;

/** The file a module is, when it is one of the sources; nothing for a package or for what is no code. */
function sourceOf(specifier: string, from: string): string | undefined {
  const isAlias = specifier.startsWith("@/");
  if (!isAlias && !specifier.startsWith(".")) return undefined;
  const base = isAlias ? path.join(SOURCES, specifier.slice(2)) : path.resolve(path.dirname(from), specifier);
  return ENDINGS.map(ending => base + ending).find(file => CODE.test(file) && existsSync(file) && statSync(file).isFile());
}

/** Everything a file brings with it when it is loaded: the sources, and the packages they ask for. */
function loadedWith(entry: string): { files: Set<string>; packages: Set<string> } {
  const files = new Set<string>();
  const packages = new Set<string>();
  const pending = [path.join(SOURCES, entry)];
  for (let file = pending.pop(); file; file = pending.pop()) {
    if (files.has(file)) continue;
    files.add(file);
    for (const [, specifier] of readFileSync(file, "utf8").matchAll(STATIC_IMPORT)) {
      const source = sourceOf(specifier, file);
      if (source) pending.push(source);
      else if (!specifier.startsWith(".") && !specifier.startsWith("@/")) packages.add(specifier);
    }
  }
  return { files, packages };
}

const named = (packages: Set<string>, name: string): string[] => [...packages].filter(loaded => loaded === name || loaded.startsWith(`${name}/`));

describe("what a page of the documentation loads before anything is asked of it", () => {
  const { files, packages } = loadedWith("widgets/docs-shell/docs-shell.tsx");

  it("is the documentation itself", () => {
    expect(files.size).toBeGreaterThan(50);
    expect(named(packages, "react")).not.toEqual([]);
  });

  it("leaves the animation library to the cover, which is loaded when a cover is shown", () => {
    expect(named(packages, "motion")).toEqual([]);
  });

  it("leaves the source browser to the page that browses a repository", () => {
    expect([...files].filter(file => file.includes("repository-source-browser.tsx"))).toEqual([]);
  });

  it.each(["mermaid", "pdfjs-dist", "shiki", "fflate"])("leaves %s to what asks for it", (name) => {
    expect(named(packages, name)).toEqual([]);
  });

  it("leaves what builds a JSON context to the command line and to the studio: a page only shows a stored one", () => {
    expect(named(packages, "@gitpagedocs/tools/json-context")).toEqual(["@gitpagedocs/tools/json-context/viewer"]);
    expect([...files].filter(file => file.includes("json-context-view"))).toEqual([]);
  });
});

const MARKDOWN_RENDERER = ["marked", "marked-footnote", "gray-matter"];

describe("the Markdown renderer, which only a page that renders Markdown in the browser needs", () => {
  it.each([
    ["a page of the documentation", "widgets/docs-shell/docs-shell.tsx"],
    ["the repository search", "page-slices/docs-route/ui/repository-search-screen.tsx"],
    ["what every part of the site reads of the documentation", "entities/docs/index.ts"],
  ])("is not loaded with %s", (_what, entry) => {
    const { packages } = loadedWith(entry);
    expect(MARKDOWN_RENDERER.flatMap(name => named(packages, name))).toEqual([]);
  });

  it.each([
    ["the entry of its own", "entities/docs/markdown.ts"],
    ["the studio, which shows a text as it is written", "page-slices/create-docs/ui/text-preview.tsx"],
    ["the source browser, which shows a Markdown file of a repository", "widgets/repository-source-browser/ui/repository-source-browser.tsx"],
  ])("comes with %s", (_what, entry) => {
    expect(named(loadedWith(entry).packages, "marked")).toEqual(["marked"]);
  });
});
