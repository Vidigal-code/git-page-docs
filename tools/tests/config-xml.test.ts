import { describe, expect, it } from "vitest";
import { ConfigModuleError, parseConfigXml } from "../src/config-format";

describe("parseConfigXml", () => {
  it("reads elements, attributes, text and CDATA as they were typed", () => {
    const root = parseConfigXml(
      '<?xml version="1.0" encoding="UTF-8"?>\r\n<!-- a program -->\n<code title="A &amp; B" lang=\'py\'>\n  <input>3\n</input>\n  <source><![CDATA[if a < b && c:\n  print("x")]]></source>\n  <empty/>\n  <note>&lt;ok&gt; &#65;&#x42; &quot;q&quot; &apos;a&apos;</note>\n</code>\n',
      "code.xml",
    );

    expect(root.name).toBe("code");
    expect(root.attributes).toEqual({ title: "A & B", lang: "py" });
    expect(root.children.map((child) => child.name)).toEqual(["input", "source", "empty", "note"]);
    expect(root.children[0].text).toBe("3\n");
    expect(root.children[1].text).toBe('if a < b && c:\n  print("x")');
    expect(root.children[2]).toEqual({ name: "empty", attributes: {}, children: [], text: "" });
    expect(root.children[3].text).toBe("<ok> AB \"q\" 'a'");
  });

  it.each([
    ["<!DOCTYPE code [<!ENTITY x \"y\">]><code/>", /document type/],
    ["<code>&custom;</code>", /entity "&custom;" is not known/],
    ["<code><a></b></code>", /expected "<\/a>"/],
    ["<code>", /"code" is not closed/],
    ["<code a=1/>", /quoted value/],
    ['<code a="1" a="2"/>', /repeated/],
    ["<code/><other/>", /only one root/],
    ["plain text", /root element/],
    ["<code><!-- open</code>", /comment is not closed/],
    ["<code>&#x110000;</code>", /not a character/],
  ])("refuses %s", (text, problem) => {
    expect(() => parseConfigXml(text, "code.xml")).toThrow(ConfigModuleError);
    expect(() => parseConfigXml(text, "code.xml")).toThrow(problem);
  });

  it("tells the line of a problem", () => {
    expect(() => parseConfigXml("<code>\n  <a>\n</code>", "code.xml")).toThrow(/line 3/);
  });

  it("refuses a file that is too large or nested too deeply", () => {
    expect(() => parseConfigXml(`<code>${"x".repeat(200_001)}</code>`, "code.xml")).toThrow(/larger than/);
    expect(() => parseConfigXml(`${"<a>".repeat(40)}${"</a>".repeat(40)}`, "code.xml")).toThrow(/nested too deeply/);
  });

  it("never sets the prototype of the attributes", () => {
    const root = parseConfigXml('<code __proto__="x" a="1"/>', "code.xml");
    expect(Object.keys(root.attributes)).toEqual(["a"]);
  });
});
