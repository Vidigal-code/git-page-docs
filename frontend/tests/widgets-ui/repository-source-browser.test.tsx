// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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

it("reports loading outside the collapsible file tree on small screens", async () => {
  const tree = Promise.withResolvers<Response>();
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockReturnValueOnce(tree.promise));
  render(<RepositorySourceBrowser initialRoute={INITIAL_ROUTE} labels={buildSourceViewerLabels({}, "en")} />);

  const files = screen.getByRole("complementary", { name: "Files" });
  const status = screen.getByRole("status", { name: "Loading source tree..." });
  expect(files.contains(status)).toBe(false);
  // Rows that pulse, with no text: only a screen reader is told what is loading.
  expect(status.textContent).toBe("");
  tree.resolve(Response.json({ tree: TREE }));
  await screen.findByRole("table", { name: "Files" });
  expect(screen.queryByRole("status")).toBeNull();
});

it("shows that a file is loading with no text either", async () => {
  const file = Promise.withResolvers<Response>();
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ tree: TREE })).mockReturnValueOnce(file.promise));
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "docs/guide.txt" }} labels={buildSourceViewerLabels({}, "en")} />);

  const status = await screen.findByRole("status", { name: "Loading file..." });
  expect(status.textContent).toBe("");
  expect(screen.queryByText("Loading file...")).toBeNull();
  file.resolve(new Response("Written by hand"));
  await screen.findByText("Written by hand");
  expect(screen.queryByRole("status")).toBeNull();
});

it("retries a failed preview without downloading the repository again", async () => {
  const requests = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ tree: TREE }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response("Recovered"));
  vi.stubGlobal("fetch", requests);
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "docs/guide.txt" }} labels={buildSourceViewerLabels({}, "en")} />);

  const alert = await screen.findByRole("alert");
  fireEvent.click(within(alert).getByRole("button", { name: "Try again" }));
  await screen.findByText("Recovered");
  expect(requests.mock.calls.map(([url]) => String(url))).toEqual([TREE_URL, FILE_URL, FILE_URL]);
});

it("uses the resolved branch once and keeps its file open when labels change", async () => {
  const requests = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ tree: TREE }))
    .mockResolvedValueOnce(new Response("Release notes"));
  vi.stubGlobal("fetch", requests);
  const initialRoute = { ...INITIAL_ROUTE, branch: "release", path: "v2/docs/guide.txt" };
  const onRouteChange = vi.fn();
  const props = { initialRoute, onRouteChange };
  const labels = buildSourceViewerLabels({}, "en");
  const { rerender } = render(<RepositorySourceBrowser {...props} labels={labels} />);

  await screen.findByText("Release notes");
  expect(onRouteChange).toHaveBeenCalledWith({ ...INITIAL_ROUTE, branch: "release/v2", path: "docs/guide.txt" }, { replace: true });
  rerender(<RepositorySourceBrowser {...props} labels={{ ...labels, notFound: "Não encontrado", files: "Arquivos" }} />);
  expect(screen.getByRole("complementary", { name: "Arquivos" })).toBeTruthy();
  expect(screen.getByText("Release notes")).toBeTruthy();
  expect(requests.mock.calls.map(([url]) => String(url))).toEqual([
    TREE_URL.replace("main", "release"),
    TREE_URL.replace("main", "release%2Fv2"),
    FILE_URL.replace("main", "release%2Fv2"),
  ]);
});

it("uses an icon-only GitHub link with an accessible name for the current path", async () => {
  vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ tree: TREE })));
  render(<RepositorySourceBrowser initialRoute={INITIAL_ROUTE} labels={buildSourceViewerLabels({}, "en")} showSearchForm={false} />);

  await screen.findByRole("table", { name: "Files" });
  const link = screen.getByRole("link", { name: "GitHub" });
  expect(link.getAttribute("href")).toBe("https://github.com/reader/handbook/tree/main/docs");
  expect(link.textContent).toBe("");
  expect(link.querySelector("svg")).toBeTruthy();
});

it("reopens files without downloading their contents again in the current repository", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json({ tree: TREE }))
    .mockResolvedValueOnce(new Response("Already downloaded"));
  vi.stubGlobal("fetch", fetch);
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "docs/guide.txt" }} labels={buildSourceViewerLabels({}, "en")} />);

  expect(await screen.findByText("Already downloaded")).toBeTruthy();
  const breadcrumb = screen.getByRole("navigation", { name: "Repository path" });
  fireEvent.click(within(breadcrumb).getByRole("button", { name: "docs" }));
  const files = screen.getByRole("table", { name: "Files" });
  fireEvent.click(within(files).getByRole("button", { name: "guide.txt" }));
  await screen.findByText("Already downloaded");
  expect(fetch.mock.calls.map(([url]) => String(url))).toEqual([TREE_URL, FILE_URL]);
});

it("keeps the latest selection when the initial preview finishes late", async () => {
  const readme = Promise.withResolvers<Response>();
  vi.stubGlobal("fetch", vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ tree: TREE }))
    .mockReturnValueOnce(readme.promise)
    .mockResolvedValueOnce(new Response("Hello reader")));
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "" }} labels={buildSourceViewerLabels({}, "en")} />);

  const root = await screen.findByRole("table", { name: "Files" });
  fireEvent.click(within(root).getByRole("button", { name: "docs" }));
  fireEvent.click(within(root).getByRole("button", { name: "guide.txt" }));
  await screen.findByText("Hello reader");
  await act(async () => readme.resolve(new Response("# Late preview")));
  expect(screen.queryByText("Late preview")).toBeNull();
  expect(screen.getByText("Hello reader")).toBeTruthy();
});

it("shows the file list while the automatic README preview is still loading", async () => {
  const readme = Promise.withResolvers<Response>();
  vi.stubGlobal("fetch", vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ tree: TREE }))
    .mockReturnValueOnce(readme.promise));
  render(<RepositorySourceBrowser initialRoute={{ ...INITIAL_ROUTE, path: "" }} labels={buildSourceViewerLabels({}, "en")} />);

  const files = await screen.findByRole("table", { name: "Files" });
  expect(within(files).getByRole("button", { name: "docs" })).toBeTruthy();
  readme.resolve(new Response("# Repository readme"));
  await screen.findByRole("heading", { name: "Repository readme" });
});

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
  await screen.findByRole("heading", { name: "Repository readme" });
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
