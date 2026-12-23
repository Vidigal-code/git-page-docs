// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CodeDocument, ContentTypeRouteConfig } from "@/entities/docs";
import { CodeRunError, type CodeRunRequest, type CodeRunResult, type RunnerPlan } from "@/widgets/docs-shell/model/code-runner";
import { ShellHostProvider, type HostedSourceEdit } from "@/widgets/docs-shell";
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

  // Another input prints something else: the difference from the expected output is told as an error.
  fireEvent.change(screen.getByTestId("code-input"), { target: { value: "4 4" } });
  click("code-run");
  expect(runs.at(-1)?.request.input).toBe("4 4");
  await finish({ stdout: "8\n" });
  expect(screen.getByTestId("code-verdict").getAttribute("data-matches")).toBe("false");
  expect(screen.getByTestId("code-expected").textContent).toBe("5\n");
});

it("lets the reader write the input and the expected output, compares the run with them and restores the example", async () => {
  show();
  click("code-edit");
  fireEvent.change(screen.getByTestId("code-source"), { target: { value: "print(40 + 2)" } });
  fireEvent.change(screen.getByTestId("code-input"), { target: { value: "" } });
  fireEvent.change(screen.getByTestId("code-expected-field"), { target: { value: "42" } });

  click("code-run");
  expect(runs[0].request).toMatchObject({ source: "print(40 + 2)", input: "" });
  await finish({ stdout: "42\n" });
  expect(screen.getByTestId("code-verdict").textContent).toBe("The output matches the expected one.");

  // What the program prints is no longer what was written as expected: an error.
  fireEvent.change(screen.getByTestId("code-expected-field"), { target: { value: "41" } });
  expect(screen.getByTestId("code-verdict").textContent).toBe("The output differs from the expected one.");

  // Nothing expected, nothing compared.
  fireEvent.change(screen.getByTestId("code-expected-field"), { target: { value: "" } });
  expect(screen.queryByTestId("code-verdict")).toBeNull();

  click("code-restore");
  expect(screen.getByTestId("code-listing").textContent).toContain("total = a + b");
  expect((screen.getByTestId("code-input") as HTMLTextAreaElement).value).toBe("2 3");
  expect(screen.getByTestId("code-expected").textContent).toBe("5\n");
  expect(screen.queryByTestId("code-restore")).toBeNull();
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
  expect(screen.getByText("The steps follow the original program and input. Restore them to debug.")).toBeTruthy();
  expect(screen.queryByTestId("code-debug-next")).toBeNull();

  click("code-run");
  expect(runs[0].request.source).toBe("print(1)");
  await finish({ stdout: "1\n" });
  expect(screen.getByTestId("code-verdict").getAttribute("data-matches")).toBe("false");

  click("code-edit");
  expect(screen.getByTestId("code-listing").textContent).toContain("print(1)");
  expect(screen.queryByRole("button", { name: /Breakpoint on line/ })).toBeNull();

  click("code-restore");
  expect(screen.getByTestId("code-listing").textContent).toContain("total = a + b");
  expect(screen.getByTestId("code-debug-next")).toBeTruthy();
  expect(screen.queryByTestId("code-restore")).toBeNull();
});

it("takes a program that cannot be run here to the end of its steps with the play button", () => {
  show(DOCUMENT, { id: 80, editable: true });
  // No run service: the button beside Edit follows the steps to the last one instead of running.
  expect(screen.queryByTestId("code-run")).toBeNull();
  const play = screen.getByTestId("code-run-to-end");
  expect(play.getAttribute("aria-label")).toBe("Run to the end");
  expect(play.nextElementSibling).toBe(screen.getByTestId("code-edit"));

  fireEvent.click(play);
  expect(stepText()).toBe("Step 4/4");
  expect(currentLine()).toContain("print");
  expect(screen.getByTestId("code-stdout").textContent).toBe("5\n");
  expect(screen.getByTestId("code-variables").textContent).toContain("total");

  // At the end, what the steps printed is compared with the expected output.
  expect(screen.getByTestId("code-verdict").getAttribute("data-matches")).toBe("true");
  click("code-edit");
  fireEvent.change(screen.getByTestId("code-expected-field"), { target: { value: "7" } });
  expect(screen.getByTestId("code-verdict").textContent).toBe("The output differs from the expected one.");
  expect(stepText()).toBe("Step 4/4");
});

