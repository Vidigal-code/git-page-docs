// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { IntroductionGuidePage } from "@/page-slices/introduction-guide/ui/introduction-guide-page";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams(), router: { replace: vi.fn() } }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/introduction-guide",
  useRouter: () => navigation.router,
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  history.replaceState(null, "", "/");
});

it("jumps directly to Quickstart when Get started is clicked", async () => {
  const theme = {
    id: "motion-test", name: "Test theme", author: "Project", version: "1", mode: "dark",
    supportsLightAndDarkModes: false, colors: {}, typography: {}, components: {}, animations: {},
  };
  const layout = { id: theme.id, name: theme.name, author: theme.author, mode: theme.mode, file: "templates/test.json", preview: "", supportsLightAndDarkModes: false };
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("gitpagelayouts/config.json")) return Response.json({ layouts: [layout] });
    if (url.includes("/templates/")) return Response.json(theme);
    if (url.includes("gitpagedocs/config.json")) return Response.json({ site: { name: "Test docs", languages: { en: true } } });
    return new Response(null, { status: 404 });
  }));
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(),
  }));
  vi.stubGlobal("IntersectionObserver", class {
    observe = vi.fn(); unobserve = vi.fn(); disconnect = vi.fn();
  });
  render(<IntroductionGuidePage />);
  await screen.findByRole("link", { name: "Test docs" });
  const quickstart = document.getElementById("quickstart")!;
  const scrollIntoView = vi.fn();
  quickstart.scrollIntoView = scrollIntoView;

  fireEvent.click(screen.getByRole("button", { name: "Get started" }));

  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
  expect(window.location.hash).toBe("#quickstart");
});
