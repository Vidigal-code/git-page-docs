// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DocsShell } from "@/widgets/docs-shell";
import { withConfigDefaults } from "@/entities/docs/lib/with-config-defaults";
import { makeConfig, makeDocsData, makePages, makeSite } from "../widgets-model/fixtures";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams(), router: { replace: vi.fn(), push: vi.fn() } }));
vi.mock("next/navigation", () => ({ useSearchParams: () => navigation.params, usePathname: () => "/", useRouter: () => navigation.router }));
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("IntersectionObserver", class { observe = vi.fn(); disconnect = vi.fn(); });
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

async function drawShell(site = {}): Promise<Set<string>> {
  const pages = makePages();
  const [first] = pages;
  if (!first.md) throw new Error("A Markdown fixture is required");
  first.md.markdownByLanguage.en = "<h1>First document</h1><h2>Steps</h2>";
  first.md.config = {
    ...first.md.config, title: { en: "A title" }, titleIsVisible: true, description: { en: "A description" }, descriptionIsVisible: true, routeGuide: true, routeGuideBrand: true,
  };
  const config = withConfigDefaults({ ...makeConfig(), site: { ...makeSite(), footerEnabled: true, footerLinkName: "Site", footerLinkUrl: "https://example.com", ...site } });
  render(<DocsShell data={makeDocsData({ pages, config })} />);
  await screen.findByRole("heading", { name: "First document" });
  return new Set([...document.querySelectorAll<HTMLElement>("[data-part]")].map(part => part.dataset.part ?? ""));
}

it("says what each thing it draws around a page is, for a page that hosts it to act on it", async () => {
  const parts = await drawShell();
  expect([...parts]).toEqual(expect.arrayContaining(["brand", "title", "description", "guide", "actions", "documentNavigation", "footer"]));
});

it("takes the way to the other documents away when the site has none of it", async () => {
  const parts = await drawShell({ documentNavigation: { enabled: false } });
  expect(parts.has("documentNavigation")).toBe(false);
  expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
});

it("writes the names of the two directions when the site asks for text", async () => {
  await drawShell({ documentNavigation: { display: "text", position: "left" } });
  expect(screen.getByRole("button", { name: "Next" }).textContent).toBe("Next");
  expect(screen.getByRole("button", { name: "Next" }).closest<HTMLElement>("[data-part]")?.dataset.position).toBe("left");
});