it("tells that a changed program cannot be run without a service and brings the example back", () => {
  show(DOCUMENT, { id: 80, editable: true });
  expect((screen.getByTestId("code-input") as HTMLTextAreaElement).readOnly).toBe(true);
  click("code-edit");
  // While the example is edited its input can be written too.
  expect((screen.getByTestId("code-input") as HTMLTextAreaElement).readOnly).toBe(false);
  expect(screen.queryByTestId("code-blocked")).toBeNull();

  fireEvent.change(screen.getByTestId("code-input"), { target: { value: "9 9" } });
  expect(screen.getByRole("alert").textContent).toBe("The changed program cannot be run in this page: that needs a run service. Restore the original to see its result.");
  expect((screen.getByTestId("code-run-to-end") as HTMLButtonElement).disabled).toBe(true);
  expect(screen.queryByTestId("code-debug-next")).toBeNull();

  click("code-restore");
  expect(screen.queryByTestId("code-blocked")).toBeNull();
  expect((screen.getByTestId("code-input") as HTMLTextAreaElement).value).toBe("2 3");
  expect((screen.getByTestId("code-run-to-end") as HTMLButtonElement).disabled).toBe(false);
  click("code-run-to-end");
  expect(stepText()).toBe("Step 4/4");
});

it("keeps one play button: the real run where the program can be run", () => {
  show();
  expect(screen.getByTestId("code-run")).toBeTruthy();
  expect(screen.queryByTestId("code-run-to-end")).toBeNull();
});

it("offers only what the route and the program allow", () => {
  show({ ...DOCUMENT, steps: [], breakpoints: [], output: undefined }, { id: 80 });
  expect(screen.queryByTestId("code-run")).toBeNull();
  // Nothing to run and no steps to follow: the play button is there, turned off.
  expect((screen.getByTestId("code-run-to-end") as HTMLButtonElement).disabled).toBe(true);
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

it("offers its editor whatever the route says where what hosts the documentation keeps the program, and hands the program over when the editor closes", () => {
  const onSourceEdit = vi.fn<(edit: HostedSourceEdit) => void>();
  const origin = { path: "docs/en/sum.py", kind: "file" } as const;
  render(
    <ShellHostProvider value={{ onSourceEdit }}>
      <CodeContainer {...FRAME} document={{ ...DOCUMENT, origin }} config={{ id: 80 }} runnerFactory={runnerFactory} />
    </ShellHostProvider>,
  );

  click("code-edit");
  fireEvent.change(screen.getByTestId("code-source"), { target: { value: "print(1)" } });
  expect(onSourceEdit).not.toHaveBeenCalled();
  click("code-edit");

  expect(onSourceEdit).toHaveBeenCalledTimes(1);
  expect(onSourceEdit).toHaveBeenLastCalledWith({ type: "code", routeId: 80, origin, source: "print(1)" });
});

it("hands over nothing that was put back as its author wrote it", () => {
  const onSourceEdit = vi.fn<(edit: HostedSourceEdit) => void>();
  render(
    <ShellHostProvider value={{ onSourceEdit }}>
      <CodeContainer {...FRAME} document={{ ...DOCUMENT, origin: { path: "docs/en/sum.py", kind: "file" } }} config={{ id: 80 }} runnerFactory={runnerFactory} />
    </ShellHostProvider>,
  );

  click("code-edit");
  fireEvent.change(screen.getByTestId("code-source"), { target: { value: "print(1)" } });
  click("code-restore");

  expect(screen.queryByTestId("code-source")).toBeNull();
  expect(onSourceEdit).not.toHaveBeenCalled();
});

it("keeps to what its route says where the program has nowhere to be written back to", () => {
  render(
    <ShellHostProvider value={{ onSourceEdit: vi.fn() }}>
      <CodeContainer {...FRAME} document={DOCUMENT} config={{ id: 80 }} runnerFactory={runnerFactory} />
    </ShellHostProvider>,
  );

  expect(screen.queryByTestId("code-edit")).toBeNull();
});
