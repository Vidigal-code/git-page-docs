// @vitest-environment jsdom
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { editableMarkdown } from "@/page-slices/create-docs/model/in-place/editable-markdown";
import { withBlockCopied, withBlockMoved, withBlockRemoved } from "@/page-slices/create-docs/model/in-place/block-changes";
import { blockText, withBlockText } from "@/page-slices/create-docs/model/in-place/block-text";
import { linkAt, lengthOf, offsetIn, pointAt, readRuns, setLink, setPicture, toggleMark } from "@/page-slices/create-docs/model/in-place/text-runs";
import { openText, withWrittenText, type OpenedText } from "@/page-slices/create-docs/model/in-place/written-text";

/** A block as the page draws it, open to be written. */
function draw(markdown: string, place = 0): { element: HTMLElement; opened: OpenedText } {
  const page = document.createElement("div");
  page.innerHTML = editableMarkdown(markdown).html;
  const element = page.querySelector<HTMLElement>(`[data-block="${place}"]`);
  if (!element) throw new Error(`no block ${place} in ${page.innerHTML}`);
  return { element, opened: openText(element) };
}
/** The document after a block is changed where it is drawn. */
function written(markdown: string, change: (element: HTMLElement) => void, place = 0): string {
  const { element, opened } = draw(markdown, place);
  change(element);
  return withWrittenText(markdown, place, { element, opened });
}
const append = (text: string) => (element: HTMLElement): void => element.append(text);
/** What is chosen of a block, by what it says. */
function chosen(element: HTMLElement, text: string): { start: number; end: number } {
  const start = (element.textContent ?? "").indexOf(text);
  expect(start).toBeGreaterThanOrEqual(0);
  return { start, end: start + text.length };
}

