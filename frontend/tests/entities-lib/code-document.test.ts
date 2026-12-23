import { describe, expect, it } from "vitest";
import { codeLanguageOfFile, loadCodeDocument, MAX_CODE_SOURCE_CHARACTERS, resolveSourcePath } from "@/entities/docs/lib/code/load-code-document";
import { DEFAULT_CODE_PLAYBACK, parseCodeConfig } from "@/entities/docs/lib/code/parse-code-config";
import { getCodeRoutes, isCodeRoute } from "@/entities/docs/lib/code/validate-code-route";

const reader = (files: Record<string, string>) => async (path: string) => files[path] ?? null;

describe("codeLanguageOfFile", () => {
  it.each([
    ["Main.java", "java"], ["main.rs", "rust"], ["sum.py", "python"], ["Program.cs", "csharp"], ["sum.cpp", "cpp"],
    ["sum.cc", "cpp"], ["sum.ts", "typescript"], ["sum.js", "javascript"], ["sum.mjs", "javascript"], ["main.go", "go"], ["sum.c", "c"],
  ])("knows the language of %s", (file, language) => {
    expect(codeLanguageOfFile(`docs/en/${file}`)).toBe(language);
  });

  it("does not guess a language for another kind of file", () => {
    expect(codeLanguageOfFile("notes.md")).toBeUndefined();
    expect(codeLanguageOfFile("code.json")).toBeUndefined();
  });
});

describe("resolveSourcePath", () => {
  it("resolves a source file beside the configuration", () => {
    expect(resolveSourcePath("docs/en/code-sum.json", "./sum.py")).toBe("docs/en/sum.py");
    expect(resolveSourcePath("code-sum.json", "samples/sum.py")).toBe("samples/sum.py");
  });

  it("refuses a file outside the folder of the configuration or of another kind", () => {
    expect(resolveSourcePath("docs/en/code.json", "../secret.py")).toBeUndefined();
    expect(resolveSourcePath("docs/en/code.json", "/etc/passwd.py")).toBeUndefined();
    expect(resolveSourcePath("docs/en/code.json", "https://example.com/a.py")).toBeUndefined();
    expect(resolveSourcePath("docs/en/code.json", "notes.md")).toBeUndefined();
  });
});

describe("parseCodeConfig", () => {
  it("reads the program, what it reads and prints, and how it runs step by step", () => {
    const config = parseCodeConfig({
      title: "Sum",
      description: "Adds two numbers",
      language: "python",
      file: "sum.py",
      input: "2 3\n",
      output: "5\n",
      debug: {
        breakpoints: [2],
        stepDurationMs: 800,
        steps: [
          { line: 1, note: "Read the numbers", variables: { a: 2, b: 3 } },
          { line: 2, stack: ["main", "add"], variables: { total: 5, items: [1, 2], ok: true, none: null }, output: "5\n" },
        ],
      },
    });

    expect(config.issues).toEqual([]);
    expect(config).toMatchObject({ title: "Sum", description: "Adds two numbers", language: "python", file: "sum.py", input: "2 3\n", output: "5\n", breakpoints: [2] });
    expect(config.playback.stepDurationMs).toBe(800);
    expect(config.steps).toEqual([
      { line: 1, note: "Read the numbers", stack: [], output: "", variables: [{ name: "a", value: "2" }, { name: "b", value: "3" }] },
      { line: 2, stack: ["main", "add"], output: "5\n", variables: [{ name: "total", value: "5" }, { name: "items", value: "[1,2]" }, { name: "ok", value: "true" }, { name: "none", value: "null" }] },
    ]);
  });

  it("keeps text values as they are written, in quotes", () => {
    const [step] = parseCodeConfig({ source: "x", language: "c", debug: { steps: [{ line: 1, variables: { name: "Ana" } }] } }).steps;
    expect(step.variables).toEqual([{ name: "name", value: '"Ana"' }]);
  });

  it("accepts the program written inside the configuration", () => {
    const config = parseCodeConfig({ language: "javascript", source: "console.log(1)" });
    expect(config).toMatchObject({ language: "javascript", source: "console.log(1)", steps: [], breakpoints: [], input: "", playback: DEFAULT_CODE_PLAYBACK });
    expect(config.output).toBeUndefined();
    expect(config.issues).toEqual([]);
  });

  it("reports every problem and keeps what is valid", () => {
    const config = parseCodeConfig({
      language: "cobol",
      input: 4,
      debug: { breakpoints: [0, 3, "x"], stepDurationMs: 5, steps: [{ line: 0 }, "nope", { line: 2, variables: [1], stack: "main", output: 7 }] },
    });

    expect(config.language).toBeUndefined();
    expect(config.breakpoints).toEqual([3]);
    expect(config.steps).toEqual([{ line: 2, stack: [], output: "", variables: [] }]);
    expect(config.playback).toEqual(DEFAULT_CODE_PLAYBACK);
    expect(config.issues).toEqual([
      '"language" must be one of java, rust, python, csharp, cpp, typescript, javascript, go, c',
      '"input" must be text',
      '"debug.stepDurationMs" must be a number from 100 to 60000',
      '"debug.breakpoints" must list line numbers, counted from 1',
      '"debug.steps[0].line" must be a line number, counted from 1',
      '"debug.steps[1]" must be an object',
      '"debug.steps[2].variables" must be an object of names and values',
      '"debug.steps[2].stack" must be a list of names',
      '"debug.steps[2].output" must be text',
    ]);
  });

  it("reports a configuration that is not an object", () => {
    expect(parseCodeConfig([]).issues).toEqual(["the configuration must be an object"]);
  });
});

