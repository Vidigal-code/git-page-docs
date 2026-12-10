// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CodeDocument, ContentTypeRouteConfig } from "@/entities/docs";
import { CodeRunError, type CodeRunRequest, type CodeRunResult, type RunnerPlan } from "@/widgets/docs-shell/model/code-runner";
import { CodeContainer } from "@/widgets/docs-shell/ui/content-type-containers/code-container";

const SOURCE = ["a = 2", "b = 3", "total = a + b", "print(total)"].join("\n");

const DOCUMENT: CodeDocument = {
  language: "python",
  source: SOURCE,
  fileName: "sum.py",
  title: "Sum",
  description: "Adds two numbers",
  input: "2 3",
  output: "5\n",
  breakpoints: [3],
  playback: { stepDurationMs: 1000, speeds: [1, 2], defaultSpeed: 1 },
  steps: [
    { line: 1, variables: [], stack: ["main"], output: "", note: "Start" },
    { line: 2, variables: [{ name: "a", value: "2" }], stack: ["main"], output: "" },
    { line: 3, variables: [{ name: "a", value: "2" }, { name: "b", value: "3" }], stack: ["main", "add"], output: "" },
    { line: 4, variables: [{ name: "a", value: "2" }, { name: "b", value: "3" }, { name: "total", value: "5" }], stack: ["main"], output: "5\n", note: "Print the total" },
  ],
  issues: [],
};

const ROUTE: ContentTypeRouteConfig = { id: 80, titleIsVisible: true, descriptionIsVisible: true, editable: true, runner: { url: "https://run.example.com/execute" } };

