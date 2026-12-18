// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { HtmlContainer } from "@/widgets/docs-shell/ui/content-type-containers/html-container";

afterEach(cleanup);

function sandboxOf(props: { source: "local" | "remote"; html?: string; url?: string }): string[] {
  render(<HtmlContainer {...props} language="en" fullscreenCloseLabel="Close" fullscreenExpandLabel="Expand" />);
  return screen.getByTitle("HTML content").getAttribute("sandbox")?.split(" ") ?? [];
}

it("keeps the page of a visited repository away from the storage and the session of this site", () => {
  const sandbox = sandboxOf({ source: "remote", html: "<p>Visited</p>" });
  expect(sandbox).toContain("allow-scripts");
  expect(sandbox).not.toContain("allow-same-origin");
});

it("lets the pages of the site itself use their storage", () => {
  expect(sandboxOf({ source: "local", html: "<p>Own</p>" })).toContain("allow-same-origin");
});

it("lets an embedded address keep the origin it comes from", () => {
  expect(sandboxOf({ source: "remote", url: "https://example.com/page" })).toContain("allow-same-origin");
});

function renderPage(url: string, language: "en" | "pt" = "en"): void {
  render(<HtmlContainer source="local" url={url} language={language} fullscreenCloseLabel="Close" fullscreenExpandLabel="Expand" />);
}

it("frames a page of another address with what it needs to work, and always offers it on its own", () => {
  const sandbox = sandboxOf({ source: "remote", url: "https://api.example.com/swagger" });
  expect(sandbox).toEqual(expect.arrayContaining(["allow-forms", "allow-modals", "allow-downloads"]));
  expect(screen.getByTitle("HTML content").getAttribute("src")).toBe("https://api.example.com/swagger");
  const link = screen.getByTestId("html-open-page");
  expect(link.getAttribute("href")).toBe("https://api.example.com/swagger");
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  expect(link.textContent).toBe("Open in new tab");
});

it("gives no origin to a page of this site that a visited repository names", () => {
  expect(sandboxOf({ source: "remote", url: `${window.location.origin}/other/` })).not.toContain("allow-same-origin");
});

it("does not frame an address that would run as a script, and says the address is not valid", () => {
  renderPage("javascript:alert(1)", "pt");
  expect(screen.queryByTitle("HTML content")).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByText("O endereço desta página não é válido. Use um endereço http ou https.")).toBeTruthy();
});

it("shows a card that opens the page for a site known to refuse frames", () => {
  renderPage("https://github.com/owner/project");
  expect(screen.queryByTitle("HTML content")).toBeNull();
  expect(screen.getByRole("link", { name: "Open in new tab" }).getAttribute("href")).toBe("https://github.com/owner/project");
});

it("offers no link to a page of its own for an inline page", () => {
  sandboxOf({ source: "local", html: "<p>Own</p>" });
  expect(screen.queryByTestId("html-open-page")).toBeNull();
});
