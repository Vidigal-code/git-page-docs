import { CODE_EXTENSIONS, parseCodeConfig, type CodeDocument, type CodeLanguage } from "@/entities/docs";

/** One step as it is typed: every field is text until the configuration is built. */
export interface StepDraft {
  id: number;
  line: string;
  /** One variable per line, written as `name = value`. */
  variables: string;
  /** Functions being run, the outermost first, separated by commas. */
  stack: string;
  output: string;
  note: string;
}

/** A program being written in the page, with what it reads, what it should print and its steps. */
export interface CodeDraft {
  language: CodeLanguage;
  title: string;
  source: string;
  input: string;
  output: string;
  steps: StepDraft[];
  /** Id the next added step takes. */
  nextStepId: number;
}

export type StepField = Exclude<keyof StepDraft, "id">;
export type DraftField = "title" | "source" | "input" | "output";

export type DraftAction =
  | { type: "language"; language: CodeLanguage }
  | { type: "field"; field: DraftField; value: string }
  | { type: "addStep" }
  | { type: "removeStep"; id: number }
  | { type: "step"; id: number; field: StepField; value: string }
  | { type: "clear" };

interface Starter {
  source: string;
  /** Line of the first of the three statements the starter steps follow. */
  firstLine: number;
}

const STARTER_OUTPUT = "5\n";
const VARIABLE_SEPARATOR = "=";
const STACK_SEPARATOR = ",";
const SOURCE_MIME_TYPE = "text/plain;charset=utf-8";
const CONFIG_MIME_TYPE = "application/json;charset=utf-8";
/** Class a Java program must be saved under to compile. */
const JAVA_FILE_NAME = "Main.java";

/** The same small program in every language: two numbers and their sum. */
const STARTERS: Readonly<Record<CodeLanguage, Starter>> = {
  java: { firstLine: 3, source: "class Main {\n    public static void main(String[] args) {\n        int a = 2;\n        int b = 3;\n        System.out.println(a + b);\n    }\n}\n" },
  rust: { firstLine: 2, source: "fn main() {\n    let a = 2;\n    let b = 3;\n    println!(\"{}\", a + b);\n}\n" },
  python: { firstLine: 1, source: "a = 2\nb = 3\nprint(a + b)\n" },
  csharp: { firstLine: 5, source: "using System;\n\nclass Program {\n    static void Main() {\n        int a = 2;\n        int b = 3;\n        Console.WriteLine(a + b);\n    }\n}\n" },
  cpp: { firstLine: 4, source: "#include <iostream>\n\nint main() {\n    int a = 2;\n    int b = 3;\n    std::cout << a + b << std::endl;\n    return 0;\n}\n" },
  typescript: { firstLine: 1, source: "const a: number = 2;\nconst b: number = 3;\nconsole.log(a + b);\n" },
  javascript: { firstLine: 1, source: "const a = 2;\nconst b = 3;\nconsole.log(a + b);\n" },
  go: { firstLine: 6, source: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\ta := 2\n\tb := 3\n\tfmt.Println(a + b)\n}\n" },
  c: { firstLine: 4, source: "#include <stdio.h>\n\nint main(void) {\n    int a = 2;\n    int b = 3;\n    printf(\"%d\\n\", a + b);\n    return 0;\n}\n" },
};

function emptyStep(id: number): StepDraft {
  return { id, line: "", variables: "", stack: "", output: "", note: "" };
}

/** The steps of the starter: the two values are set, then their sum is printed. */
function starterSteps(firstLine: number): StepDraft[] {
  return [
    { ...emptyStep(1), line: String(firstLine) },
    { ...emptyStep(2), line: String(firstLine + 1), variables: "a = 2" },
    { ...emptyStep(3), line: String(firstLine + 2), variables: "a = 2\nb = 3", output: STARTER_OUTPUT },
  ];
}

/** A draft to start from: the starter program of the language, with its steps. */
export function createDraft(language: CodeLanguage): CodeDraft {
  const starter = STARTERS[language];
  const steps = starterSteps(starter.firstLine);
  return { language, title: "", source: starter.source, input: "", output: STARTER_OUTPUT, steps, nextStepId: steps.length + 1 };
}

/** Nothing written yet: the program, what it reads and prints, and its steps are all for the user to write. */
function clearedDraft(draft: CodeDraft): CodeDraft {
  return { ...draft, title: "", source: "", input: "", output: "", steps: [] };
}

