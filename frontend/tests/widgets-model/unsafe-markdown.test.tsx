// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { scopeMarkdownHtml } from "@/entities/docs/lib/markdown/scope-markdown-html";
import { withLinkAddresses } from "@/entities/docs/lib/markdown/link-addresses";
import { markdownToHtml } from "@/entities/docs/api/utils/markdown";
import { useFocusMode } from "@/widgets/docs-shell/model/use-focus-mode";

const ran = globalThis as { ranByDocument?: boolean };
afterEach(() => {
  delete ran.ranByDocument;
  cleanup();
});

/** Every attribute a page would run, of the elements a piece of HTML makes. */
function handlersIn(html: string): string[] {
  const template = document.createElement("template");
  template.innerHTML = html;
  return [...template.content.querySelectorAll("*")].flatMap(element => element.getAttributeNames()).filter(name => name.startsWith("on"));
}

describe("a document of somebody else", () => {
  it.each(["js", "javascript", "JS"])("does not run the program its front matter is written in (%s)", (language) => {
    const html = markdownToHtml(`---${language}\n{ title: (globalThis.ranByDocument = true) }\n---\n# Title`);
    expect(ran.ranByDocument).toBeUndefined();
    expect(html).toContain("Title</h1>");
    expect(html).not.toContain("ranByDocument");
  });

  it("still says what it says after a front matter that is not a program", () => {
    expect(markdownToHtml("---\ntitle: One\n---\n# Title").trim()).toBe('<h1 id="title">Title</h1>');
    expect(markdownToHtml('---json\n{ "title": "One" }\n---\n# Title').trim()).toBe('<h1 id="title">Title</h1>');
  });

  it("gets nothing on an element by the way its id is written again", () => {
    const html = markdownToHtml('<h2 id="$& onclick=alert(1) x=">Title</h2>\n\n<h2 id="$` onclick=alert(1) x=">Other</h2>\n\n<h2 id="$\' onclick=alert(1) x=">Last</h2>');
    const scoped = scopeMarkdownHtml(html, "page-1");
    expect(handlersIn(scoped)).toEqual([]);
    expect(scoped).toContain("Title");
  });

  it("gets nothing on an element by the way its links are written again", () => {
    const html = withLinkAddresses(`<p title="<a href='#x' onclick=alert(1) '>">Text</p><a href="#x">Link</a>`, () => "#y");
    expect(handlersIn(html)).toEqual([]);
    expect(html).toContain('href="#y"');
  });

  it("gets nothing on an element by the way it is cut into sections", () => {
    const html = markdownToHtml(`<p title="x<h2 id='x' onclick=alert(1)>y</h2>">Text</p>\n\n## First\n\nOne\n\n## Second\n\nTwo`);
    const { result } = renderHook(() => useFocusMode(html));
    act(() => result.current.openFocusMode());
    const sections = result.current.focusModePages;
    expect(sections.flatMap(handlersIn)).toEqual([]);
    expect(sections).toHaveLength(3);
    expect(sections[0]).toContain(">Text</p>");
    expect(sections[1]).toContain("One");
    expect(sections[2]).toContain("Two");
  });
});

describe("the sections of the reading mode", () => {
  it("keep whole what a heading is written in", () => {
    const html = "<h1>First</h1><blockquote><h2>Quoted</h2><p>Said</p></blockquote><h2>Second</h2>";
    const { result } = renderHook(() => useFocusMode(html));
    act(() => result.current.openFocusMode());
    expect(result.current.focusModePages).toEqual(["<h1>First</h1><blockquote><h2>Quoted</h2><p>Said</p></blockquote>", "<h2>Second</h2>"]);
  });
});