const FRAME = { language: "en", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;

interface RunCall { request: CodeRunRequest; signal: AbortSignal; resolve: (result: CodeRunResult) => void; reject: (error: unknown) => void }
let runs: RunCall[];
let plans: RunnerPlan[];

function runnerFactory(plan: RunnerPlan) {
  plans.push(plan);
  if (plan.kind !== "remote" && plan.kind !== "browser") return undefined;
  return (request: CodeRunRequest, signal: AbortSignal) => new Promise<CodeRunResult>((resolve, reject) => { runs.push({ request, signal, resolve, reject }); });
}

function show(document: CodeDocument = DOCUMENT, config: ContentTypeRouteConfig = ROUTE) {
  return render(<CodeContainer {...FRAME} document={document} config={config} runnerFactory={runnerFactory} />);
}

const click = (testId: string) => fireEvent.click(screen.getByTestId(testId));
const currentLine = () => screen.getByTestId("code-listing").querySelector("[aria-current]")?.textContent;
const stepText = () => screen.getByTestId("code-debug-step").textContent;
const finish = async (result: Partial<CodeRunResult>) => act(async () => { runs.at(-1)?.resolve({ stdout: "", stderr: "", exitCode: 0, timedOut: false, ...result }); });

beforeEach(() => {
  runs = [];
  plans = [];
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("shows the program with its file, language, input and expected output", () => {
  show();
  expect(screen.getByText("Sum")).toBeTruthy();
  expect(screen.getByText("sum.py")).toBeTruthy();
  expect(screen.getByText("Python")).toBeTruthy();
  expect(screen.getByTestId("code-listing").querySelectorAll("li")).toHaveLength(4);
  expect(screen.getByTestId("code-listing").textContent).toContain("total = a + b");
  expect((screen.getByTestId("code-input") as HTMLTextAreaElement).value).toBe("2 3");
  expect(screen.getByTestId("code-expected").textContent).toBe("5\n");
  expect(plans[0]).toEqual({ kind: "remote", url: "https://run.example.com/execute", timeoutMs: 10_000 });
});

it("runs the program with the input of the reader and tells whether the output is the expected one", async () => {
  show();
  click("code-run");
  expect(runs[0].request).toEqual({ language: "python", source: SOURCE, input: "2 3", fileName: "sum.py" });
  expect(screen.getByText("Running...")).toBeTruthy();
  // An icon button: its name is read from the label, like the other actions.
  expect(screen.getByTestId("code-run").getAttribute("aria-label")).toBe("Stop");
  expect(screen.getByTestId("code-run").textContent).toBe("");

  await finish({ stdout: "5\n" });
  expect(screen.getByTestId("code-stdout").textContent).toBe("5\n");
  expect(screen.getByTestId("code-verdict").textContent).toBe("The output matches the expected one.");
  expect(screen.getByText("Exit code: 0")).toBeTruthy();

  click("code-run");
  await finish({ stdout: "6\n" });
  expect(screen.getByTestId("code-verdict").getAttribute("data-matches")).toBe("false");

  // Another input is another question: the expected output of the author no longer applies.
  fireEvent.change(screen.getByTestId("code-input"), { target: { value: "4 4" } });
  click("code-run");
  expect(runs.at(-1)?.request.input).toBe("4 4");
  await finish({ stdout: "8\n" });
  expect(screen.queryByTestId("code-verdict")).toBeNull();
  expect(screen.queryByTestId("code-expected")).toBeNull();
});

it("shows errors, a run that took too long and a run that failed", async () => {
  show();
  click("code-run");
  await finish({ stderr: "NameError: x", exitCode: 1 });
  expect(screen.getByTestId("code-stderr").textContent).toBe("NameError: x");
  expect(screen.getByText("Exit code: 1")).toBeTruthy();
  expect(screen.queryByTestId("code-verdict")).toBeNull();

  click("code-run");
  await finish({ exitCode: null, timedOut: true });
  expect(screen.getByText("The program took too long and was stopped.")).toBeTruthy();

  click("code-run");
  await act(async () => { runs.at(-1)?.reject(new CodeRunError("network")); });
  expect(screen.getByRole("alert").textContent).toBe("The program could not be run. Try again in a moment.");
});

it("stops a run in course", async () => {
  show();
  click("code-run");
  click("code-run");
  expect(runs[0].signal.aborted).toBe(true);
  expect(screen.getByTestId("code-run").getAttribute("aria-label")).toBe("Run");
  await act(async () => { runs[0].reject(new CodeRunError("stopped")); });
  expect(screen.queryByRole("alert")).toBeNull();
});

it("follows the program step by step, with its variables, call stack, output and notes", () => {
  show();
  expect(stepText()).toBe("Step 0/4");
  expect(currentLine()).toBeUndefined();

  click("code-debug-next");
  expect(stepText()).toBe("Step 1/4");
  expect(currentLine()).toContain("a = 2");
  expect(screen.getByText("Start")).toBeTruthy();
  expect(screen.getByText("No variables yet.")).toBeTruthy();

  click("code-debug-next");
  click("code-debug-next");
  const rows = within(screen.getByTestId("code-variables")).getAllByRole("row").slice(1);
  expect(rows.map((row) => row.textContent)).toEqual(["a2", "b3"]);
  expect(rows.map((row) => row.hasAttribute("data-changed"))).toEqual([false, true]);
  expect(within(screen.getByTestId("code-stack")).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["add", "main"]);

  click("code-debug-next");
  expect(screen.getByTestId("code-stdout").textContent).toBe("5\n");
  expect(screen.getByText("Print the total")).toBeTruthy();
  expect((screen.getByTestId("code-debug-next") as HTMLButtonElement).disabled).toBe(true);

  click("code-debug-previous");
  expect(stepText()).toBe("Step 3/4");
  click("code-debug-stop");
  expect(currentLine()).toBeUndefined();
  expect(screen.getByTestId("code-expected")).toBeTruthy();
});

it("continues to a breakpoint, and breakpoints are set on the line numbers", () => {
  show();
  const breakpoint = (line: number) => screen.getByRole("button", { name: `Breakpoint on line ${line}` });
  expect(breakpoint(3).getAttribute("aria-pressed")).toBe("true");

  click("code-debug-continue");
  expect(stepText()).toBe("Step 3/4");

  click("code-debug-restart");
  fireEvent.click(breakpoint(3));
  fireEvent.click(breakpoint(2));
  expect(breakpoint(3).getAttribute("aria-pressed")).toBe("false");
  click("code-debug-continue");
  expect(stepText()).toBe("Step 2/4");
  click("code-debug-continue");
  expect(stepText()).toBe("Step 4/4");
});

it("plays the steps on its own and pauses on a breakpoint", () => {
  vi.useFakeTimers();
  show();
  click("code-debug-play");
  expect(stepText()).toBe("Step 1/4");
  act(() => { vi.advanceTimersByTime(1000); });
  expect(stepText()).toBe("Step 2/4");
  act(() => { vi.advanceTimersByTime(1000); });
  expect(stepText()).toBe("Step 3/4");
  act(() => { vi.advanceTimersByTime(5000); });
  expect(stepText()).toBe("Step 3/4");
  expect(screen.getByTestId("code-debug-play")).toBeTruthy();
});

it("lets the reader change the program, runs what was written and brings the original back", async () => {
  show();
  click("code-edit");
  fireEvent.change(screen.getByTestId("code-source"), { target: { value: "print(1)" } });
  expect(screen.getByText("The steps follow the original program. Restore it to debug.")).toBeTruthy();
  expect(screen.queryByTestId("code-debug-next")).toBeNull();

  click("code-run");
  expect(runs[0].request.source).toBe("print(1)");
  await finish({ stdout: "1\n" });
  expect(screen.queryByTestId("code-verdict")).toBeNull();

  click("code-edit");
  expect(screen.getByTestId("code-listing").textContent).toContain("print(1)");
  expect(screen.queryByRole("button", { name: /Breakpoint on line/ })).toBeNull();

  click("code-restore");
  expect(screen.getByTestId("code-listing").textContent).toContain("total = a + b");
  expect(screen.getByTestId("code-debug-next")).toBeTruthy();
  expect(screen.queryByTestId("code-restore")).toBeNull();
});

it("offers only what the route and the program allow", () => {
  show({ ...DOCUMENT, steps: [], breakpoints: [], output: undefined }, { id: 80 });
  expect(screen.queryByTestId("code-run")).toBeNull();
  expect(screen.queryByTestId("code-edit")).toBeNull();
  expect(screen.queryByTestId("code-debug-bar")).toBeNull();
  expect(screen.queryByRole("button", { name: /Breakpoint on line/ })).toBeNull();
  expect((screen.getByTestId("code-input") as HTMLTextAreaElement).readOnly).toBe(true);
  expect(screen.getByText("This page shows the program and its steps. Running it needs a run service.")).toBeTruthy();
});

it("runs JavaScript in the browser without a service, and tells when the address of the service cannot be used", () => {
  show({ ...DOCUMENT, language: "javascript", fileName: "sum.js" }, { id: 80 });
  expect(plans[0]).toEqual({ kind: "browser", timeoutMs: 10_000 });
  expect(screen.getByTestId("code-run")).toBeTruthy();
  cleanup();

  show({ ...DOCUMENT, output: undefined }, { id: 80, runner: { url: "http://run.example.com" } });
  expect(screen.queryByTestId("code-run")).toBeNull();
  expect(screen.getByText("The run service of this page has an address that cannot be used.")).toBeTruthy();
});

it("tells the problems of the files and when there is no program", () => {
  show({ ...DOCUMENT, source: "", issues: ['the file "docs/en/sum.py" could not be read'] });
  expect(screen.getByRole("alert").textContent).toContain('the file "docs/en/sum.py" could not be read');
  expect(screen.getByText("The program is unavailable.")).toBeTruthy();
  cleanup();
  render(<CodeContainer {...FRAME} document={undefined} config={ROUTE} runnerFactory={runnerFactory} />);
  expect(screen.getByText("The program is unavailable.")).toBeTruthy();
});
