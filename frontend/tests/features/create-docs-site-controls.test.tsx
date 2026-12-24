// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HEADER_CONTROLS, SITE_CONFIG_DEFAULTS } from "@/entities/docs";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import type { JsonObject, JsonValue } from "@/page-slices/create-docs/model/project";
import { controlIcon, controlsOf, isControlOn, withControl, withControlIcon, type SiteControl } from "@/page-slices/create-docs/model/site-controls";
import { SITE_SECTIONS, sectionPaths, writtenSiteDefaults } from "@/page-slices/create-docs/model/site-sections";
import { ControlList } from "@/page-slices/create-docs/ui/control-list";

const DEFAULTS = writtenSiteDefaults();
const LANGUAGES = ["en", "pt", "es"] as const;
const SECTIONS_WITH_CONTROLS = ["header", "navigation"] as const;

const control = (section: (typeof SECTIONS_WITH_CONTROLS)[number], id: string): SiteControl => {
  const found = controlsOf(section).find(candidate => candidate.id === id);
  if (!found) throw new Error(`No control ${id} in ${section}`);
  return found;
};

beforeEach(() => {
  // jsdom has no matchMedia; a field with choices asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("what a part of the site draws", () => {
  it("lists every control of the header, each with the switch that leaves it out", () => {
    const header = controlsOf("header");

    for (const id of HEADER_CONTROLS) expect(header.find(candidate => candidate.id === id)?.flag, id).toEqual(["headerControls", id]);
    // The focus mode is turned off where its other options are.
    expect(control("header", "focusMode").flag).toEqual(["focusMode", "enabled"]);
    // What is always drawn has an icon to choose and no switch.
    expect(control("header", "brand")).toEqual({ id: "brand", icon: ["icons", "imageMenuHeader", "tag"] });
  });

  it("lists nothing for a part that draws no control", () => {
    expect(controlsOf("footer")).toEqual([]);
    expect(controlsOf("appearance")).toEqual([]);
    expect(controlsOf(undefined)).toEqual([]);
  });

  it.each(SECTIONS_WITH_CONTROLS)("names only settings and icons the %s owns, so that saving the part writes them", (section) => {
    const owned = sectionPaths(section).map(path => path.join("."));

    for (const candidate of controlsOf(section)) {
      if (candidate.flag) expect(owned, candidate.id).toContain(candidate.flag[0]);
      if (candidate.icon) expect(owned, candidate.id).toContain(candidate.icon[0] === "icons" ? candidate.icon.slice(0, 2).join(".") : candidate.icon[0]);
    }
  });

  it("names every part the settings are edited in", () => {
    // A part that is added has to say what it draws, or that it draws nothing.
    expect([...SITE_SECTIONS].sort()).toEqual(["appearance", "footer", "header", "navigation"]);
  });

  it("starts with every control of the header drawn", () => {
    expect(Object.keys(SITE_CONFIG_DEFAULTS.headerControls ?? {}).sort()).toEqual([...HEADER_CONTROLS].sort());
    expect(Object.values(SITE_CONFIG_DEFAULTS.headerControls ?? {})).toEqual(HEADER_CONTROLS.map(() => true));
  });

  it("reads a control as drawn unless its switch is off, in the part or in what every site starts with", () => {
    const themeSelector = control("header", "themeSelector");

    expect(isControlOn(themeSelector, {}, {})).toBe(true);
    expect(isControlOn(themeSelector, { headerControls: { themeSelector: false } }, {})).toBe(false);
    expect(isControlOn(themeSelector, { headerControls: { themeSelector: true } }, { headerControls: { themeSelector: false } })).toBe(true);
    expect(isControlOn(themeSelector, {}, { headerControls: { themeSelector: false } })).toBe(false);
    expect(isControlOn(control("header", "brand"), {}, {})).toBe(true);
    // The end of a container has no button to the top until a site turns it on.
    expect(isControlOn(control("navigation", "containerBackToTop"), {}, DEFAULTS)).toBe(false);
  });

  it("turns a control off and on, making the group of a setting the part has not yet and keeping everything else", () => {
    const themeSelector = control("header", "themeSelector");
    const settings: JsonObject = { name: "Site", headerControls: { preview: false } };

    const off = withControl(settings, themeSelector, false);
    expect(off).toEqual({ name: "Site", headerControls: { preview: false, themeSelector: false } });
    expect(withControl(off, themeSelector, true)).toEqual({ name: "Site", headerControls: { preview: false, themeSelector: true } });
    expect(withControl({ name: "Site" }, themeSelector, false)).toEqual({ name: "Site", headerControls: { themeSelector: false } });
    expect(withControl({ focusMode: { copyEnabled: false } }, control("header", "focusMode"), false)).toEqual({ focusMode: { copyEnabled: false, enabled: false } });
    // What has no switch is as it was.
    expect(withControl(settings, control("header", "brand"), false)).toBe(settings);
    expect(settings).toEqual({ name: "Site", headerControls: { preview: false } });
  });

  it("reads the icon of a control from the part, or else from what every site starts with, and writes another", () => {
    const themeSelector = control("header", "themeSelector");
    const startsWith = controlIcon(themeSelector, {}, DEFAULTS);

    expect(startsWith).not.toBe("");
    expect(controlIcon(themeSelector, { icons: { themeSelector: { tag: "FiDroplet" } } }, DEFAULTS)).toBe("FiDroplet");
    expect(controlIcon(control("header", "themeModeToggle"), {}, DEFAULTS)).toBe("");

    const settings: JsonObject = { name: "Site", icons: { projectLink: { tag: "FiGithub", size: "20px" } } };
    expect(withControlIcon(settings, themeSelector, "FiDroplet")).toEqual({ name: "Site", icons: { projectLink: { tag: "FiGithub", size: "20px" }, themeSelector: { tag: "FiDroplet" } } });
    expect(withControlIcon(settings, control("header", "projectLink"), "FiBox")).toEqual({ name: "Site", icons: { projectLink: { tag: "FiBox", size: "20px" } } });
    expect(withControlIcon({}, themeSelector, "FiDroplet")).toEqual({ icons: { themeSelector: { tag: "FiDroplet" } } });
    expect(withControlIcon(settings, control("header", "themeModeToggle"), "FiBox")).toBe(settings);
  });

  it.each(SECTIONS_WITH_CONTROLS)("has an icon every site starts with for each control of the %s that is drawn with one", (section) => {
    for (const candidate of controlsOf(section)) {
      if (candidate.icon) expect(controlIcon(candidate, {}, DEFAULTS), candidate.id).not.toBe("");
    }
  });

  it.each(LANGUAGES)("is named in %s, control by control", (language) => {
    const texts = getStudioTexts(language);

    for (const section of SECTIONS_WITH_CONTROLS) {
      for (const candidate of controlsOf(section)) expect(texts.controls[candidate.id], candidate.id).toMatch(/\S/);
    }
    expect(texts.controlsTitle).toMatch(/\S/);
    expect(texts.controlsHint).toMatch(/\S/);
    expect(texts.show).toMatch(/\S/);
  });
});