describe("loadCodeDocument", () => {
  it("loads a source file on its own, with the language of its extension", async () => {
    const document = await loadCodeDocument("docs/en/Main.java", reader({ "docs/en/Main.java": "class Main {}" }));
    expect(document).toEqual({
      language: "java", source: "class Main {}", fileName: "Main.java", input: "", steps: [], breakpoints: [], playback: DEFAULT_CODE_PLAYBACK, issues: [],
      // The file the program is kept in, for what edits it where it is drawn.
      origin: { path: "docs/en/Main.java", kind: "file" },
    });
  });

  it("loads a configuration and the source file it names", async () => {
    const files = {
      "docs/en/code-sum.json": JSON.stringify({ title: "Sum", file: "sum.py", input: "2 3", output: "5", debug: { steps: [{ line: 1 }, { line: 9 }] } }),
      "docs/en/sum.py": "a, b = map(int, input().split())\nprint(a + b)",
    };
    const document = await loadCodeDocument("docs/en/code-sum.json", reader(files));

    expect(document).toMatchObject({ language: "python", fileName: "sum.py", title: "Sum", input: "2 3", output: "5", source: files["docs/en/sum.py"] });
    // A step outside the program is dropped and told to the reader.
    expect(document.steps.map((step) => step.line)).toEqual([1]);
    expect(document.issues).toEqual(['code-sum.json: "debug.steps[1].line" is 9, but the program has 2 lines']);
  });

  it("names a program written inside the configuration after its language", async () => {
    const document = await loadCodeDocument("docs/en/code.json", reader({ "docs/en/code.json": JSON.stringify({ language: "rust", source: "fn main() {}" }) }));
    expect(document).toMatchObject({ language: "rust", fileName: "code.rs", source: "fn main() {}", issues: [] });
  });

  it("tells what is missing instead of failing", async () => {
    const none = await loadCodeDocument("docs/en/missing.py", reader({}));
    expect(none).toMatchObject({ source: "", issues: ['the file "docs/en/missing.py" could not be read'] });

    const unknown = await loadCodeDocument("docs/en/notes.md", reader({}));
    expect(unknown.issues).toEqual(['"docs/en/notes.md" must be a configuration (.json, .xml, .txt, .ini, .config.js, .config.ts) or a source file (.java, .rs, .py, .cs, .cpp, .ts, .js, .go, .c)']);

    const broken = await loadCodeDocument("docs/en/code.json", reader({ "docs/en/code.json": "{" }));
    expect(broken.issues).toHaveLength(1);
    expect(broken.issues[0]).toMatch(/^code\.json: /);

    const noProgram = await loadCodeDocument("docs/en/code.json", reader({ "docs/en/code.json": "{}" }));
    expect(noProgram.issues).toEqual(['code.json: give the program as "file" or as "source"']);

    const noLanguage = await loadCodeDocument("docs/en/code.json", reader({ "docs/en/code.json": JSON.stringify({ source: "x" }) }));
    expect(noLanguage.issues).toEqual(['code.json: "language" is required when the program is written in "source"']);

    const outside = await loadCodeDocument("docs/en/code.json", reader({ "docs/en/code.json": JSON.stringify({ file: "../a.py" }) }));
    expect(outside.issues).toEqual(['code.json: "file" must name a source file in the folder of the configuration']);

    const gone = await loadCodeDocument("docs/en/code.json", reader({ "docs/en/code.json": JSON.stringify({ file: "a.py" }) }));
    expect(gone.issues).toEqual(['the file "docs/en/a.py" could not be read']);
  });

  it("refuses a program larger than the editor shows", async () => {
    const document = await loadCodeDocument("a.c", reader({ "a.c": "x".repeat(MAX_CODE_SOURCE_CHARACTERS + 1) }));
    expect(document.source).toBe("");
    expect(document.issues).toEqual([`the program is larger than ${MAX_CODE_SOURCE_CHARACTERS} characters`]);
  });
});

