// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { DocsShell } from "@/widgets/docs-shell";
import type { ContainerMode, SiteConfig } from "@/entities/docs";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

function open(query: string): void {
  navigation.params = new URLSearchParams(query);
  window.history.replaceState({}, "", `/?${query}`);
}

function renderSite(containerMode: SiteConfig["containerMode"]): void {
  render(<DocsShell data={makeDocsData({ config: makeConfig({ site: makeSite({ aiChatEnabled: false, containerMode }) }) })} />);
}

/** How much of the page is drawn in a style. */
const drawnIn = (mode: ContainerMode): number => document.querySelectorAll(`[data-container-mode="${mode}"]`).length;
/** The control a reader chooses the style with. */
const picker = (): HTMLElement | null => screen.queryByRole("button", { name: "Container style" });

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn<typeof fetch>(async () => new Response("", { status: 404 })));
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() }));
});

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("the container style of a site, in its page", () => {
  it("is chosen by the readers of a site that allows every style", () => {
    open("id=1&containerMode=modern");
    renderSite({ enabled: true, defaultMode: "classic", allowedModes: ["classic", "modern"] });

    expect(picker()).not.toBeNull();
    expect(drawnIn("modern")).toBeGreaterThan(0);
    expect(drawnIn("classic")).toBe(0);
  });

  it.each([
    { allowed: "modern", other: "classic" },
    { allowed: "classic", other: "modern" },
  ] as const)("is the $allowed one alone in a site that allows no other: nothing chooses the $other one", ({ allowed, other }) => {
    open(`id=1&containerMode=${other}`);
    renderSite({ enabled: true, defaultMode: other, allowedModes: [allowed] });

    expect(picker()).toBeNull();
    expect(drawnIn(allowed)).toBeGreaterThan(0);
    expect(drawnIn(other)).toBe(0);
  });
});
