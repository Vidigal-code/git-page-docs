import { describe, expect, it } from "vitest";
import { editableMarkdown } from "@/page-slices/create-docs/model/in-place/editable-markdown";
import { withBlockAdded, withBlockJoined, withBlockSplit, withListLeft, withRowAdded, withTableLeft } from "@/page-slices/create-docs/model/in-place/added-blocks";
import { blockAbilities, isEmptyGroup, withBlockCopied, withBlockMoved, withBlockRemoved, withoutGroup, type BlockChange } from "@/page-slices/create-docs/model/in-place/block-changes";
import { withBlockAlign, withBlockLevel } from "@/page-slices/create-docs/model/in-place/block-shape";
import { blockText, withBlockText } from "@/page-slices/create-docs/model/in-place/block-text";

/** The place of the block that says a text. */
const at = (markdown: string, text: string): number => {
  const lf = markdown.replaceAll("\r\n", "\n");
  const found = editableMarkdown(markdown).blocks.findIndex(({ start, end }) => lf.slice(start, end).includes(text));
  expect(found, `"${text}" is a block`).toBeGreaterThanOrEqual(0);
  return found;
};
/** What the block a change leaves open says. */
const opened = ({ markdown, block }: { markdown: string; block: number }): string => {
  const { start, end } = editableMarkdown(markdown).blocks[block];
  return markdown.replaceAll("\r\n", "\n").slice(start, end);
};

describe("a text written where the page draws it", () => {
  const write = (markdown: string, from: string, to: string): string => withBlockText(markdown, at(markdown, from), to);

  it("takes the place of what the document said there, and of nothing else", () => {
    expect(write("# One #\n\nTwo\n\n- three\n", "One", "First **one**")).toBe("# First **one** #\n\nTwo\n\n- three\n");
    expect(write("One\n===\n\nTwo\n", "One", "First")).toBe("First\n===\n\nTwo\n");
    expect(write("---\na: b\n---\n\nText\n", "Text", "New")).toBe("---\na: b\n---\n\nNew\n");
  });

  it("has the marks of what holds it before each of its lines", () => {
    expect(write("- one\n- two\n", "one", "one\ngoes on")).toBe("- one\n  goes on\n- two\n");
    expect(write("1. one\n", "one", "one\ngoes on")).toBe("1. one\n   goes on\n");
    expect(write("> > one\n", "one", "one\ngoes on")).toBe("> > one\n> > goes on\n");
    expect(write("> [!TIP]\n> one\n", "one", "one\ngoes on")).toBe("> [!TIP]\n> one\n> goes on\n");
  });

  it("is one line in a heading and in a cell, whose pipes are letters", () => {
    expect(write("# One\n", "One", "a\nb")).toBe("# a b\n");
    expect(write("| a | b |\n| - | - |\n| c | d |\n", "d", "x | y\nz \\| w")).toBe("| a | b |\n| - | - |\n| c | x \\| y z \\| w |\n");
  });

  it("is written between the fences of a block of code, which grow for a text that has fences", () => {
    expect(write("```js\na\n```\n\nText\n", "```", "b\n\nc")).toBe("```js\nb\n\nc\n```\n\nText\n");
    expect(write("- x\n\n  ~~~\n  a\n  ~~~\n", "~~~", "b\nc")).toBe("- x\n\n  ~~~\n  b\n  c\n  ~~~\n");
    expect(write("```\na\n```\n", "```", "```\nb")).toBe("````\n```\nb\n````\n");
    expect(write("Text\n\n    a\n", "    a", "b")).toBe("Text\n\n```\nb\n```\n");
  });

  it("keeps the ends of line of a document written on another system", () => {
    expect(write("# One\r\n\r\nTwo\r\nlines\r\n", "Two", "a\nb")).toBe("# One\r\n\r\na\r\nb\r\n");
  });
});

