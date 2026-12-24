import { describe, expect, it } from "vitest";
import { attributeOf, htmlTags, placeInHtml, withAttributeOf } from "@/page-slices/create-docs/model/in-place/html-pieces";

const tagsOf = (html: string): string[] => htmlTags(html).map(({ name, kind }) => `${name} ${kind}`);

describe("the tags of a piece of HTML", () => {
  it("open an element, close one, or stand for one that holds nothing", () => {
    expect(tagsOf('<P align="center"><img src="a.png"> <my-tag/>x<br></P>')).toEqual(["p opens", "img stands", "my-tag stands", "br stands", "p closes"]);
  });

  it("are none of what an attribute says, and none of what a remark has", () => {
    expect(tagsOf('<a title="</a><b>">x</a><!-- <i> -->')).toEqual(["a opens", "a closes"]);
    expect(tagsOf("a < b <!-- never closed <i>")).toEqual([]);
  });

  it("are read at once, also in what is almost one", () => {
    const start = performance.now();
    for (const almost of ["<a ", "<a '", '<a "', "<!--", "<a b='c' "]) htmlTags(almost.repeat(20_000));
    expect(performance.now() - start).toBeLessThan(1500);
  });
});

describe("an attribute of a tag", () => {
  const [tag] = htmlTags(`<p title='align="left"' ALIGN=center open data-x="1">`);

  it("is what the tag says with its name, in quotes or not", () => {
    expect(attributeOf(tag, "align")?.value).toBe("center");
    expect(attributeOf(tag, "title")?.value).toBe('align="left"');
    expect(attributeOf(tag, "open")?.value).toBe("");
    expect(attributeOf(tag, "width")).toBeUndefined();
  });

  it("takes another value where it is written, or goes, or is added after the name of the tag", () => {
    const html = '<p title="x" align="center" id="y">One</p>';
    const [own] = htmlTags(html);
    expect(withAttributeOf(html, own, "align", "right")).toBe('<p title="x" align="right" id="y">One</p>');
    expect(withAttributeOf(html, own, "align", undefined)).toBe('<p title="x" id="y">One</p>');
    expect(withAttributeOf("<b>One</b>", htmlTags("<b>One</b>")[0], "align", "left")).toBe('<b align="left">One</b>');
    expect(withAttributeOf("<b>One</b>", htmlTags("<b>One</b>")[0], "align", undefined)).toBe("<b>One</b>");
  });
});

describe("the place of a letter of the page in a piece of HTML", () => {
  const html = "<p>\n  <b>A&amp;B</b><br>C<!-- x --></p>";
  const after = (letters: number): string => html.slice(0, placeInHtml(html, letters));

  it("counts what the page draws: letters, what is written by its name, pictures and breaks of line", () => {
    expect(after(4)).toBe("<p>\n  <b>A");
    expect(after(5)).toBe("<p>\n  <b>A&amp;");
    expect(after(7)).toBe("<p>\n  <b>A&amp;B</b><br>");
    expect(after(8)).toBe("<p>\n  <b>A&amp;B</b><br>C");
  });

  it("is before the first letter for none, and the end of the piece for more than there are", () => {
    expect(after(0)).toBe("<p>");
    expect(after(99)).toBe(html);
  });
});
