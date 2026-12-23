// @vitest-environment jsdom
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HEADER_CONTROLS, showsHeaderControl, type HeaderControl } from "@/entities/docs";
import { withConfigDefaults } from "@/entities/docs/lib/with-config-defaults";
import { DocsShellControls } from "@/widgets/docs-shell/ui/docs-shell-controls";
import { useBuildDocsControlsConfig, type UseBuildDocsControlsConfigArgs } from "@/widgets/docs-shell/model/use-build-docs-controls-config";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A version with everything a header has a control for. */
const VERSION = { id: "v1", path: "", projectLink: "https://example.test/project", previewProject: "https://example.test/preview", updateDate: "2026-01-02", branch: "https://example.test/tree/main" };
const OTHER_VERSION = { id: "v2", path: "" };
/** Where the documentation keeps the JSON context of each language. */
const JSON_CONTEXT_FOLDERS = { en: "/docs/v1/en/jsoncontext/", pt: "/docs/v1/pt/jsoncontext/" };

function argsOf(headerControls: Partial<Record<HeaderControl, boolean>> | undefined): UseBuildDocsControlsConfigArgs {
  const config = withConfigDefaults({
    ...makeConfig(),
    site: {
      ...makeSite({ focusMode: { enabled: true }, activeNavigation: true, audioPlayerEnabled: true, audioTracks: [{ url: "https://example.test/track.mp3", type: "mp3" }] }),
      containerMode: { enabled: true, defaultMode: "classic" },
      ...(headerControls ? { headerControls } : {}),
    },
  });
  return {
    data: makeDocsData({ config, activeVersion: VERSION, availableVersions: [VERSION, OTHER_VERSION], jsonContextFolders: JSON_CONTEXT_FOLDERS }),
    activeLayout: { mode: "dark" }, language: "en",
    selectedVersionValue: "v1", activeThemeId: "aurora-dark", canToggleMode: true, nextModeIsDark: false, currentPage: undefined, pageHasMarkdown: true,
  };
}

function Header({ headerControls }: Readonly<{ headerControls?: Partial<Record<HeaderControl, boolean>> }>) {
  const controls = useBuildDocsControlsConfig(argsOf(headerControls));
  return (
    <DocsShellControls {...controls} containerMode="classic"
      onOpenFocusMode={vi.fn()} onLanguageChange={vi.fn()} onThemeChange={vi.fn()} onOpenVersionLinksPopup={vi.fn()} onOpenInfoPopup={vi.fn()}
      onOpenQuickNavigation={vi.fn()} onVersionChange={vi.fn()} onToggleMode={vi.fn()} />
  );
}

/** What each control is called in the header, and what it is there. */
const DRAWN: Readonly<Record<Exclude<HeaderControl, "audioPlayer">, { role: "button" | "link"; name: string }>> = {
  projectLink: { role: "link", name: "Project" },
  versionLinks: { role: "button", name: "Repository links" },
  info: { role: "button", name: "Last update version" },
  preview: { role: "link", name: "Preview" },
  jsonContext: { role: "button", name: "JSON context" },
  quickNavigation: { role: "button", name: "Ctrl+K" },
  versionSelector: { role: "button", name: "Version" },
  languageSelector: { role: "button", name: "Language selector" },
  containerModeSelector: { role: "button", name: "Container style" },
  themeSelector: { role: "button", name: "Theme selector" },
  themeModeToggle: { role: "button", name: "Light mode" },
};
const NAMES = Object.keys(DRAWN) as Array<keyof typeof DRAWN>;
const drawn = (control: keyof typeof DRAWN): HTMLElement | null => screen.queryByRole(DRAWN[control].role, { name: DRAWN[control].name });

describe("the controls a site keeps in its header", () => {
  it("names every control a header has", () => {
    expect([...HEADER_CONTROLS].sort()).toEqual([...NAMES, "audioPlayer"].sort());
  });

  it("are all drawn when the site turns none off", () => {
    render(<Header />);

    for (const control of NAMES) expect(drawn(control), control).not.toBeNull();
  });

  it.each(NAMES)("leaves %s out when the site turns it off, and draws every other", (control) => {
    render(<Header headerControls={{ [control]: false }} />);

    expect(drawn(control)).toBeNull();
    for (const other of NAMES.filter(name => name !== control)) expect(drawn(other), other).not.toBeNull();
  });

  it("draws a control whose setting is not a switch that is off", () => {
    expect(showsHeaderControl(undefined, "themeSelector")).toBe(true);
    expect(showsHeaderControl({}, "themeSelector")).toBe(true);
    expect(showsHeaderControl({ themeSelector: true }, "themeSelector")).toBe(true);
    expect(showsHeaderControl({ themeSelector: false }, "themeSelector")).toBe(false);
    expect(showsHeaderControl({ themeSelector: "false" as unknown as boolean }, "themeSelector")).toBe(true);
  });

  it("keeps what a control does when only its button leaves the header", () => {
    const { result } = renderHook(() => useBuildDocsControlsConfig(argsOf({ quickNavigation: false, versionSelector: false, languageSelector: false })));

    // The keys of the keyboard, the address and the pages go on as they were.
    expect(result.current.activeNavigation).toBe(true);
    expect(result.current.showVersionSelector).toBe(true);
    expect(result.current.isLanguageSelectVisible).toBe(true);
  });

  it("keeps the focus mode, which its own setting turns off, in a header that leaves other controls out", () => {
    render(<Header headerControls={{ quickNavigation: false }} />);

    expect(screen.getByRole("button", { name: "Focus mode" })).not.toBeNull();
  });

  it("turns the music off with its button, which is the only control it has", () => {
    expect(renderHook(() => useBuildDocsControlsConfig(argsOf(undefined))).result.current.showAudioPlayer).toBe(true);
    expect(renderHook(() => useBuildDocsControlsConfig(argsOf({ audioPlayer: false }))).result.current.showAudioPlayer).toBe(false);
  });
});