describe("a program and a piece of HTML", () => {
  const write = (markdown: string, change: (said: string) => string): string => withBlockText(markdown, 0, change(blockText(markdown, 0)));

  it("keep the room and the language of a fence that does not start with its line", () => {
    expect(withBlockText("  ~~~js x\n  a\n  ~~~\n", 0, "a  \n\n  b\n")).toBe("  ~~~js x\n  a  \n\n    b\n  ~~~\n");
    expect(withBlockText("> ```\n> a\n> ```\n", 0, "a\n\nb")).toBe("> ```\n> a\n>\n> b\n> ```\n");
  });

  it("are read without what holds them, and written with it", () => {
    const quoted = "> <p>\n>   <b>One</b>\n>\n> </p>\n";
    expect(blockText("> <p>\n>   <b>One</b>\n> </p>\n", 0)).toBe("<p>\n  <b>One</b>\n</p>");
    expect(write("> <p>\n>   <b>One</b>\n> </p>\n", said => said.replace("One</b>", "One</b>\n"))).toBe(quoted);
  });

  it("are aligned by the tag that says it, which says nothing where what is around says the same", () => {
    const align = (markdown: string, to?: "left" | "center" | "right"): string => withBlockAlign(markdown, 0, to);
    expect(align('<p align="center">One</p>\n', "right")).toBe('<p align="right">One</p>\n');
    expect(align('<p align="center">One</p>\n')).toBe("<p>One</p>\n");
    expect(align("<p>One</p>\n", "center")).toBe('<div align="center">\n\n<p>One</p>\n\n</div>\n');
    expect(align('<div align="center">\n\n<p align="right">One</p>\n\nTwo\n\n</div>\n', "center")).toBe('<div align="center">\n\n<p>One</p>\n\nTwo\n\n</div>\n');
    // What is never closed would close what is put around it.
    expect(align("<details>\n<summary>One</summary>\n\nTwo\n", "center")).toBe("<details>\n<summary>One</summary>\n\nTwo\n");
  });
});

describe("what comes to be the first of a document", () => {
  it("is never read as the start of what the document says of itself", () => {
    expect(withBlockMoved("One\n\n---\n\nTwo\n", 1, -1)).toEqual({ markdown: "***\n\nOne\n\nTwo\n", block: 0 });
    expect(withBlockRemoved("One\n\n---\n\nTwo\n", 0)).toEqual({ markdown: "***\n\nTwo\n", block: 0 });
    expect(withBlockAdded("", -1, { kind: "divider", text: "" })).toEqual({ markdown: "***\n", block: 0 });
    expect(withBlockText("One\n", 0, "---js")).toBe("\\---js\n");
    // After what it does say of itself, the mark is the usual one.
    expect(withBlockMoved("---\na: b\n---\n\nOne\n\n---\n", 1, -1).markdown).toBe("---\na: b\n---\n\n---\n\nOne\n");
  });
});

describe("how a block is aligned", () => {
  const align = (markdown: string, text: string, to?: "left" | "center" | "right"): string => withBlockAlign(markdown, at(markdown, text), to);

  it("is said by an element around it, which goes when it says nothing any more", () => {
    const centered = '# One\n\n<div align="center">\n\nTwo\n\n</div>\n\nThree\n';
    expect(align("# One\n\nTwo\n\nThree\n", "Two", "center")).toBe(centered);
    expect(align(centered, "Two", "right")).toBe(centered.replace("center", "right"));
    expect(align(centered, "Two", "left")).toBe("# One\n\nTwo\n\nThree\n");
    expect(align(centered, "Two")).toBe("# One\n\nTwo\n\nThree\n");
    expect(align("# One\nTwo\n", "Two", "right")).toBe('# One\n\n<div align="right">\n\nTwo\n\n</div>\n');
  });

  it("is said of a whole list and of a whole quote", () => {
    expect(align("- one\n- two\n", "two", "center")).toBe('<div align="center">\n\n- one\n- two\n\n</div>\n');
    expect(align("> one\n>\n> two\n", "two", "right")).toBe('<div align="right">\n\n> one\n>\n> two\n\n</div>\n');
  });

  it("is said apart for one of several that share an element", () => {
    const shared = '<div align="center">\n\nOne\n\nTwo\n\n</div>\n';
    expect(align(shared, "Two", "left")).toBe('<div align="center">\n\nOne\n\n<div align="left">\n\nTwo\n\n</div>\n\n</div>\n');
    expect(align(shared, "Two", "center")).toBe(shared);
  });

  it("is the one of its column in a table", () => {
    expect(align("| a | b |\n| --- | --- |\n| c | d |\n", "d", "center")).toBe("| a | b |\n| --- | :-: |\n| c | d |\n");
    expect(align("a|b\n-|-\nc|d\n", "a", "right")).toBe("a|b\n--:|-\nc|d\n");
    expect(align("| a |\n| :-----: |\n", "a")).toBe("| a |\n| ------- |\n");
  });
});

