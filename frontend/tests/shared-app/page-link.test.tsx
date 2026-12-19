// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PageLink } from "@/shared/ui/page-link";

const link = vi.hoisted(() => ({ props: undefined as Record<string, unknown> | undefined }));
vi.mock("next/link", () => ({
  default: ({ children, prefetch, ...anchor }: { children: React.ReactNode; prefetch?: boolean; href: string }) => {
    link.props = { ...anchor, prefetch };
    return <a {...anchor}>{children}</a>;
  },
}));

const SOURCE_ROOT = path.resolve(__dirname, "../../src");

function sourceFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) return sourceFiles(file);
    return /\.tsx?$/.test(entry.name) ? [file] : [];
  });
}

afterEach(cleanup);

it("leads to a page of the site without asking for it before the reader goes there", () => {
  render(<PageLink href="/source-viewer" className="action" title="Browse the code">Source viewer</PageLink>);

  const anchor = screen.getByRole("link", { name: "Source viewer" });
  expect(anchor.getAttribute("href")).toBe("/source-viewer");
  expect(anchor.getAttribute("title")).toBe("Browse the code");
  expect(anchor.className).toBe("action");
  expect(link.props?.prefetch).toBe(false);
});

it("is the only way a page of the site is linked to, so none is asked for ahead of time", () => {
  const direct = sourceFiles(SOURCE_ROOT)
    .filter((file) => /from "next\/link"/.test(readFileSync(file, "utf8")))
    .map((file) => path.relative(SOURCE_ROOT, file).replaceAll("\\", "/"));

  expect(direct).toEqual(["shared/ui/page-link/page-link.tsx"]);
});
