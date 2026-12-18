// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { RepositorySourceBrowser, buildSourceViewerLabels } from "@/widgets/repository-source-browser";

const INITIAL_ROUTE = { owner: "reader", repo: "handbook", branch: "main", path: "docs" };
const TREE_URL = "https://api.github.com/repos/reader/handbook/git/trees/main?recursive=1";
const FILE_URL = "https://raw.githubusercontent.com/reader/handbook/main/docs/guide.txt";
const TREE = [
  { path: "docs", type: "tree" },
  { path: "docs/examples", type: "tree" },
  { path: "docs/examples/hidden.txt", type: "blob", size: 30 },
  { path: "docs/guide.txt", type: "blob", size: 12 },
  { path: "README.md", type: "blob", size: 20 },
];

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("navigates a directory table and full file breadcrumb without refetching the tree", async () => {
  const fetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url === TREE_URL) return Response.json({ tree: TREE });
    if (url === FILE_URL) return new Response("Hello reader");
    throw new Error(`Unexpected request: ${url}`);
  });
  vi.stubGlobal("fetch", fetch);
  const onRouteChange = vi.fn();
  render(<RepositorySourceBrowser initialRoute={INITIAL_ROUTE} labels={buildSourceViewerLabels({}, "en")} onRouteChange={onRouteChange} />);

  const files = await screen.findByRole("table", { name: "Files" });
  const rows = within(files).getAllByRole("row");
  expect(rows.map(row => row.textContent)).toEqual(["NameSize", "..", "examples", "guide.txt12 B"]);
  const breadcrumb = screen.getByRole("navigation", { name: "Repository path" });
  expect(within(breadcrumb).getByRole("button", { name: "handbook" })).toBeTruthy();
  fireEvent.click(within(files).getByRole("button", { name: "guide.txt" }));

  await screen.findByText("Hello reader");
  expect(screen.queryByRole("table", { name: "Files" })).toBeNull();
  expect(within(breadcrumb).getByText("guide.txt").getAttribute("aria-current")).toBe("page");
  expect(onRouteChange).toHaveBeenLastCalledWith({ ...INITIAL_ROUTE, path: "docs/guide.txt" });
  fireEvent.click(within(breadcrumb).getByRole("button", { name: "docs" }));

  expect(screen.getByRole("table", { name: "Files" })).toBeTruthy();
  expect(fetch.mock.calls.map(([url]) => String(url))).toEqual([TREE_URL, FILE_URL]);
});
it("keeps unrelated folders collapsed and displays and opens an empty file", async () => {
  const fetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url === TREE_URL) return Response.json({ tree: [...TREE, { path: "empty.txt", type: "blob", size: 0 }] });
    if (url.endsWith("/README.md")) return new Response("# Repository readme");
    if (url.endsWith("/empty.txt")) return new Response("");
    throw new Error(`Unexpected request: ${url}`);
  });
  vi.stubGlobal("fetch", fetch);
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "" }} labels={buildSourceViewerLabels({}, "en")} />);

  const files = await screen.findByRole("table", { name: "Files" });
  expect(screen.getByRole("heading", { name: "Repository readme" })).toBeTruthy();
  const tree = screen.getByRole("complementary", { name: "Files" });
  expect(within(tree).getByRole("button", { name: "docs" }).getAttribute("aria-expanded")).toBe("false");
  expect(within(tree).queryByText("hidden.txt")).toBeNull();
  expect(within(files).getByRole("row", { name: "empty.txt 0 B" })).toBeTruthy();
  fireEvent.click(within(files).getByRole("button", { name: "empty.txt" }));
  await screen.findByText("empty.txt", { selector: "[aria-current=page]" });
  expect(screen.queryByRole("table", { name: "Files" })).toBeNull();
  expect(screen.queryByText("File could not be loaded.")).toBeNull();
});