describe("the level of a heading", () => {
  const level = (markdown: string, text: string, to: number): string => withBlockLevel(markdown, at(markdown, text), to);

  it("is written before it, and a paragraph has none", () => {
    expect(level("# One\n\nTwo\n", "One", 3)).toBe("### One\n\nTwo\n");
    expect(level("One\n===\n\nTwo\n", "One", 2)).toBe("## One\n\nTwo\n");
    expect(level("Two\nlines\n", "Two", 2)).toBe("## Two lines\n");
    expect(level("## One ##\n", "One", 0)).toBe("One\n");
    expect(level("> text\n", "text", 2)).toBe("> ## text\n");
  });

  it("leaves a paragraph apart from the one it was written against", () => {
    expect(level("Before\n# One\nafter\n", "One", 0)).toBe("Before\n\nOne\n\nafter\n");
  });

  it("changes inside the element that aligns the heading", () => {
    expect(level('<div align="center">\n\n# One\n\n</div>\n', "One", 2)).toBe('<div align="center">\n\n## One\n\n</div>\n');
  });
});

describe("a block that is added", () => {
  const add = (markdown: string, text: string, kind: Parameters<typeof withBlockAdded>[2]["kind"]) => withBlockAdded(markdown, at(markdown, text), { kind, text: "New" });

  it("comes after the one that is written, as one more of its like", () => {
    const paragraph = add("# One\nTwo\n", "Two", "like");
    expect(paragraph.markdown).toBe("# One\nTwo\n\nNew\n");
    expect(opened(paragraph)).toBe("New");
    // A heading is followed by one of its level, however it is marked.
    expect(add("# One\n\nTwo\n", "One", "like").markdown).toBe("# One\n\n# New\n\nTwo\n");
    expect(opened(add("Text\n\n### One ###\n", "One", "like"))).toBe("New");
    expect(add("Text\n\n### One ###\n", "One", "like").markdown).toBe("Text\n\n### One ###\n\n### New\n");
    expect(add("One\n---\n\nTwo\n", "One", "like").markdown).toBe("One\n---\n\n## New\n\nTwo\n");
    expect(add("> ## One\n", "One", "like").markdown).toBe("> ## One\n>\n> ## New\n");
    expect(add("- one\n- two\n", "one", "like").markdown).toBe("- one\n- New\n- two\n");
    expect(add("- [x] one\n", "one", "like").markdown).toBe("- [x] one\n- [ ] New\n");
    expect(add("1. one\n2. two\n", "one", "like").markdown).toBe("1. one\n2. New\n3. two\n");
    expect(add("1. one\n1. two\n", "one", "like").markdown).toBe("1. one\n1. New\n1. two\n");
    expect(add("> one\n", "one", "like").markdown).toBe("> one\n>\n> New\n");
    expect(add("| a | b |\n| - | - |\n| c | d |\n", "d", "like").markdown).toBe("| a | b |\n| - | - |\n| c | d |\n|  | New |\n");
    expect(opened(add("| a | b |\n| - | - |\n| c | d |\n", "d", "like"))).toBe("New");
    expect(add("| a | b |\n| - | - |\n| c | d |\n", "a", "like").markdown).toBe("| a | b |\n| - | - |\n| New |  |\n| c | d |\n");
  });

  it("comes after the whole of what the text is in when it is a paragraph", () => {
    expect(add("- one\n- two\n\nEnd\n", "one", "text").markdown).toBe("- one\n- two\n\nNew\n\nEnd\n");
    expect(add("> one\n", "one", "text").markdown).toBe("> one\n\nNew\n");
    expect(add("| a |\n| - |\n| c |\n", "c", "text").markdown).toBe("| a |\n| - |\n| c |\n\nNew\n");
  });

  it("is the first text of a document that has none, after what the document says of itself", () => {
    expect(withBlockAdded("", -1, { kind: "text", text: "New" })).toEqual({ markdown: "New\n", block: 0 });
    expect(withBlockAdded("---\ntitle: x\n---\n", -1, { kind: "heading", text: "New" })).toEqual({ markdown: "---\ntitle: x\n---\n\n## New\n", block: 0 });
  });

  it("is anything a document is made of, after the whole of what the one that is written is in", () => {
    expect(add("- one\n- two\n\nText\n", "one", "heading").markdown).toBe("- one\n- two\n\n## New\n\nText\n");
    expect(add("One\n", "One", "list").markdown).toBe("One\n\n- New\n");
    expect(add("One\n", "One", "numbers").markdown).toBe("One\n\n1. New\n");
    expect(add("One\n", "One", "tasks").markdown).toBe("One\n\n- [ ] New\n");
    expect(add("One\n", "One", "quote").markdown).toBe("One\n\n> New\n");
    expect(add("One\n", "One", "note").markdown).toBe("One\n\n> [!NOTE]\n> New\n");
    expect(add("One\n", "One", "code").markdown).toBe("One\n\n```\nNew\n```\n");
    expect(add("One\n", "One", "table").markdown).toBe("One\n\n| New |  |\n| --- | --- |\n|  |  |\n");
    const divided = add("One\n\nTwo\n", "One", "divider");
    expect(divided.markdown).toBe("One\n\n---\n\nTwo\n");
    expect(opened(divided)).toBe("---");
  });

  it("is the rest of a text that is split in two", () => {
    const split = (markdown: string, before: string, after: string): BlockChange => {
      const divided = withBlockSplit(markdown, 0, { before, after, hint: "New" });
      if (!divided) throw new Error("The text is split.");
      return divided;
    };
    const heading = split("# One two\n\nText\n", "One", "two");
    expect(heading.markdown).toBe("# One\n\ntwo\n\nText\n");
    expect(opened(heading)).toBe("two");
    expect(split("- one two\n  - under\n", "one", "two").markdown).toBe("- one\n- two\n  - under\n");
  });

  it("is before a text that is split at its start, which stays as it is", () => {
    const split = (markdown: string, after: string) => withBlockSplit(markdown, 0, { before: "", after, hint: "New" });
    expect(split("## One\nText\n", "One")).toEqual({ markdown: "New\n\n## One\nText\n", block: 0 });
    expect(split("- [x] one\n  - under\n", "one")).toEqual({ markdown: "- [ ] New\n- [x] one\n  - under\n", block: 0 });
    expect(withBlockSplit("# Zero\nOne\n", 1, { before: "", after: "One", hint: "New" })?.markdown).toBe("# Zero\n\nNew\n\nOne\n");
    expect(withBlockSplit("```\na\n```\n", 0, { before: "", after: "a", hint: "New" })).toBeUndefined();
  });
});