describe("the list of what a part of the site draws", () => {
  const TEXTS = getStudioTexts("en");

  function open(value: JsonValue) {
    const onChange = vi.fn<(value: JsonValue) => void>();
    render(<ControlList controls={controlsOf("header")} value={value} defaults={DEFAULTS} texts={TEXTS} onChange={onChange} />);
    return onChange;
  }
  const list = (): HTMLElement => screen.getByRole("region", { name: "Buttons and icons" });
  const switchOf = (name: string): HTMLInputElement => within(list()).getByRole<HTMLInputElement>("switch", { name: `Show: ${name}` });

  it("has a row for each control, with its name, its switch and the button that chooses its icon", () => {
    open({});

    expect(within(list()).getAllByRole("listitem")).toHaveLength(controlsOf("header").length);
    expect(switchOf("Theme selector").checked).toBe(true);
    expect(within(list()).getByRole("button", { name: "Choose an icon: Theme selector" })).not.toBeNull();
    // The site icon is always drawn, and the switch between light and dark draws its own icon.
    expect(within(list()).queryByRole("switch", { name: "Show: Site icon" })).toBeNull();
    expect(within(list()).queryByRole("button", { name: "Choose an icon: Light and dark switch" })).toBeNull();
  });

  it("shows a control the site leaves out as off, and writes the switch that is pressed", () => {
    const onChange = open({ name: "Site", headerControls: { preview: false } });

    expect(switchOf("Project preview").checked).toBe(false);
    fireEvent.click(switchOf("Theme selector"));
    expect(onChange).toHaveBeenLastCalledWith({ name: "Site", headerControls: { preview: false, themeSelector: false } });
    fireEvent.click(switchOf("Project preview"));
    expect(onChange).toHaveBeenLastCalledWith({ name: "Site", headerControls: { preview: true } });
  });
});
