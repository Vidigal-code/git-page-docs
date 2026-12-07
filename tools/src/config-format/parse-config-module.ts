/**
 * Reads the configuration object of a `.json`, `.js`, `.mjs` or `.ts` file as
 * data. Script files are never executed: only the literal assigned to
 * `export default` (directly, through a helper call or through one constant)
 * is parsed, so a configuration cannot run code in the reader's browser.
 */

const MAX_CONFIG_CHARACTERS = 200_000;
const MAX_NESTING = 32;
const IDENTIFIER = /[A-Za-z_$][\w$]*/y;
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const ESCAPES: Readonly<Record<string, string>> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", 0: "\0" };
const KEYWORDS: Readonly<Record<string, unknown>> = { true: true, false: false, null: null };

export class ConfigModuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigModuleError";
  }
}

class LiteralReader {
  private position: number;

  constructor(private readonly text: string, start: number) {
    this.position = start;
  }

  readValue(depth = 0): unknown {
    if (depth > MAX_NESTING) throw this.fail("the configuration is nested too deeply");
    this.skipTrivia();
    const character = this.text[this.position];
    if (character === "{") return this.readObject(depth);
    if (character === "[") return this.readArray(depth);
    if (character === '"' || character === "'" || character === "`") return this.readString();
    return this.readNumber() ?? this.readWord(depth);
  }

  private readObject(depth: number): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    this.position++;
    for (;;) {
      this.skipTrivia();
      if (this.take("}")) return result;
      const key = this.readKey();
      this.skipTrivia();
      if (!this.take(":")) throw this.fail(`expected ":" after the key "${key}"`);
      const value = this.readValue(depth + 1);
      if (key !== "__proto__") result[key] = value;
      this.skipTrivia();
      if (this.take(",")) continue;
      if (this.take("}")) return result;
      throw this.fail('expected "," or "}"');
    }
  }

  private readArray(depth: number): unknown[] {
    const result: unknown[] = [];
    this.position++;
    for (;;) {
      this.skipTrivia();
      if (this.take("]")) return result;
      result.push(this.readValue(depth + 1));
      this.skipTrivia();
      if (this.take(",")) continue;
      if (this.take("]")) return result;
      throw this.fail('expected "," or "]"');
    }
  }

  private readKey(): string {
    const character = this.text[this.position];
    if (character === '"' || character === "'") return this.readString();
    const identifier = this.match(IDENTIFIER);
    if (identifier === undefined) throw this.fail("expected a property name");
    return identifier;
  }

  private readString(): string {
    const quote = this.text[this.position++];
    let value = "";
    while (this.position < this.text.length) {
      const character = this.text[this.position++];
      if (character === quote) return value;
      if (character === "\\") {
        const escaped = this.text[this.position++];
        value += ESCAPES[escaped] ?? escaped;
      } else if (quote === "`" && character === "$" && this.text[this.position] === "{") {
        throw this.fail("template expressions are not supported; write the text literally");
      } else {
        value += character;
      }
    }
    throw this.fail("a text value is not closed");
  }

  private readNumber(): number | undefined {
    const raw = this.match(NUMBER);
    return raw === undefined ? undefined : Number(raw);
  }

  /** `true`, `false`, `null`, or a helper call wrapping the literal: `defineConfig({ ... })`. */
  private readWord(depth: number): unknown {
    const word = this.match(IDENTIFIER);
    if (word === undefined) throw this.fail("expected a value");
    if (word in KEYWORDS) return KEYWORDS[word];
    this.skipTrivia();
    if (!this.take("(")) throw this.fail(`"${word}" is not a literal value`);
    const value = this.readValue(depth + 1);
    this.skipTrivia();
    this.take(",");
    this.skipTrivia();
    if (!this.take(")")) throw this.fail(`the call to "${word}" must wrap a single literal`);
    return value;
  }

  private match(pattern: RegExp): string | undefined {
    pattern.lastIndex = this.position;
    const found = pattern.exec(this.text)?.[0];
    if (found === undefined) return undefined;
    this.position += found.length;
    return found;
  }

  private take(character: string): boolean {
    if (this.text[this.position] !== character) return false;
    this.position++;
    return true;
  }

  private skipTrivia(): void {
    for (;;) {
      const rest = this.text.slice(this.position, this.position + 2);
      if (rest === "//") {
        const end = this.text.indexOf("\n", this.position);
        this.position = end === -1 ? this.text.length : end + 1;
      } else if (rest === "/*") {
        const end = this.text.indexOf("*/", this.position);
        if (end === -1) throw this.fail("a comment is not closed");
        this.position = end + 2;
      } else if (/\s/.test(this.text[this.position] ?? "")) {
        this.position++;
      } else {
        return;
      }
    }
  }

  private fail(reason: string): ConfigModuleError {
    const line = this.text.slice(0, this.position).split("\n").length;
    return new ConfigModuleError(`${reason} (line ${line})`);
  }
}

/** The name when `export default` is followed by an identifier alone on its line (`export default config;`), not by a literal. */
function exportedConstantName(afterExport: string): string | undefined {
  const [line = ""] = afterExport.split("\n", 1);
  const name = /^[A-Za-z_$][\w$]*/.exec(line)?.[0];
  if (!name) return undefined;
  const rest = line.slice(name.length).trim();
  return rest === "" || rest === ";" ? name : undefined;
}

/** Where the literal of `export default` starts: right after it, or after `const name =` when a constant is exported. */
function findDefaultExport(text: string): number {
  const exported = /(?:^|[\n;])[ \t]*export\s+default\s+/.exec(text);
  if (!exported) throw new ConfigModuleError('the file has no "export default"');
  const start = exported.index + exported[0].length;
  const reference = exportedConstantName(text.slice(start));
  if (!reference) return start;
  const name = reference.replaceAll("$", String.raw`\$`);
  const declaration = new RegExp(String.raw`(?:^|[\n;])\s*(?:export\s+)?(?:const|let|var)\s+${name}\b[^=\n]*=\s*`).exec(text);
  if (!declaration) throw new ConfigModuleError(`the exported constant "${reference}" is not declared in the file`);
  return declaration.index + declaration[0].length;
}

/** The configuration object of a `.json` file, or of the default export of a script file. */
export function parseConfigModule(text: string, fileName: string): unknown {
  if (text.length > MAX_CONFIG_CHARACTERS) throw new ConfigModuleError("the configuration file is too large");
  if (/\.json$/i.test(fileName)) {
    try {
      return JSON.parse(text) as unknown;
    } catch (error) {
      throw new ConfigModuleError(error instanceof Error ? error.message : "the file is not valid JSON");
    }
  }
  return new LiteralReader(text, findDefaultExport(text)).readValue();
}