describe("a block that is copied, moved or removed", () => {
  const act = (change: typeof withBlockCopied, markdown: string, text: string) => change(markdown, at(markdown, text));
  const move = (markdown: string, text: string, step: 1 | -1) => withBlockMoved(markdown, at(markdown, text), step);

  it("is copied after itself, with what is under it", () => {
    const copied = act(withBlockCopied, "# One\n\nTwo\n", "Two");
    expect(copied.markdown).toBe("# One\n\nTwo\n\nTwo\n");
    expect(copied.block).toBe(2);
    expect(act(withBlockCopied, "1. one\n   - under\n2. two\n", "one").markdown).toBe("1. one\n   - under\n2. one\n   - under\n3. two\n");
    expect(act(withBlockCopied, "> one\n", "one").markdown).toBe("> one\n\n> one\n");
    expect(act(withBlockCopied, "| a |\n| - |\n| b |\n", "b").markdown).toBe("| a |\n| - |\n| b |\n| b |\n");
    expect(act(withBlockCopied, "```\na\n```\n", "```").markdown).toBe("```\na\n```\n\n```\na\n```\n");
  });

  it("goes before or after the one beside it", () => {
    const moved = move("# One\nTwo\n\n- three\n", "Two", 1);
    expect(moved.markdown).toBe("# One\n- three\n\nTwo\n");
    expect(opened(moved)).toBe("Two");
    expect(move("# One\nTwo\n", "Two", -1).markdown).toBe("Two\n\n# One\n");
    expect(move("1. one\n2. two\n3. three\n", "three", -1).markdown).toBe("1. one\n2. three\n3. two\n");
    expect(move("| a |\n| - |\n| b |\n| c |\n", "b", 1).markdown).toBe("| a |\n| - |\n| c |\n| b |\n");
    // What is alone in its quote or in its list is moved with it.
    expect(move("One\n\n> two\n", "two", -1).markdown).toBe("> two\n\nOne\n");
    expect(move("One\n\n- two\n", "two", -1).markdown).toBe("- two\n\nOne\n");
  });

  it("goes with the element that aligns it", () => {
    expect(move('One\n\n<div align="center">\n\nTwo\n\n</div>\n', "Two", -1).markdown).toBe('<div align="center">\n\nTwo\n\n</div>\n\nOne\n');
    expect(act(withBlockRemoved, 'One\n\n<div align="center">\n\nTwo\n\n</div>\n', "Two").markdown).toBe("One\n");
  });

  it("is removed with what only it held, and leaves the one before it open", () => {
    const removed = act(withBlockRemoved, "# One\n\nTwo\n\nThree\n", "Two");
    expect(removed.markdown).toBe("# One\n\nThree\n");
    expect(opened(removed)).toBe("One");
    expect(opened(act(withBlockRemoved, "# One\n\nTwo\n", "One"))).toBe("Two");
    expect(act(withBlockRemoved, "1. one\n2. two\n3. three\n", "two").markdown).toBe("1. one\n2. three\n");
    expect(act(withBlockRemoved, "One\n\n- two\n\nThree\n", "two").markdown).toBe("One\n\nThree\n");
    expect(act(withBlockRemoved, "One\n\n> two\n", "two").markdown).toBe("One\n");
    expect(act(withBlockRemoved, "| a |\n| - |\n| b |\n| c |\n", "b").markdown).toBe("| a |\n| - |\n| c |\n");
    expect(act(withBlockRemoved, "One\n\n| a |\n| - |\n| b |\n", "a").markdown).toBe("One\n");
    // A document that is left with nothing has no block to open.
    expect(act(withBlockRemoved, "One\n", "One")).toEqual({ markdown: "\n", block: -1 });
  });

  it("keeps the addresses the document writes between its blocks", () => {
    const markdown = "[One][a]\n\n[a]: https://example.com\n\nTwo\n\nThree\n";
    expect(act(withBlockRemoved, markdown, "Two").markdown).toBe("[One][a]\n\n[a]: https://example.com\n\nThree\n");
    expect(act(withBlockRemoved, markdown, "[One]").markdown).toBe("[a]: https://example.com\n\nTwo\n\nThree\n");
  });

  it("joins the one before it", () => {
    const joined = withBlockJoined("One\n\nTwo\n", 1);
    expect(joined).toEqual({ markdown: "OneTwo\n", block: 0 });
    expect(withBlockJoined("- one\n- two\n  - under\n", 1)?.markdown).toBe("- onetwo\n  - under\n");
    // What stands before is no text of the same kind of place.
    expect(withBlockJoined("```\na\n```\n\nTwo\n", 1)).toBeUndefined();
    expect(withBlockJoined("Two\n", 0)).toBeUndefined();
  });
});