it("expands and collapses sidebar folders without replacing the open file", async () => {
  vi.stubGlobal("fetch", vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ tree: TREE }))
    .mockResolvedValueOnce(new Response("Hello reader")));
  const onRouteChange = vi.fn();
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "docs/guide.txt" }} labels={buildSourceViewerLabels({}, "en")} onRouteChange={onRouteChange} />);

  await screen.findByText("Hello reader");
  const tree = screen.getByRole("complementary", { name: "Files" });
  const folder = within(tree).getByRole("button", { name: "docs" });
  expect(folder.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(folder);

  expect(folder.getAttribute("aria-expanded")).toBe("false");
  expect(within(tree).queryByRole("button", { name: "guide.txt" })).toBeNull();
  expect(screen.getByText("Hello reader")).toBeTruthy();
  expect(onRouteChange).not.toHaveBeenCalled();
  fireEvent.click(folder);

  expect(folder.getAttribute("aria-expanded")).toBe("true");
  expect(within(tree).getByRole("button", { name: "guide.txt" }).getAttribute("aria-current")).toBe("page");
  const nestedFolder = within(tree).getByRole("button", { name: "examples" });
  fireEvent.click(nestedFolder);
  expect(nestedFolder.getAttribute("aria-expanded")).toBe("true");
  expect(within(tree).getByRole("button", { name: "hidden.txt" })).toBeTruthy();
  fireEvent.click(nestedFolder);
  expect(nestedFolder.getAttribute("aria-expanded")).toBe("false");
  expect(within(tree).queryByRole("button", { name: "hidden.txt" })).toBeNull();
  expect(screen.getByText("Hello reader")).toBeTruthy();
  expect(onRouteChange).not.toHaveBeenCalled();
});

it("keeps directory navigation available through filtered sidebar results", async () => {
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ tree: TREE })));
  const onRouteChange = vi.fn();
  render(<RepositorySourceBrowser initialRoute={INITIAL_ROUTE} labels={buildSourceViewerLabels({}, "en")} onRouteChange={onRouteChange} />);

  await screen.findByRole("table", { name: "Files" });
  const tree = screen.getByRole("complementary", { name: "Files" });
  fireEvent.change(within(tree).getByRole("textbox", { name: "Filter files" }), { target: { value: "examples" } });
  fireEvent.click(within(tree).getByRole("button", { name: "docs/examples" }));

  expect(onRouteChange).toHaveBeenLastCalledWith({ ...INITIAL_ROUTE, path: "docs/examples" });
  const files = screen.getByRole("table", { name: "Files" });
  expect(within(files).getByRole("button", { name: "hidden.txt" })).toBeTruthy();
  expect(within(files).queryByRole("button", { name: "guide.txt" })).toBeNull();
});

it("draws the first results of a search over thousands of files, and more when the reader asks", async () => {
  const many = Array.from({ length: 1000 }, (_, index) => ({ path: `pkg/module-${String(index).padStart(4, "0")}.ts`, type: "blob", size: 1 }));
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ tree: [{ path: "pkg", type: "tree" }, ...many] })));
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "" }} labels={buildSourceViewerLabels({}, "en")} />);

  await screen.findByRole("table", { name: "Files" });
  const tree = screen.getByRole("complementary", { name: "Files" });
  fireEvent.change(within(tree).getByRole("textbox", { name: "Filter files" }), { target: { value: "MODULE" } });

  const results = () => within(tree).getAllByRole("button").filter((button) => button.textContent?.startsWith("pkg/module-"));
  expect(results()).toHaveLength(200);
  expect(results()[0].textContent).toBe("pkg/module-0000.ts");
  expect(within(tree).getByText("200 / 1000")).toBeTruthy();

  fireEvent.click(within(tree).getByRole("button", { name: "Show more results" }));
  expect(results()).toHaveLength(400);
  expect(within(tree).getByText("400 / 1000")).toBeTruthy();

  fireEvent.change(within(tree).getByRole("textbox", { name: "Filter files" }), { target: { value: "module-099" } });
  expect(results()).toHaveLength(10);
  expect(within(tree).queryByRole("button", { name: "Show more results" })).toBeNull();
});