describe("a text of the page, written back into its document", () => {
  it("leaves the document as it is while nothing changed", () => {
    const markdown = "Some __strong__ and [a link][ref] &mdash; *so* it is\\.\n\n[ref]: https://example.com\n";
    expect(written(markdown, () => undefined)).toBe(markdown);
  });

  it("changes the words that changed, and writes the rest as it was", () => {
    expect(written("Some __strong__ and [a link][ref] with `code`.\n\n[ref]: https://example.com\n", append(" New"))).toBe(
      "Some __strong__ and [a link][ref] with `code`. New\n\n[ref]: https://example.com\n");
    expect(written("# One\n\nTwo\n", append(" more"), 1)).toBe("# One\n\nTwo more\n");
    expect(written("- one\n  goes on\n- two\n", append(" and on"))).toBe("- one\n  goes on and on\n- two\n");
    expect(written("Note[^1] here\n\n[^1]: Foot\n", append("!"))).toBe("Note[^1] here!\n\n[^1]: Foot\n");
  });

  it("writes the marks of what was changed inside them", () => {
    expect(written("A **bold** word\n", element => element.querySelector("strong")?.append(" new"))).toBe("A **bold new** word\n");
    expect(written('A [link](https://example.com "Title") here\n', element => element.querySelector("a")?.append(" new"))).toBe('A [link new](https://example.com "Title") here\n');
    expect(written("A [place](#one) here\n\n## One\n", (element) => {
      // A page made of several documents tells its places apart.
      element.querySelector("a")?.setAttribute("href", "#block-1--one");
      element.querySelector("a")?.append(" new");
    })).toBe("A [place new](#one) here\n\n## One\n");
    expect(written("Say `a`\n", element => element.querySelector("code")?.append("`b"))).toBe("Say ``a`b``\n");
  });

  it("writes letters that would be read as marks as the letters they are", () => {
    expect(written("Text\n", append(" with 2 * 3 * 4 and snake_case"))).toBe("Text with 2 * 3 * 4 and snake_case\n");
    expect(written("Text\n", append(" *not strong*"))).toBe(String.raw`Text \*not strong\*` + "\n");
    expect(written("Text\n", element => element.replaceChildren("# not a heading"))).toBe(String.raw`\# not a heading` + "\n");
    expect(written("Text\n", element => element.replaceChildren("1. not a list"))).toBe(String.raw`1\. not a list` + "\n");
    expect(written("Text\n", element => element.replaceChildren("- not a list"))).toBe(String.raw`\- not a list` + "\n");
    expect(written("Text\n", append(" <b>not a tag</b>"))).toBe(String.raw`Text \<b>not a tag\</b>` + "\n");
    expect(written("| a |\n| - |\n| b |\n", append(" | c"), 1)).toBe("| a |\n| - |\n| b \\| c |\n");
  });

  it("leaves an address that was written as it is, which the page makes a link of", () => {
    expect(written("See\n", append(" https://example.com/a_b_c now"))).toBe("See https://example.com/a_b_c now\n");
    expect(written("See https://example.com\n", append(" now"))).toBe("See https://example.com now\n");
  });

  it("writes a break of line in the way of the place it is in", () => {
    const broken = (element: HTMLElement): void => element.append(document.createElement("br"), "next");
    expect(written("Text\n", broken)).toBe("Text\\\nnext\n");
    expect(written("- one\n", broken)).toBe("- one\\\n  next\n");
    expect(written("# One\n", broken)).toBe("# One<br>next\n");
    expect(written("| a |\n| - |\n", broken)).toBe("| a<br>next |\n| - |\n");
    // The break a browser leaves at the end of what is written is no text.
    expect(written("Text\n", element => element.append(" more", document.createElement("br")))).toBe("Text more\n");
  });

  it("takes the spaces a browser writes while one types for the spaces they are", () => {
    expect(written("Text\n", append("\u00A0 more\u00A0"))).toBe("Text more\n");
    expect(written("10&nbsp;km\n", append(" more"))).toBe("10&nbsp;km more\n");
    // The ones the document has stay where they are, and one that is typed beside them is a space.
    expect(written("10&nbsp;km&nbsp;&nbsp;*so*\n", append("\u00A0 more\u00A0"))).toBe("10&nbsp;km&nbsp;&nbsp;*so* more\n");
    expect(written("10&nbsp;km\n", append(" *a*"))).toBe(String.raw`10&nbsp;km \*a\*` + "\n");
  });

  it("keeps what has no marks of its own as the element it is", () => {
    expect(written("Press <kbd>Ctrl</kbd> and H<sub>2</sub>O\n", append(" now"))).toBe("Press <kbd>Ctrl</kbd> and H<sub>2</sub>O now\n");
    expect(written('A <img src="a.png" width="20" alt="x"> here\n', append(" now"))).toBe('A <img src="a.png" width="20" alt="x"> here now\n');
  });

  it("says with an element what the marks cannot, where they stand against letters", () => {
    expect(written("one\n", (element) => {
      element.innerHTML = "<strong>“one”</strong>two";
    })).toBe("<strong>“one”</strong>two\n");
  });
});