describe("what can be done to a block", () => {
  const abilities = (markdown: string, text: string) => blockAbilities(markdown, at(markdown, text));

  it("depends on what it is and on what is beside it", () => {
    expect(abilities("# One\n\nTwo\n", "One")).toEqual({ canLevel: true, canAlign: true, canMoveUp: false, canMoveDown: true });
    expect(abilities("# One\n\nTwo\n", "Two")).toEqual({ canLevel: true, canAlign: true, canMoveUp: true, canMoveDown: false });
    expect(abilities("- one\n- two\n", "two")).toEqual({ canLevel: false, canAlign: true, canMoveUp: true, canMoveDown: false });
    expect(abilities("```\na\n```\n", "```")).toEqual({ canLevel: false, canAlign: false, canMoveUp: false, canMoveDown: false });
    expect(abilities("> [!NOTE]\n> an alert\n", "an alert").canLevel).toBe(false);
  });

  it("is never moved out of a list that starts on the line of another", () => {
    const markdown = "- - one\n  - two\n";
    expect(abilities(markdown, "one")).toMatchObject({ canMoveUp: false, canMoveDown: false });
    expect(withBlockCopied(markdown, 0).markdown).toBe("- - one\n  - two\n- - one\n  - two\n");
  });
});

describe("a table that is left from a row with nothing in it", () => {
  const TABLE = "| a | b |\n| - | - |\n| c | d |\n";

  it("has the text after it, without the row", () => {
    expect(withTableLeft(`${TABLE}|  |  |\n\nEnd\n`, 5, "New")).toEqual({ markdown: `${TABLE}\nNew\n\nEnd\n`, block: 4 });
    expect(withTableLeft(TABLE, 3, "New")).toBeUndefined();
  });

  it("is gone when none of it says anything", () => {
    expect(withTableLeft("One\n\n|  |  |\n| - | - |\n|  |  |\n", 3, "New")).toEqual({ markdown: "One\n\nNew\n", block: 1 });
    expect(isEmptyGroup(TABLE, 1, "table")).toBe(false);
    expect(withoutGroup(`${TABLE}|  |  |\n`, 4, "row")).toEqual({ markdown: TABLE, gone: 2 });
  });

  it("has a new row written from any of its columns", () => {
    expect(withRowAdded(TABLE, 3, { column: 0, text: "New" })).toEqual({ markdown: `${TABLE}| New |  |\n`, block: 4 });
  });
});

describe("a list that is left from an item with nothing in it", () => {
  it("has the text in the place of the item, with a list on each side of it", () => {
    expect(withListLeft("- a\n- x\n- b\n", 1, "T")).toEqual({ markdown: "- a\n\nT\n\n- b\n", block: 1 });
    expect(withListLeft("One\n\n- x\n- b\n\nEnd\n", 1, "T")).toEqual({ markdown: "One\n\nT\n\n- b\n\nEnd\n", block: 1 });
  });

  it("goes on counting after the text", () => {
    expect(withListLeft("1. a\n2. x\n3. b\n4. c\n", 1, "T").markdown).toBe("1. a\n\nT\n\n2. b\n3. c\n");
  });

  it("has the text after it for its last item, and for one of a list inside another", () => {
    expect(withListLeft("- a\n- x\n", 1, "T")).toEqual({ markdown: "- a\n\nT\n", block: 1 });
    expect(withListLeft("- a\n  - x\n  - b\n- c\n", 1, "T")).toEqual({ markdown: "- a\n  - b\n- c\n\nT\n", block: 3 });
  });
});
