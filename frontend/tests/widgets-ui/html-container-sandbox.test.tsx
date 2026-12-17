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
