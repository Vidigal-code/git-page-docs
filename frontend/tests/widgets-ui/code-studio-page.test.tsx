// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SHELL_THEME_CACHE_KEY } from "@/entities/docs";
import { CodeStudioPage } from "@/page-slices/code-studio";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams("theme=studio-dark"), router: { replace: vi.fn() } }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/code-studio",
  useRouter: () => navigation.router,
}));

const THEME = {
  id: "studio-dark", name: "studio-dark", author: "Tests", version: "1", mode: "dark",
  supportsLightAndDarkModes: false, colors: {}, typography: {}, components: {}, animations: {},
};
const LAYOUT = { id: THEME.id, name: THEME.name, author: THEME.author, mode: THEME.mode, file: `templates/${THEME.id}.json`, preview: "", supportsLightAndDarkModes: false };

interface Download { name: string; text: string }
let downloads: Download[];
let blobs: Map<string, Blob>;

beforeEach(() => {
  downloads = [];
  blobs = new Map();
  localStorage.setItem(SHELL_THEME_CACHE_KEY, JSON.stringify({ layoutsConfig: { layouts: [LAYOUT] }, themes: { [THEME.id]: THEME } }));
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(),
  }));
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 404 })));
  URL.createObjectURL = vi.fn((blob: Blob) => {
    const url = `blob:studio-${blobs.size}`;
    blobs.set(url, blob);
    return url;
  });
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function click(this: HTMLAnchorElement) {
    const blob = blobs.get(this.href);
    if (blob) void blob.text().then((text) => downloads.push({ name: this.download, text }));
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

const field = (testId: string) => screen.getByTestId<HTMLInputElement | HTMLTextAreaElement>(testId);
const write = (testId: string, value: string) => fireEvent.change(field(testId), { target: { value } });
const preview = () => within(screen.getByTestId("code-workbench"));

it("starts with a JavaScript program, its steps and the container that shows them", () => {
  render(<CodeStudioPage />);

  expect(screen.getByRole("heading", { level: 1, name: "Code studio" })).toBeTruthy();
  expect(field("studio-source").value).toContain("console.log(a + b);");
  expect(screen.getAllByTestId(/^studio-step-\d+$/)).toHaveLength(3);
  expect(screen.getByTestId("code-workbench").dataset.language).toBe("javascript");
  expect(preview().getByTestId("code-debug-bar")).toBeTruthy();
});

it("shows in the container the program, the title and the expected output as they are written", () => {
  render(<CodeStudioPage />);

  write("studio-title", "My sum");
  write("studio-source", "console.log(40 + 2);\n");
  write("studio-output", "42\n");

  expect(screen.getByRole("heading", { name: "My sum" })).toBeTruthy();
  expect(screen.getByTestId("code-workbench").textContent).toContain("console.log(40 + 2);");
  expect(preview().getByTestId("code-expected").textContent).toBe("42\n");
});

it("adds, fills in and removes steps of the debugger", () => {
  render(<CodeStudioPage />);

  fireEvent.click(screen.getByTestId("studio-add-step"));
  expect(screen.getAllByTestId(/^studio-step-\d+$/)).toHaveLength(4);
  write("studio-step-4-line", "3");
  write("studio-step-4-note", "The end");
  fireEvent.click(preview().getByTestId("code-debug-continue"));
  expect(screen.getByTestId("code-workbench").textContent).toContain("The end");

  fireEvent.click(screen.getByTestId("studio-step-4-remove"));
  expect(screen.getAllByTestId(/^studio-step-\d+$/)).toHaveLength(3);
});

it("tells the problem of a step whose line is not a number", () => {
  render(<CodeStudioPage />);
  write("studio-step-1-line", "first");
  expect(screen.getByTestId("code-studio").textContent).toContain('"debug.steps[0].line" must be a line number, counted from 1');
});

it("clears everything to write a program from nothing, and brings the example back", () => {
  render(<CodeStudioPage />);

  fireEvent.click(screen.getByTestId("studio-clear"));
  expect(field("studio-source").value).toBe("");
  expect(screen.getByTestId("studio-no-steps")).toBeTruthy();
  expect(screen.queryByTestId("code-debug-bar")).toBeNull();

  fireEvent.click(screen.getByTestId("studio-start-over"));
  expect(field("studio-source").value).toContain("console.log(a + b);");
  expect(screen.getAllByTestId(/^studio-step-\d+$/)).toHaveLength(3);
});

it("downloads the configuration and the program that were written", async () => {
  render(<CodeStudioPage />);
  write("studio-source", "console.log(1);\n");

  fireEvent.click(screen.getByTestId("studio-download-config"));
  fireEvent.click(screen.getByTestId("studio-download-source"));

  await vi.waitFor(() => expect(downloads).toHaveLength(2));
  const [config, source] = downloads;
  expect(config.name).toBe("code-javascript.json");
  expect(JSON.parse(config.text)).toMatchObject({ language: "javascript", source: "console.log(1);\n", output: "5\n" });
  expect(source).toEqual({ name: "main.js", text: "console.log(1);\n" });
});

it("shows what to add to a site, named after the file that is downloaded", () => {
  render(<CodeStudioPage />);
  write("studio-title", "My sum");

  const snippet = JSON.parse(screen.getByTestId("studio-snippet").textContent ?? "");
  expect(snippet.routesCode[0].path.en).toMatch(/\/code-javascript\.json$/);
  expect(snippet.menusHeaderCode[0].en.title).toBe("My sum");
});

it("writes the page in the language of the reader", () => {
  navigation.params = new URLSearchParams("theme=studio-dark&lang=pt");
  render(<CodeStudioPage />);
  expect(screen.getByRole("heading", { level: 1, name: "Estúdio de código" })).toBeTruthy();
  navigation.params = new URLSearchParams("theme=studio-dark");
});

it("goes back to the search screen from the top of the page", () => {
  render(<CodeStudioPage />);

  const back = screen.getByTestId("studio-back");
  expect(back.getAttribute("href")).toBe("/");
  expect(back.textContent).toBe("Back to the search");
});
