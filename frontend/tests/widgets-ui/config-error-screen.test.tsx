// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ConfigError } from "@/entities/docs";
import { ConfigErrorScreen } from "@/page-slices/docs-route/ui/config-error-screen";
import { makeDocsData, setWindowUrl } from "../widgets-model/fixtures";
// @ts-expect-error .mjs data module has no declaration file.
import { defaultLangMenu } from "../../../cli/data/i18n-langmenu.mjs";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams(), router: { replace: vi.fn(), push: vi.fn() } }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/",
  useRouter: () => navigation.router,
}));

const ERROR: ConfigError = {
  kind: "outdatedFormat",
  file: "gitpagedocs/config.json",
  keys: [{ path: "VersionControl", replacement: "versionControl" }],
};

/** The selector keeps its label when the language changes or takes the translated one. */
const LANGUAGE_SELECTOR = /language selector|idioma/i;

function renderScreen(): void {
  const data = makeDocsData();
  data.config.site.langmenu = { ...data.config.site.langmenu, ...defaultLangMenu };
  data.availableLanguages = [];
  render(<ConfigErrorScreen data={data} error={ERROR} />);
}

beforeEach(() => {
  localStorage.clear();
  navigation.params = new URLSearchParams();
  setWindowUrl("/");
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("replaces the documentation with the error, its cause and the suggestion", () => {
  renderScreen();

  const alert = screen.getByRole("alert");
  expect(alert.textContent).toContain("The documentation could not be rendered");
  expect(alert.textContent).toContain("gitpagedocs/config.json");
  expect(alert.textContent).toContain("VersionControl");
  expect(alert.textContent).toContain("versionControl");
  expect(alert.textContent).toContain("Please update the documentation");
  expect(screen.queryByRole("textbox", { name: "Owner" })).toBeNull();
});

it("offers the message in Portuguese and Spanish even when the documentation lists no language", () => {
  renderScreen();

  fireEvent.click(screen.getByRole("button", { name: LANGUAGE_SELECTOR }));
  fireEvent.click(screen.getByRole("button", { name: /Portugu/ }));
  expect(screen.getByRole("alert").textContent).toContain("Não foi possível renderizar a documentação");

  fireEvent.click(screen.getByRole("button", { name: LANGUAGE_SELECTOR }));
  fireEvent.click(screen.getByRole("button", { name: /Espa/ }));
  expect(screen.getByRole("alert").textContent).toContain("No fue posible renderizar la documentación");
});