describe("the marks of what is chosen in a text", () => {
  const mark = (markdown: string, text: string, tag: "strong" | "em" | "del" | "code"): string => written(markdown, element => toggleMark(element, chosen(element, text), tag));

  it("are put on it and taken from it", () => {
    expect(mark("One two three\n", "two", "strong")).toBe("One **two** three\n");
    expect(mark("One **two** three\n", "two", "strong")).toBe("One two three\n");
    expect(mark("One **two three** four\n", "two", "strong")).toBe("One two **three** four\n");
    expect(mark("One **two** three\n", "two three", "strong")).toBe("One **two three**\n");
    expect(mark("One **two** three\n", "two", "em")).toBe("One ***two*** three\n");
    expect(mark("One two\n", " two", "del")).toBe("One ~~two~~\n");
    expect(mark("One two\n", "two", "code")).toBe("One `two`\n");
    expect(mark("One [two][ref] three\n\n[ref]: https://example.com\n", "One two three", "strong")).toBe("**One [two][ref] three**\n\n[ref]: https://example.com\n");
  });

  it("make a link of it, which is given another address or none", () => {
    const link = (markdown: string, text: string, address: string | null): string => written(markdown, element => setLink(element, chosen(element, text), address));
    expect(link("One two\n", "two", "https://example.com/a b(c)")).toBe("One [two](<https://example.com/a b(c)>)\n");
    expect(link("One [two](https://example.com) three\n", "two", "https://example.org")).toBe("One [two](https://example.org) three\n");
    expect(link("One [two](https://example.com) three\n", "two", null)).toBe("One two three\n");
    expect(link("One [two **three**](https://example.com)\n", "three", null)).toBe("One [two](https://example.com) **three**\n");
  });

  it("tell the link a place of the text is in", () => {
    const { element } = draw("One [two *three*](https://example.com) four\n");
    expect(linkAt(element, 5)).toEqual({ start: 4, end: 13, address: "https://example.com" });
    expect(linkAt(element, 1)).toBeUndefined();
  });

  it("put a picture where the text is written, or change the one there is", () => {
    expect(written("One two\n", element => setPicture(element, { start: 4, end: 4 }, { address: "a.png", text: "A picture" }))).toBe("One ![A picture](a.png)two\n");
    expect(written('One ![x](a.png "T")\n', (element) => {
      const picture = element.querySelector("img");
      if (picture) setPicture(element, { start: 4, end: 5 }, { address: "b.png", text: "y" });
    })).toBe("One ![y](b.png)\n");
  });

  it("are told by places of the text that count a break and a picture as a letter", () => {
    const { element } = draw("One **two**\\\n![x](a.png) three\n");
    expect(lengthOf(element)).toBe("One two".length + 1 + 1 + " three".length);
    for (let at = 0; at <= lengthOf(element); at++) {
      const { node, offset } = pointAt(element, at);
      expect(offsetIn(element, node, offset)).toBe(at);
    }
    expect(readRuns(element).map(run => run.text)).toEqual(["One ", "two", "\n", "\uFFFC", " three"]);
  });
});

describe("every document of this repository, written where it is drawn", () => {
  const folder = "gitpagedocs/docs/versions/0.0.60/pt/md";
  const files = [...readdirSync(folder).filter(name => name.endsWith(".md") && !name.startsWith("layout")).slice(0, 24).map(name => path.join(folder, name)), "README.md"];

  it.each(files)("%s", (file) => {
    const markdown = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
    const { blocks } = editableMarkdown(markdown);
    // A long document is tried in some of its texts.
    const step = Math.max(5, Math.ceil(blocks.length / 20));
    const page = document.createElement("div");
    page.innerHTML = editableMarkdown(markdown).html;
    blocks.forEach(({ start, end, kind }, place) => {
      const element = place % step === 0 ? page.querySelector<HTMLElement>(`[data-block="${place}"]`) : null;
      if (!element || kind === "divider") return;
      // A program and a piece of HTML are written as they are typed.
      if (kind === "code" || kind === "html") {
        expect(withBlockText(markdown, place, kind === "code" ? element.textContent ?? "" : blockText(markdown, place))).toBe(markdown);
        return;
      }
      const opened = openText(element);
      expect(withWrittenText(markdown, place, { element, opened })).toBe(markdown);
      // A word more changes the lines of the block alone.
      element.append(" ZZZ");
      const next = withWrittenText(markdown, place, { element, opened });
      expect(next.slice(0, start)).toBe(markdown.slice(0, start));
      expect(next.endsWith(markdown.slice(end))).toBe(true);
      expect(next).toContain("ZZZ");
    });
    for (let place = 1; place < blocks.length; place += step) {
      const copied = withBlockCopied(markdown, place);
      expect(withBlockRemoved(copied.markdown, copied.block).markdown).toBe(markdown);
      const down = withBlockMoved(markdown, place, 1);
      expect(editableMarkdown(down.markdown).blocks).toHaveLength(blocks.length);
    }
  });
});
