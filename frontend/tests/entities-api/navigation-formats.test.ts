import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { MAIN_CONFIG_EXTENSIONS } from "@gitpagedocs/tools/config-format";
import { loadRemoteDocsData } from "@/entities/docs/api/load-remote-docs-data-client";
import { resolveContainerPages } from "@/entities/docs/lib/pagination/resolve-container-pages";
import { stubRepoFetch } from "./test-helpers";

const exampleRoot = "gitpagedocs/docs/versions/0.0.59/en";
const files = ["pagination-first", "getting-started", "configuration"];
const readExample = (path: string): string => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const sources = Object.fromEntries(files.map(file => {
  const path = `${exampleRoot}/md/${file}.md`;
  return [`owner/repo/${path}`, readExample(path)];
}));

afterEach(() => vi.unstubAllGlobals());

it.each(MAIN_CONFIG_EXTENSIONS)("loads the Markdown sequence and independent PDF controls from %s", async extension => {
  stubRepoFetch({
    ...sources,
    [`owner/repo/gitpagedocs/config${extension}`]: readExample(`frontend/examples/navigation/navigation${extension}`),
  });
  const data = await loadRemoteDocsData("owner", "repo");
  if (!data) throw new Error("Example did not load");
  expect(data.config.site.documentNavigation).toMatchObject({ mode: "markdown", position: "right" });
  const { containers, issues } = resolveContainerPages({ pages: data.pages, positions: {}, canAccess: () => true });
  expect(issues).toEqual([]);
  expect(containers[0].options.replaceDocumentNavigation).toBe(true);
  expect(containers[0].items.map(({ block }) => block.content.routeId)).toEqual([51, 1, 13]);
  for (const { block } of containers[0].items) {
    if (block.type !== "md") throw new Error("Expected Markdown");
    expect(block.content.markdownByLanguage.en).toContain("<h1");
  }
  const pdfs = data.pages.find(page => page.id === 39)?.blocks;
  expect(pdfs).toHaveLength(2);
  expect(pdfs?.[0].content.config).not.toHaveProperty("backToTop");
  expect(pdfs?.[1].content.config).toMatchObject({ backToTop: { enabled: true } });
});