export function reduceDraft(draft: CodeDraft, action: DraftAction): CodeDraft {
  switch (action.type) {
    // Another language is another program: its starter replaces what was there.
    case "language":
      return createDraft(action.language);
    case "field":
      return { ...draft, [action.field]: action.value };
    case "addStep":
      return { ...draft, steps: [...draft.steps, emptyStep(draft.nextStepId)], nextStepId: draft.nextStepId + 1 };
    case "removeStep":
      return { ...draft, steps: draft.steps.filter((step) => step.id !== action.id) };
    case "step":
      return { ...draft, steps: draft.steps.map((step) => (step.id === action.id ? { ...step, [action.field]: action.value } : step)) };
    case "clear":
      return clearedDraft(draft);
  }
}

/** A value as a debugger shows it: a number, `true` or a quoted text stays what it is; anything else is text. */
function readValue(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** The lines written as `name = value`, as the object a configuration takes; lines without a name are left out. */
export function readVariables(text: string): Record<string, unknown> {
  const entries = text.split("\n").flatMap((line): [string, unknown][] => {
    const at = line.indexOf(VARIABLE_SEPARATOR);
    const name = (at === -1 ? line : line.slice(0, at)).trim();
    if (!name) return [];
    return [[name, at === -1 ? "" : readValue(line.slice(at + 1).trim())]];
  });
  return Object.fromEntries(entries);
}

function readStack(text: string): string[] {
  return text.split(STACK_SEPARATOR).map((frame) => frame.trim()).filter(Boolean);
}

function stepConfig(step: StepDraft): Record<string, unknown> {
  const config: Record<string, unknown> = { line: Number(step.line) };
  const variables = readVariables(step.variables);
  const stack = readStack(step.stack);
  if (Object.keys(variables).length > 0) config.variables = variables;
  if (stack.length > 0) config.stack = stack;
  if (step.output) config.output = step.output;
  if (step.note.trim()) config.note = step.note.trim();
  return config;
}

/** The draft as a code configuration, with the keys a `.json` file of a code route takes. */
export function draftToConfig(draft: CodeDraft): Record<string, unknown> {
  const config: Record<string, unknown> = { language: draft.language, source: draft.source };
  if (draft.title.trim()) config.title = draft.title.trim();
  if (draft.input) config.input = draft.input;
  if (draft.output) config.output = draft.output;
  if (draft.steps.length > 0) config.debug = { steps: draft.steps.map(stepConfig) };
  return config;
}

export function sourceFileName(language: CodeLanguage): string {
  return language === "java" ? JAVA_FILE_NAME : `main.${CODE_EXTENSIONS[language][0]}`;
}

/**
 * The program the container shows. It is read from the very configuration that
 * is downloaded, so the preview is what a site will show, problems included.
 */
export function draftToDocument(draft: CodeDraft): CodeDocument {
  const parsed = parseCodeConfig(draftToConfig(draft));
  return {
    language: draft.language,
    source: draft.source,
    fileName: sourceFileName(draft.language),
    title: parsed.title,
    input: parsed.input,
    output: parsed.output,
    steps: parsed.steps,
    breakpoints: parsed.breakpoints,
    playback: parsed.playback,
    issues: parsed.issues,
  };
}

export interface DraftFile {
  name: string;
  text: string;
  mimeType: string;
}

/** The configuration file of the draft, ready to be saved beside the documentation. */
export function configFile(draft: CodeDraft): DraftFile {
  return { name: `code-${draft.language}.json`, text: `${JSON.stringify(draftToConfig(draft), null, 2)}\n`, mimeType: CONFIG_MIME_TYPE };
}

/** The program alone, as a source file of its language. */
export function sourceFile(draft: CodeDraft): DraftFile {
  return { name: sourceFileName(draft.language), text: draft.source, mimeType: SOURCE_MIME_TYPE };
}

/** What to add to the configuration of a version so the downloaded file becomes a page. */
export function routeSnippet(draft: CodeDraft, folder: string): string {
  const title = draft.title.trim() || sourceFileName(draft.language);
  const route = { id: 90, path: { en: `${folder}/${configFile(draft).name}` }, title: { en: title }, editable: true };
  const menu = { id: 90, en: { title, pathClick: "page:90" } };
  return JSON.stringify({ routesCode: [route], menusHeaderCode: [menu] }, null, 2);
}