describe("configuration formats", () => {
  const PROGRAM = "n = int(input())\ntotal = 0\nprint(total)\n";
  const EXPECTED = {
    language: "python", fileName: "sum.py", source: PROGRAM, title: "Sum", input: "3\n", output: "6\n", breakpoints: [3], issues: [],
    steps: [
      { line: 1, variables: [], stack: [], output: "", note: "Reads n." },
      { line: 3, variables: [{ name: "n", value: "3" }, { name: "name", value: '"ana"' }], stack: ["main"], output: "6\n" },
    ],
  };
  const JSON_CONFIG = JSON.stringify({
    title: "Sum", file: "sum.py", input: "3\n", output: "6\n",
    debug: { stepDurationMs: 800, breakpoints: [3], steps: [{ line: 1, note: "Reads n." }, { line: 3, variables: { n: 3, name: "ana" }, stack: ["main"], output: "6\n" }] },
  });
  const SCRIPT_CONFIG = `export default ${JSON_CONFIG};\n`;
  const TYPED_CONFIG = `const config = ${JSON_CONFIG};\n\nexport default config;\n`;
  const XML_CONFIG = `<?xml version="1.0" encoding="UTF-8"?>
<code title="Sum">
  <file>sum.py</file>
  <input>3
</input>
  <output>6&#10;</output>
  <debug stepDurationMs="800">
    <breakpoint line="3"/>
    <step line="1"><note>Reads n.</note></step>
    <step line="3">
      <variable name="n">3</variable>
      <variable name="name">ana</variable>
      <frame>main</frame>
      <output>6&#10;</output>
    </step>
  </debug>
</code>
`;

  const STEPS = '[{"line": 1, "note": "Reads n."}, {"line": 3, "variables": {"n": 3, "name": "ana"}, "stack": ["main"], "output": "6\\n"}]';
  const TEXT_CONFIG = `# The same keys, one on each line.\ntitle = Sum\nfile = sum.py\ninput = "3\\n"\noutput = "6\\n"\ndebug.stepDurationMs = 800\ndebug.breakpoints = [3]\ndebug.steps = ${STEPS}\n`;
  const INI_CONFIG = `title = Sum\nfile = sum.py\ninput = "3\\n"\noutput = "6\\n"\n\n[debug]\nstepDurationMs = 800\nbreakpoints = [3]\nsteps = ${STEPS}\n`;

  it.each([
    ["code.json", JSON_CONFIG], ["code.config.js", SCRIPT_CONFIG], ["code.config.mjs", SCRIPT_CONFIG], ["code.config.ts", TYPED_CONFIG], ["code.xml", XML_CONFIG],
    ["code.txt", TEXT_CONFIG], ["code.ini", INI_CONFIG],
  ])("reads the same configuration from %s", async (name, text) => {
    const document = await loadCodeDocument(`docs/en/${name}`, reader({ [`docs/en/${name}`]: text, "docs/en/sum.py": PROGRAM }));

    expect(document).toMatchObject(EXPECTED);
    expect(document.playback.stepDurationMs).toBe(800);
  });

  it("shows a .js or .ts file that is not named as a configuration as a program", async () => {
    const document = await loadCodeDocument("docs/en/sum.ts", reader({ "docs/en/sum.ts": "export default { title: 1 };\n" }));

    expect(document).toMatchObject({ language: "typescript", source: "export default { title: 1 };\n", steps: [], issues: [] });
  });

  it("names a program written inside an .xml or script configuration after its language", async () => {
    const xml = '<code language="go"><source><![CDATA[package main\n]]></source></code>';
    expect(await loadCodeDocument("a/code.xml", reader({ "a/code.xml": xml }))).toMatchObject({ fileName: "code.go", source: "package main\n", issues: [] });
    const script = 'export default { language: "rust", source: "fn main() {}" };';
    expect(await loadCodeDocument("a/code.config.ts", reader({ "a/code.config.ts": script }))).toMatchObject({ fileName: "code.rs", issues: [] });
    const lines = 'language = rust\nsource = "fn main() {}"';
    expect(await loadCodeDocument("a/code.txt", reader({ "a/code.txt": lines }))).toMatchObject({ fileName: "code.rs", source: "fn main() {}", issues: [] });
  });

  it("joins the files a configuration names in extends, each in its own format", async () => {
    const document = await loadCodeDocument("docs/en/code.json", reader({
      "docs/en/code.json": JSON.stringify({ extends: ["debug/steps.ini", "debug/more.xml"], title: "Sum", file: "sum.py" }),
      "docs/en/debug/steps.ini": 'input = "3\\n"\n[debug]\nstepDurationMs = 800\nsteps = [{"line": 1, "note": "Reads n."}]',
      "docs/en/debug/more.xml": '<code><debug><breakpoint line="3"/><step line="3"><note>Prints.</note></step></debug></code>',
      "docs/en/sum.py": PROGRAM,
    }));

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Sum", fileName: "sum.py", input: "3\n", breakpoints: [3] });
    expect(document.steps.map((step) => [step.line, step.note])).toEqual([[1, "Reads n."], [3, "Prints."]]);
    expect(document.playback.stepDurationMs).toBe(800);
  });

  it("names the file of extends that cannot be used", async () => {
    const document = await loadCodeDocument("docs/en/code.json", reader({ "docs/en/code.json": JSON.stringify({ extends: "debug/steps.json", file: "sum.py" }), "docs/en/sum.py": PROGRAM }));

    expect(document.source).toBe("");
    expect(document.issues).toEqual(['code.json: "docs/en/debug/steps.json", named in "extends" of docs/en/code.json, could not be read']);
  });

  it("reports what is wrong in an .xml configuration", async () => {
    const broken = await loadCodeDocument("a/code.xml", reader({ "a/code.xml": "<code><file>sum.py</code>" }));
    expect(broken.issues).toEqual([expect.stringMatching(/^code\.xml: expected "<\/file>"/)]);

    const xml = '<code><file>sum.py</file><debug stepDurationMs="fast"><breakpoint/><step line="x"/><step><note>no line</note></step></debug></code>';
    const invalid = await loadCodeDocument("a/code.xml", reader({ "a/code.xml": xml, "a/sum.py": PROGRAM }));
    expect(invalid.source).toBe(PROGRAM);
    expect(invalid.issues).toEqual([
      expect.stringContaining('"debug.stepDurationMs"'),
      expect.stringContaining('"debug.breakpoints"'),
      expect.stringContaining('"debug.steps[0].line"'),
      expect.stringContaining('"debug.steps[1].line"'),
    ]);
  });
});

describe("code routes", () => {
  it("needs an integer id and one path per language", () => {
    expect(isCodeRoute({ id: 80, path: { en: "docs/en/sum.py" } })).toBe(true);
    expect(isCodeRoute({ id: 80, path: {} })).toBe(false);
    expect(isCodeRoute({ id: "80", path: { en: "a.py" } })).toBe(false);
    expect(isCodeRoute({ id: 80, path: { en: " " } })).toBe(false);
    expect(getCodeRoutes([{ id: 1, path: { en: "a.py" } }, null, { id: 2 }])).toHaveLength(1);
    expect(getCodeRoutes(undefined)).toEqual([]);
  });
});
