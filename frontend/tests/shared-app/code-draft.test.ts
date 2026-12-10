import { describe, expect, it } from "vitest";
import { CODE_LANGUAGES } from "@/entities/docs";
import {
  configFile,
  createDraft,
  draftToConfig,
  draftToDocument,
  readVariables,
  reduceDraft,
  routeSnippet,
  sourceFile,
  sourceFileName,
  type CodeDraft,
} from "@/page-slices/code-studio/model/code-draft";

const draftOf = (changes: Partial<CodeDraft>): CodeDraft => ({ ...createDraft("javascript"), ...changes });

describe("starter of a language", () => {
  it.each(CODE_LANGUAGES)("gives %s a program whose steps stop at lines it has", (language) => {
    const draft = createDraft(language);
    const lines = draft.source.trimEnd().split("\n");
    const document = draftToDocument(draft);

    expect(document.issues).toEqual([]);
    expect(document.steps).toHaveLength(3);
    for (const step of document.steps) expect(lines[step.line - 1].trim()).not.toBe("");
    expect(document.output).toBe("5\n");
    expect(document.steps.at(-1)?.output).toBe("5\n");
  });

  it("names the file after the language, and a Java one after its class", () => {
    expect(sourceFileName("java")).toBe("Main.java");
    expect(sourceFileName("csharp")).toBe("main.cs");
    expect(sourceFileName("cpp")).toBe("main.cpp");
    expect(sourceFileName("rust")).toBe("main.rs");
  });
});

describe("changes of the draft", () => {
  it("replaces the program with the starter of another language", () => {
    const edited = reduceDraft(createDraft("javascript"), { type: "field", field: "source", value: "let x;" });
    const changed = reduceDraft(edited, { type: "language", language: "go" });
    expect(changed).toEqual(createDraft("go"));
  });

  it("writes a field and leaves the others as they were", () => {
    const draft = createDraft("python");
    const changed = reduceDraft(draft, { type: "field", field: "input", value: "7\n" });
    expect(changed).toEqual({ ...draft, input: "7\n" });
  });

  it("adds an empty step with an id no other step has, also after one was removed", () => {
    const removed = reduceDraft(createDraft("javascript"), { type: "removeStep", id: 3 });
    const added = reduceDraft(removed, { type: "addStep" });
    expect(added.steps.map((step) => step.id)).toEqual([1, 2, 4]);
    expect(added.steps.at(-1)).toEqual({ id: 4, line: "", variables: "", stack: "", output: "", note: "" });
  });

  it("writes one field of one step", () => {
    const changed = reduceDraft(createDraft("javascript"), { type: "step", id: 2, field: "note", value: "a is set" });
    expect(changed.steps.map((step) => step.note)).toEqual(["", "a is set", ""]);
  });

  it("clears everything but the language, so the program is written from nothing", () => {
    const cleared = reduceDraft(draftOf({ title: "Sum", input: "1" }), { type: "clear" });
    expect(cleared).toMatchObject({ language: "javascript", title: "", source: "", input: "", output: "", steps: [] });
    expect(draftToConfig(cleared)).toEqual({ language: "javascript", source: "" });
  });
});

describe("variables written as text", () => {
  it("reads numbers, booleans and quoted text as what they are, and anything else as text", () => {
    expect(readVariables('a = 2\nok = true\nname = "Ana"\nlist = [1, 2]\nword = hello')).toEqual({ a: 2, ok: true, name: "Ana", list: [1, 2], word: "hello" });
  });

  it("keeps an equals sign of the value and leaves out lines without a name", () => {
    expect(readVariables("expr = a = b\n\n = 3\nalone")).toEqual({ expr: "a = b", alone: "" });
  });
});

describe("configuration of the draft", () => {
  it("writes only what was filled in", () => {
    const steps = [{ id: 1, line: "2", variables: "", stack: " main , add ", output: "", note: "  first  " }];
    expect(draftToConfig(draftOf({ title: " Sum ", source: "x", input: "", output: "", steps }))).toEqual({
      language: "javascript",
      source: "x",
      title: "Sum",
      debug: { steps: [{ line: 2, stack: ["main", "add"], note: "first" }] },
    });
  });

  it("shows in the preview the problem of a step without a valid line", () => {
    const steps = [{ id: 1, line: "abc", variables: "", stack: "", output: "", note: "" }];
    const document = draftToDocument(draftOf({ steps }));
    expect(document.steps).toEqual([]);
    expect(document.issues).toEqual(['"debug.steps[0].line" must be a line number, counted from 1']);
  });

  it("builds the document from the configuration that is downloaded", () => {
    const draft = draftOf({ title: "Sum", input: "1\n" });
    const document = draftToDocument(draft);
    expect(document).toMatchObject({ language: "javascript", fileName: "main.js", title: "Sum", input: "1\n", output: "5\n", source: draft.source });
    expect(document.steps[2].variables).toEqual([{ name: "a", value: "2" }, { name: "b", value: "3" }]);
  });
});

describe("files of the draft", () => {
  it("gives the configuration as JSON that reads back to the same configuration", () => {
    const draft = createDraft("rust");
    const file = configFile(draft);
    expect(file.name).toBe("code-rust.json");
    expect(file.mimeType).toContain("application/json");
    expect(JSON.parse(file.text)).toEqual(draftToConfig(draft));
  });

  it("gives the program alone as a source file of its language", () => {
    const draft = createDraft("java");
    expect(sourceFile(draft)).toMatchObject({ name: "Main.java", text: draft.source });
  });

  it("shows the route and the menu entry that turn the file into a page", () => {
    const snippet = JSON.parse(routeSnippet(draftOf({ title: "Sum" }), "docs/en"));
    expect(snippet.routesCode[0]).toMatchObject({ path: { en: "docs/en/code-javascript.json" }, title: { en: "Sum" }, editable: true });
    expect(snippet.menusHeaderCode[0].en).toEqual({ title: "Sum", pathClick: `page:${snippet.routesCode[0].id}` });
  });

  it("names the page after the file when no title was written", () => {
    const snippet = JSON.parse(routeSnippet(createDraft("c"), "docs/en"));
    expect(snippet.routesCode[0].title.en).toBe("main.c");
  });
});
