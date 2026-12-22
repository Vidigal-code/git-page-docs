import { describe, expect, it } from "vitest";
import { htmlLinks, markdownLinks, uniqueLinks } from "../src/json-context/links";

/** Long enough that reading the text again for each sign of it does not end in the time given. */
const MANY = 200_000;
/** Far more than reading such a text once takes, on a busy machine too. */
const ONCE = { timeout: 5_000 };

describe("the addresses a Markdown text names, in a text written to be hard to read", () => {
  it("reads a picture that is itself a link as the picture and the address it leads to", () => {
    expect(uniqueLinks(markdownLinks("[![Logo](https://example.com/logo.png)](https://example.com/home)"))).toEqual([
      { url: "https://example.com/logo.png", text: "Logo", kind: "image" },
      { url: "https://example.com/home", kind: "link" },
    ]);
  });

  it("keeps the title of a link out of its address", () => {
    expect(markdownLinks('[Guide](./guide.md "How to start")')).toEqual([{ url: "./guide.md", text: "Guide", kind: "link" }]);
  });

  it("reads once a text of brackets that are never closed", ONCE, () => {
    expect(markdownLinks("[".repeat(MANY))).toEqual([]);
  });

  it("reads once a text of links whose address is never closed", ONCE, () => {
    expect(markdownLinks("[a]( b ".repeat(MANY / 7))).toEqual([]);
  });

  it("reads once an address followed by a long run of punctuation", ONCE, () => {
    const text = `https://example.com/${".".repeat(MANY)}a and https://example.com/guide.`;

    expect(markdownLinks(text).at(-1)).toEqual({ url: "https://example.com/guide", kind: "link" });
  });
});

describe("the addresses an HTML text names, in a text written to be hard to read", () => {
  it("reads once a text of elements that are never closed", ONCE, () => {
    expect(htmlLinks("<a ".repeat(MANY / 3))).toEqual([]);
  });

  it("reads the address of an element that follows one that is never closed", () => {
    expect(htmlLinks('<a <img src="https://example.com/logo.png" alt="Logo">')).toEqual([{ url: "https://example.com/logo.png", kind: "image" }]);
  });
});
