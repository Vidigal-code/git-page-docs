import { describe, expect, it } from "vitest";
import { MODERN_STYLE_FIELDS } from "@/entities/docs/model/types/modern-style";
import { formHints } from "@/page-slices/create-docs/model/hints";
import type { FieldPath } from "@/page-slices/create-docs/model/form";
import type { PartRef } from "@/page-slices/create-docs/model/parts";
import type { JsonObject } from "@/page-slices/create-docs/model/project";
import { controlsOf } from "@/page-slices/create-docs/model/site-controls";
import { SITE_SECTIONS, writtenSiteDefaults } from "@/page-slices/create-docs/model/site-sections";
import { official } from "./create-docs-fixtures";

const siteDefaults = writtenSiteDefaults();
const themes = [{ id: "aurora-dark", label: "Aurora" }];
const hintsOf = (ref: PartRef) => formHints({ files: official(), ref, themes, siteDefaults, language: "en", pageName: id => `Page #${id}` });
const site = hintsOf({ kind: "site" });
const offered = (...path: FieldPath): string[] => Object.keys(site.options(path, {}));
const chosen = (...path: FieldPath): string[] | undefined => site.choices(path, {})?.map(choice => choice.id);

describe("everything the settings of a site may say", () => {
  it("is offered, also what a site starts without", () => {
    expect(offered()).toEqual(expect.arrayContaining(["routeGuideBrandAlignmentDefault", "audioAllowUserChoice", "aiChatServer", "audioPopoverSourceCustomLabel", "docsVersion", "containerButtons", "containerActions"]));
    expect(offered("aiChatServer")).toEqual(["url", "model", "tokenStorageKey", "tokenEndpoint", "loginUrl"]);
    expect(offered("documentNavigation")).toEqual(expect.arrayContaining(["enabled", "mode", "position", "display"]));
    expect(offered("containerPagination")).toEqual(expect.arrayContaining(["labels", "replaceDocumentNavigation"]));
    expect(offered("containerPagination", "labels")).toEqual(["first", "previous", "next", "last", "pages"]);
    expect(offered("containerActions", "icons")).toEqual(["copy", "copied", "download", "openAlone", "fullscreen"]);
  });

  it("is every setting of the Modern style", () => {
    for (const [group, fields] of Object.entries(MODERN_STYLE_FIELDS)) expect(offered("containerMode", "modern", group).sort()).toEqual(Object.keys(fields).sort());
  });

  it("is chosen among the values each has", () => {
    expect(chosen("documentNavigation", "mode")).toEqual(["linear", "pagination", "markdown"]);
    expect(chosen("documentNavigation", "position")).toEqual(["left", "center", "right"]);
    expect(chosen("jsonContext", "view")).toEqual(["file", "page"]);
    expect(chosen("containerButtons", "placement")).toEqual(["top", "bottom", "both"]);
    expect(chosen("containerMode", "modern", "guide", "alignment")).toEqual(["left", "center", "right"]);
    expect(chosen("audioTracks", 0, "type")).toContain("mp3");
    expect(chosen("audioTracks", 0, "url")).toBeUndefined();
  });

  it("is, for the background of the themes, what a theme says of its own", () => {
    expect(offered("backgroundEffects")).toEqual(expect.arrayContaining(["enabled", "overrides", "themes"]));
    expect(offered("backgroundEffects", "overrides")).toEqual(expect.arrayContaining(["opacity", "animation", "parallax", "performance", "accessibility", "layers"]));
    expect(offered("backgroundEffects", "themes")).toEqual(["aurora-dark"]);
    expect(offered("backgroundEffects", "themes", "aurora-dark", "accessibility")).toEqual(["reducedMotion", "showPauseButton"]);
    expect(chosen("backgroundEffects", "overrides", "performance", "mode")).toEqual(["auto", "full"]);
    expect(site.range(["backgroundEffects", "overrides", "opacity"], 0.5)).toMatchObject({ min: 0, max: 1 });
  });
});

describe("the parts of the settings of a site", () => {
  it("have the options of the containers with the ones that lead from page to page", () => {
    const navigation = hintsOf({ kind: "site", section: "navigation" });
    expect(Object.keys(navigation.options([], {}))).toEqual(expect.arrayContaining(["containerActions", "containerButtons", "routeGuideBrandAlignmentDefault", "documentNavigation"]));
    expect(Object.keys(navigation.options(["documentNavigation"], {}))).toContain("mode");
    // What is not of a part is not offered in it.
    expect(navigation.options(["aiChatServer"], {})).toEqual({});
  });

  it("turn on and off each thing the pages have, and choose its icon", () => {
    const controls = new Map(controlsOf("navigation").map(control => [control.id, control]));
    expect(controls.get("documentNavigation")).toEqual({ id: "documentNavigation", flag: ["documentNavigation", "enabled"] });
    expect(controls.get("previousDocument")).toEqual({ id: "previousDocument", icon: ["icons", "documentPrevious", "tag"] });
    expect(controls.get("containerButtons")).toEqual({ id: "containerButtons", flag: ["containerButtons", "enabled"] });
    expect(controls.get("copyAction")).toEqual({ id: "copyAction", flag: ["containerActions", "controls", "copy"], icon: ["containerActions", "icons", "copy"] });
    expect(controls.get("nextPage")).toEqual({ id: "nextPage", flag: ["containerPagination", "controls", "next"], icon: ["containerPagination", "icons", "next"] });
    expect(controls.get("containerBackToTop")).toMatchObject({ icon: ["containerBackToTop", "icon"] });
  });

  it("are of settings a site takes, all of them", () => {
    for (const section of SITE_SECTIONS) {
      const options: JsonObject = hintsOf({ kind: "site", section }).options([], {});
      for (const name of Object.keys(options)) expect(offered()).toContain(name);
    }
  });
});
