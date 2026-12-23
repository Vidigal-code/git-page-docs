import matter from "gray-matter";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { markdownToHtml } from "@/entities/docs/api/utils/markdown";

const rendered = vi.hoisted(() => ({ texts: [] as string[] }));

vi.mock("@/entities/docs/api/utils/markdown-body", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/entities/docs/api/utils/markdown-body")>();
  return {
    ...actual,
    renderMarkdownBody: (markdown: string) => {
      rendered.texts.push(markdown);
      return actual.renderMarkdownBody(markdown);
    },
  };
});

describe("markdownToHtml, asked for a text again", () => {
  beforeEach(() => {
    rendered.texts.length = 0;
  });

  it("renders a text once, and another text of its own", () => {
    const first = markdownToHtml("# Rendered once\n\ntext");
    expect(markdownToHtml("# Rendered once\n\ntext")).toBe(first);
    expect(first).toContain('<h1 id="rendered-once">Rendered once</h1>');
    expect(rendered.texts).toEqual(["# Rendered once\n\ntext"]);

    expect(markdownToHtml("# Rendered once\n\nother text")).toContain("<p>other text</p>");
    expect(rendered.texts).toHaveLength(2);
  });

  it("renders without its front matter a text that differs from another by it alone", () => {
    expect(markdownToHtml("---\ntitle: One\n---\n# Same body")).toBe(markdownToHtml("---\ntitle: Two\n---\n# Same body"));
    expect(rendered.texts).toEqual(["# Same body", "# Same body"]);
  });

  it("leaves no text with the reader of the front matter, which keeps what it reads without a limit", () => {
    markdownToHtml("---\ntitle: Kept nowhere else\n---\n# A text read once");
    const kept: unknown = Reflect.get(matter, "cache");

    expect(kept).toEqual({});
  });
});
