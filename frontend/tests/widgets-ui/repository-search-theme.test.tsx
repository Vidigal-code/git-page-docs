// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RepositorySearchScreen } from "@/page-slices/docs-route/ui/repository-search-screen";
import { makeDocsData, setWindowUrl } from "../widgets-model/fixtures";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams(), router: { replace: vi.fn(), push: vi.fn() } }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/",
  useRouter: () => navigation.router,
}));

beforeEach(() => {
  localStorage.clear();
  navigation.router.push.mockClear();
  navigation.params = new URLSearchParams("theme=mono-dark&modetheme=dark&id=old-page");
  setWindowUrl(`/?${navigation.params}`);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("carries the selected theme when searching for another repository", () => {
  render(<RepositorySearchScreen data={makeDocsData()} repositoryNotUsingGitPageDocs={false} />);
  expect(screen.getByRole("button", { name: "Theme selector" }).textContent).toBe("mono-dark");
  fireEvent.change(screen.getByRole("textbox", { name: "Owner" }), { target: { value: "Vidigal-code" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Repository" }), { target: { value: "git-page-docs" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(navigation.router.push).toHaveBeenCalledWith("/Vidigal-code/git-page-docs/?theme=mono-dark&modetheme=dark");
});

it("carries the theme selected after the search screen opened", () => {
  const data = makeDocsData({ activeRepository: { source: "remote", owner: "owner", repo: "docs" } });
  render(<RepositorySearchScreen data={data} repositoryNotUsingGitPageDocs={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Theme selector" }));
  fireEvent.click(screen.getByRole("button", { name: "aurora-light" }));
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(navigation.router.push).toHaveBeenCalledWith("/owner/docs/?theme=aurora-light&modetheme=light");
});

it("keeps the configured family for repository navigation while allowing a mode choice", () => {
  const data = makeDocsData({ activeRepository: { source: "remote", owner: "owner", repo: "docs" } });
  data.config.site.hideThemeSelector = true;
  data.config.site.defaultTheme = "aurora-dark";
  data.config.site.defaultThemeMode = "light";
  render(<RepositorySearchScreen data={data} repositoryNotUsingGitPageDocs={false} />);

  expect(screen.queryByRole("button", { name: "Theme selector" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Light mode" }));
  fireEvent.click(screen.getByRole("button", { name: "Search" }));

  expect(navigation.router.push).toHaveBeenCalledWith("/owner/docs/?theme=aurora-light&modetheme=light");
  expect(screen.queryByRole("button", { name: "Theme selector" })).toBeNull();
  expect(screen.getByRole("button", { name: "Dark mode" })).toBeTruthy();
});

it("opens the repository without theme parameters when the catalogue is empty", () => {
  const data = makeDocsData({
    activeRepository: { source: "remote", owner: "owner", repo: "docs" },
    layoutsConfig: { layouts: [] },
  });
  render(<RepositorySearchScreen data={data} repositoryNotUsingGitPageDocs={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(navigation.router.push).toHaveBeenCalledWith("/owner/docs/");
});

it("offers the introduction, the source viewer and the code studio as entries of the search screen", () => {
  render(<RepositorySearchScreen data={makeDocsData()} repositoryNotUsingGitPageDocs={false} />);

  const introduction = screen.getByTestId("open-introduction-guide");
  expect(introduction.getAttribute("href")).toBe("/introduction-guide");
  expect(introduction.textContent).toBe("Introduction");

  const studio = screen.getByTestId("open-code-studio");
  expect(studio.getAttribute("href")).toBe("/code-studio");
  expect(studio.textContent).toBe("Open the code studio");
  expect(screen.getByRole("link", { name: "Open the source viewer" })).toBeTruthy();
});

it("keeps the entries in one group, with what each one offers as a tooltip instead of a line of text", () => {
  render(<RepositorySearchScreen data={makeDocsData()} repositoryNotUsingGitPageDocs={false} />);

  const group = screen.getByTestId("search-entries");
  const links = Array.from(group.querySelectorAll("a"));
  expect(links.map((link) => link.textContent)).toEqual(["Introduction", "Open the source viewer", "Open the code studio", "Open the documentation studio"]);
  expect(links.map((link) => link.getAttribute("title"))).toEqual([
    "See what GitPageDocs does, step by step.",
    "Browse a repository's files without opening its documentation.",
    "Write a code example from nothing and see it run.",
    "Edit the official documentation or write yours from nothing, and export it.",
  ]);
  expect(screen.queryByText("Write a code example from nothing and see it run.")).toBeNull();
  expect(screen.queryByText("Browse a repository's files without opening its documentation.")).toBeNull();
});
