/**
 * Reads an `.xml` configuration file as a tree of elements. Only what a
 * configuration needs is accepted: elements, attributes, text, CDATA, comments
 * and the predefined entities. A document type declaration is refused, so a
 * file cannot define entities of its own.
 */
import { ConfigModuleError } from "./parse-config-module";

const MAX_XML_CHARACTERS = 200_000;
const MAX_NESTING = 32;
const CDATA_START = "<![CDATA[";
const NAME = /[A-Za-z_][\w.-]*/y;
const ATTRIBUTE_VALUE = /"([^"<]*)"|'([^'<]*)'/y;
const ENTITY = /&(#x[\da-fA-F]+|#\d+|[A-Za-z]+);/g;
const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

export interface XmlElement {
  name: string;
  attributes: Readonly<Record<string, string>>;
  children: readonly XmlElement[];
  /** Text written directly inside the element, CDATA included, as it was typed. */
  text: string;
}

class XmlReader {
  private position = 0;

  constructor(private readonly source: string) {}

  readDocument(): XmlElement {
    this.skipProlog();
    if (this.source[this.position] !== "<") throw this.fail("expected the root element");
    const root = this.readElement(0);
    this.skipProlog();
    if (this.position < this.source.length) throw this.fail("only one root element is allowed");
    return root;
  }

  private fail(message: string): ConfigModuleError {
    const line = this.source.slice(0, this.position).split("\n").length;
    return new ConfigModuleError(`${message} (line ${line})`);
  }

  private startsWith(text: string): boolean {
    return this.source.startsWith(text, this.position);
  }

  /** Moves past `end`, returning what was before it. */
  private readUntil(end: string, what: string): string {
    const found = this.source.indexOf(end, this.position);
    if (found === -1) throw this.fail(`${what} is not closed`);
    const text = this.source.slice(this.position, found);
    this.position = found + end.length;
    return text;
  }

  private skipWhitespace(): void {
    while (/\s/.test(this.source[this.position] ?? "")) this.position++;
  }

  /** Whitespace, comments and the XML declaration around the root element. */
  private skipProlog(): void {
    for (;;) {
      this.skipWhitespace();
      if (this.startsWith("<!--")) this.readUntil("-->", "a comment");
      else if (this.startsWith("<?")) this.readUntil("?>", "a processing instruction");
      else if (this.startsWith("<!DOCTYPE")) throw this.fail("a document type declaration is not accepted");
      else return;
    }
  }

  private readName(what: string): string {
    NAME.lastIndex = this.position;
    const name = NAME.exec(this.source)?.[0];
    if (!name) throw this.fail(`expected ${what}`);
    this.position += name.length;
    return name;
  }

  private decode(text: string): string {
    return text.replace(ENTITY, (whole, code: string) => {
      if (code.startsWith("#")) {
        const point = code[1] === "x" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
        if (point > 0x10ffff) throw this.fail(`"${whole}" is not a character`);
        return String.fromCodePoint(point);
      }
      const value = ENTITIES[code];
      if (value === undefined) throw this.fail(`the entity "${whole}" is not known`);
      return value;
    });
  }

  private readAttributes(): Record<string, string> {
    const attributes: Record<string, string> = {};
    for (;;) {
      this.skipWhitespace();
      const next = this.source[this.position];
      if (next === ">" || next === "/" || next === undefined) return attributes;
      const name = this.readName("an attribute name");
      this.skipWhitespace();
      if (this.source[this.position] !== "=") throw this.fail(`expected "=" after the attribute "${name}"`);
      this.position++;
      this.skipWhitespace();
      ATTRIBUTE_VALUE.lastIndex = this.position;
      const value = ATTRIBUTE_VALUE.exec(this.source);
      if (!value) throw this.fail(`the attribute "${name}" needs a quoted value`);
      this.position += value[0].length;
      if (Object.hasOwn(attributes, name)) throw this.fail(`the attribute "${name}" is repeated`);
      if (name !== "__proto__") attributes[name] = this.decode(value[1] ?? value[2]);
    }
  }

  private readElement(depth: number): XmlElement {
    if (depth > MAX_NESTING) throw this.fail("the configuration is nested too deeply");
    this.position++;
    const name = this.readName("an element name");
    const attributes = this.readAttributes();
    if (this.startsWith("/>")) {
      this.position += 2;
      return { name, attributes, children: [], text: "" };
    }
    if (this.source[this.position] !== ">") throw this.fail(`the element "${name}" is not closed`);
    this.position++;
    const children: XmlElement[] = [];
    let text = "";
    while (!this.startsWith("</")) {
      if (this.position >= this.source.length) throw this.fail(`the element "${name}" is not closed`);
      if (this.source[this.position] === "<" && !this.startsWith("<!") && !this.startsWith("<?")) children.push(this.readElement(depth + 1));
      else text += this.readText();
    }
    this.readClosingTag(name);
    return { name, attributes, children, text };
  }

  private readClosingTag(name: string): void {
    this.position += 2;
    const closing = this.readName("an element name");
    this.skipWhitespace();
    if (closing !== name || this.source[this.position] !== ">") throw this.fail(`expected "</${name}>"`);
    this.position++;
  }

  /** The text at the position: plain text, a CDATA section, or nothing for a comment or an instruction. */
  private readText(): string {
    if (this.startsWith("<![CDATA[")) {
      this.position += CDATA_START.length;
      return this.readUntil("]]>", "a CDATA section");
    }
    if (this.startsWith("<!--")) {
      this.readUntil("-->", "a comment");
      return "";
    }
    if (this.startsWith("<?")) {
      this.readUntil("?>", "a processing instruction");
      return "";
    }
    if (this.source[this.position] === "<") throw this.fail("a declaration is not accepted here");
    const end = this.source.indexOf("<", this.position);
    const stop = end === -1 ? this.source.length : end;
    const text = this.decode(this.source.slice(this.position, stop));
    this.position = stop;
    return text;
  }
}

/** Parses the text of an `.xml` configuration file into its root element. */
export function parseConfigXml(text: string, fileName: string): XmlElement {
  if (text.length > MAX_XML_CHARACTERS) throw new ConfigModuleError(`${fileName} is larger than ${MAX_XML_CHARACTERS} characters`);
  return new XmlReader(text.replace(/^﻿/, "").replaceAll("\r\n", "\n")).readDocument();
}
