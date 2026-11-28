// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ComponentProps } from "react";
import type { LanguageCode, SiteConfig } from "@/entities/docs";
import { SearchShellHeader } from "@/widgets/search-shell-header";
import { DocsShellControls } from "@/widgets/docs-shell/ui/docs-shell-controls";
import { useBuildDocsControlsConfig } from "@/widgets/docs-shell/model/use-build-docs-controls-config";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";
// @ts-expect-error The canonical CLI data module has no TypeScript declaration.
import { defaultLangMenu } from "../../../cli/data/i18n-langmenu.mjs";

const langmenu: SiteConfig["langmenu"] = defaultLangMenu;
const LOCALIZED_DIALOGS = [
  { language: "en", languageTitle: "Language", themeTitle: "Theme", close: "Close" },
  { language: "pt", languageTitle: "Idioma", themeTitle: "Tema", close: "Fechar" },
  { language: "es", languageTitle: "Idioma", themeTitle: "Tema", close: "Cerrar" },
];

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width"), media: query,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }));
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function headerProps(language: LanguageCode): ComponentProps<typeof SearchShellHeader> {
  return {
    siteName: "Documentation", basePath: "", language, languages: ["en", "pt", "es"],
    langmenu, onLanguageChange: vi.fn(), activeThemeId: "dark", onThemeChange: vi.fn(),
    layouts: [
      { id: "dark", name: "Dark", mode: "dark", author: "", file: "dark.json", preview: "", supportsLightAndDarkModes: false },
      { id: "light", name: "Light", mode: "light", author: "", file: "light.json", preview: "", supportsLightAndDarkModes: false },
    ],
    nextModeIsDark: true, canToggleMode: false, onToggleMode: vi.fn(),
    getLanguageLabel: (target) => langmenu[language][target],
  };
}

function ConfiguredDocsControls({ language, menu = langmenu }: { language: LanguageCode; menu?: SiteConfig["langmenu"] }) {
  const controls = useBuildDocsControlsConfig({
    data: makeDocsData({
      config: makeConfig({ site: makeSite({ langmenu: menu }) }), availableLanguages: ["en", "pt", "es"],
    }),
    activeLayout: { mode: "dark" }, language, selectedVersionValue: "v1",
    activeThemeId: "aurora-dark", canToggleMode: false, nextModeIsDark: false,
    currentPage: undefined, pageHasMarkdown: true,
  });
  return <DocsShellControls {...controls}
    onOpenFocusMode={vi.fn()} onLanguageChange={vi.fn()} onThemeChange={vi.fn()}
    onOpenVersionLinksPopup={vi.fn()} onOpenInfoPopup={vi.fn()} onOpenQuickNavigation={vi.fn()}
    onVersionChange={vi.fn()} onToggleMode={vi.fn()}
  />;
}

interface SelectorLabels {
  trigger: string;
  title: string;
  close: string;
}

function openAndCloseSelector(container: HTMLElement, labels: SelectorLabels): void {
  const trigger = within(container).getByRole("button", { name: labels.trigger });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole("dialog", { name: labels.title });
  expect(within(dialog).getByRole("heading", { name: labels.title })).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: labels.close }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(trigger);
}

it.each(LOCALIZED_DIALOGS)("localizes mobile header dialogs using canonical $language labels", (labels) => {
  render(<SearchShellHeader {...headerProps(labels.language)} />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const drawer = screen.getByRole("complementary");
  openAndCloseSelector(drawer, { trigger: "Language selector", title: labels.languageTitle, close: labels.close });
  openAndCloseSelector(drawer, { trigger: "Theme selector", title: labels.themeTitle, close: labels.close });
});

it.each(LOCALIZED_DIALOGS)("localizes documentation dialogs using canonical $language labels", (labels) => {
  const { container } = render(<ConfiguredDocsControls language={labels.language} />);
  openAndCloseSelector(container, { trigger: "Language selector", title: labels.languageTitle, close: labels.close });
  openAndCloseSelector(container, { trigger: "Theme selector", title: labels.themeTitle, close: labels.close });
});

const CUSTOM_MENU: SiteConfig["langmenu"] = {
  en: { languageSelector: "Choose a language", themeSelector: "Choose a theme", menuClose: "Dismiss" },
  pt: { languageSelector: "Idioma personalizado", themeSelector: "", menuClose: "Concluir" },
};

it("uses configured header labels and falls back to English for an empty translated title", () => {
  render(<SearchShellHeader {...headerProps("pt")} langmenu={CUSTOM_MENU} />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const drawer = screen.getByRole("complementary");
  openAndCloseSelector(drawer, { trigger: "Language selector", title: "Idioma personalizado", close: "Concluir" });
  openAndCloseSelector(drawer, { trigger: "Theme selector", title: "Choose a theme", close: "Concluir" });
});

it("uses configured documentation labels and falls back to English for an empty translated title", () => {
  const { container } = render(<ConfiguredDocsControls language="pt" menu={CUSTOM_MENU} />);
  openAndCloseSelector(container, { trigger: "Language selector", title: "Idioma personalizado", close: "Concluir" });
  openAndCloseSelector(container, { trigger: "Theme selector", title: "Choose a theme", close: "Concluir" });
});

it("keeps both header dialogs usable when a legacy caller omits langmenu", () => {
  render(<SearchShellHeader {...headerProps("en")} langmenu={undefined} />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const drawer = screen.getByRole("complementary");
  openAndCloseSelector(drawer, { trigger: "Language selector", title: "Language", close: "Close" });
  openAndCloseSelector(drawer, { trigger: "Theme selector", title: "Theme", close: "Close" });
});

it("keeps documentation configurations without the new translation keys usable", () => {
  const { container } = render(<ConfiguredDocsControls language="pt" menu={{ en: {}, pt: { menuClose: "Fechar" } }} />);
  openAndCloseSelector(container, { trigger: "Language selector", title: "Language", close: "Fechar" });
  openAndCloseSelector(container, { trigger: "Theme selector", title: "Theme", close: "Fechar" });
});
