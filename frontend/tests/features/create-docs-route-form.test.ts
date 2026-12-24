import { describe, expect, it } from "vitest";
import { CONTENT_TYPE_IDS, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { addContainer } from "@/page-slices/create-docs/model/containers";
import { withNewItem, withValueAt, type FieldPath } from "@/page-slices/create-docs/model/form";
import { documentHints, formHints } from "@/page-slices/create-docs/model/hints";
import { readPart, writePart, type PartRef } from "@/page-slices/create-docs/model/parts";
import { isJsonObject, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { writtenSiteDefaults } from "@/page-slices/create-docs/model/site-sections";
import { blank } from "./create-docs-fixtures";

const LANGUAGES = ["en", "pt", "es"];
const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };
const siteDefaults = writtenSiteDefaults();
const sourcesOf = (files: Project, ref: PartRef) => ({ files, ref, themes: [], siteDefaults, language: "en", pageName: (id: number) => `Page #${id}` });
const load = (files: Project) => loadMemoryDocsData({ readFile: path => (typeof files[path] === "string" ? files[path] : null), layouts: LAYOUTS });

/** A documentation with a text and a container of a type, and what the form of the container is helped with. */
function formOf(type: ContentTypeId) {
  const text = addContainer(blank(), { type: "md", title: "Text", languages: LANGUAGES });
  const made = type === "md" ? text : addContainer(text.files, { type, title: "Made", languages: LANGUAGES });
  const ref = { kind: "container", type, id: made.id } as const;
  const hints = formHints(sourcesOf(made.files, ref));
  const route = readPart(made.files, ref).value ?? {};
  const offered = (...path: FieldPath): string[] => Object.keys(hints.options(path, route));
  const chosen = (...path: FieldPath): string[] | undefined => hints.choices(path, route)?.map(choice => choice.id);
  return { files: made.files, ref, hints, route, offered, chosen };
}

/** Everything a group may be given, given to it, the groups inside it included, with an item in each of its lists. */
function filled(hints: ReturnType<typeof formOf>["hints"], root: JsonValue, path: FieldPath = []): JsonValue {
  let next = root;
  for (const [name, start] of Object.entries(hints.options(path, next))) {
    const place = [...path, name];
    const holder = path.reduce<JsonValue | undefined>((held, step) => (held as JsonObject)?.[step as string], next);
    if (!isJsonObject(holder) || !Object.hasOwn(holder, name)) next = withValueAt(next, place, start);
    if (Array.isArray(start) && start.length === 0) {
      next = withNewItem(next, place, hints.template(place, next));
      next = filled(hints, next, [...place, 0]);
    } else if (isJsonObject(start)) {
      next = filled(hints, next, place);
    }
  }
  return next;
}

describe("the options the form of a container offers", () => {
  it("are the ones of its type, with what every container takes", () => {
    const text = formOf("md").offered();
    expect(text).toEqual(expect.arrayContaining([
      "title", "description", "layout", "actions", "buttons", "backToTop", "pagination", "authorization", "marginTop", "container", "audio",
      "routeGuide", "routeGuideBrand", "routeGuideTags", "routeGuideSpecificBrand", "routeGuideBrandPosition", "routeGuideBrandAlignment", "markdownMarkers",
    ]));
    expect(text).not.toContain("id");
    expect(formOf("video").offered()).toEqual(expect.arrayContaining(["video", "videoSlug", "actions", "buttons"]));
    expect(formOf("video").offered()).not.toContain("routeGuideTags");
    expect(formOf("code").offered()).toEqual(expect.arrayContaining(["editable", "runner"]));
    expect(formOf("mmd").offered()).not.toContain("runner");
    expect(formOf("html").offered()).toEqual(expect.arrayContaining(["url", "blockLink", "container"]));
    // A cover has texts of its own: of its route it only shows the title, when it has none.
    const cover = formOf("home").offered();
    expect(cover).toContain("title");
    expect(cover.filter(name => /^(?:title.+|description.*|layout)$/.test(name))).toEqual([]);
    // The viewer of a repository has no pages to go through and is never shown over the whole screen.
    expect(formOf("source-viewer").offered()).not.toContain("pagination");
    expect(formOf("source-viewer").offered()).toEqual(expect.arrayContaining(["sourceViewerPath", "buttons"]));
  });

  it("go down to what each group is made of", () => {
    const { offered, chosen } = formOf("md");
    expect(offered("actions")).toEqual(["alignment", "controls", "icons", "iconSize"]);
    expect(offered("actions", "controls")).toEqual(["copy", "download", "openAlone", "fullscreen"]);
    expect(offered("buttons")).toEqual(expect.arrayContaining(["enabled", "alignment", "placement", "items"]));
    expect(offered("buttons", "items", 0)).toEqual(expect.arrayContaining(["enabled", "label", "icon", "iconPosition", "style", "open", "route", "anchor", "url"]));
    expect(offered("pagination")).toEqual(expect.arrayContaining(["display", "showCount", "replaceDocumentNavigation", "controls", "labels", "icons", "iconSize"]));
    expect(offered("backToTop")).toEqual(expect.arrayContaining(["display", "icon", "iconSize", "minPageHeightViewports"]));
    expect(offered("authorization")).toEqual(expect.arrayContaining(["accessKeyId", "requireExternalAuth", "allowedProviders"]));
    // The texts of a document always stand outside of its frame.
    expect(offered("layout", "title")).toEqual(["position"]);
    expect(formOf("html").offered("layout", "title")).toEqual(["placement", "position"]);
    expect(offered("markdownMarkers", "items", 0)).toEqual(expect.arrayContaining(["label", "selector", "occurrence", "style"]));

    expect(chosen("buttons", "items", 0, "open")).toEqual(["direct", "sameTab", "newTab", "inPage"]);
    expect(chosen("buttons", "items", 0, "iconPosition")).toEqual(["start", "end"]);
    expect(chosen("buttons", "items", 0, "style")).toEqual(["primary", "secondary"]);
    expect(chosen("buttons", "items", 0, "route")).toEqual(["1"]);
    expect(chosen("buttons", "placement")).toEqual(["top", "bottom", "both"]);
    expect(chosen("layout", "title", "placement")).toEqual(["outside", "inside"]);
    expect(chosen("layout", "description", "position")).toEqual(["before", "after"]);
    expect(chosen("pagination", "items", 0, "routeId")).toEqual(["1"]);
    expect(chosen("audio", "tracks", 0, "type")).toContain("youtube");
    expect(chosen("authorization", "allowedProviders", 0)).toEqual(["authjs", "clerk", "firebase", "jwt"]);
    expect(chosen("container")).toBeUndefined();
  });

  it("name the icons that are chosen among the icons there are", () => {
    const { hints } = formOf("md");
    for (const path of [["actions", "icons", "copy"], ["buttons", "items", 0, "icon"], ["backToTop", "icon"], ["pagination", "icons", "next"]]) expect(hints.icon(path)).toBe(true);
    expect(hints.icon(["actions", "iconSize"])).toBe(false);
  });

  it.each(CONTENT_TYPE_IDS)("can all be given at once to a container of type %s, and its page is still drawn", async (type) => {
    const { files, ref, hints, route } = formOf(type);
    const part = readPart(files, ref);
    const saved = writePart(files, ref, { ...part, value: filled(hints, route) });
    const loaded = await load(saved);
    expect(loaded?.pages.some(page => page.id === ref.id)).toBe(true);
  });
});

describe("what a version says for all of its pages", () => {
  const { files } = formOf("md");
  const ref: PartRef = { kind: "site" };
  const hints = documentHints(sourcesOf(files, ref));
  const [document] = readPart(files, ref).documents;
  const settings = JSON.parse(document.text) as JsonObject;
  const offered = (...path: FieldPath): string[] => Object.keys(hints.options(path, settings));

  it("is edited beside the settings of the site, without the pages and the menus", () => {
    expect(Object.keys(settings)).toContain("versionControl");
    expect(Object.keys(settings).some(key => key.startsWith("routes") || key.startsWith("menus") || key === "pages")).toBe(false);
    expect(readPart(files, { kind: "site", section: "header" }).documents).toEqual([]);
  });

  it("may be every option of a page but what each is found and named by", () => {
    expect(offered()).toEqual(expect.arrayContaining(["routeDefaults", "auth", "hierarchyPage"]));
    const defaults = offered("routeDefaults");
    expect(defaults).toEqual(expect.arrayContaining(["titleIsVisible", "actions", "buttons", "routeGuideBrand", "blockLink", "marginTop"]));
    for (const own of ["id", "title", "description", "path", "url", "video", "pdf", "sourceViewerPath", "videoSlug"]) expect(defaults).not.toContain(own);
    expect(Object.keys(hints.options(["routeDefaults", "actions"], settings))).toContain("controls");
    expect(hints.choices(["routeDefaults", "titlePosition"], settings)?.map(choice => choice.id)).toEqual(["left", "center", "right"]);
    expect(hints.choices(["auth", "providers", 0, "type"], settings)?.map(choice => choice.id)).toEqual(["authjs", "clerk", "firebase", "jwt"]);
  });

  it("is written where the documentation keeps each, and changes every page at once", async () => {
    const part = readPart(files, ref);
    const next = { ...settings, routeDefaults: { titleIsVisible: false }, auth: { rolesStorageKey: "roles" } };
    const saved = writePart(files, ref, { ...part, documents: [{ ...document, text: JSON.stringify(next) }] });
    const again = JSON.parse(readPart(saved, ref).documents[0].text) as JsonObject;
    expect(again.routeDefaults).toEqual({ titleIsVisible: false });
    expect(again.versionControl).toEqual(settings.versionControl);
    expect(readPart(saved, ref).value).toEqual(part.value);
    const loaded = await load(saved);
    expect(loaded?.config.auth).toEqual({ rolesStorageKey: "roles" });
    expect(loaded?.pages[0].md?.config).toMatchObject({ titleIsVisible: false });
    // What was left out of the settings leaves the version.
    const { routeDefaults: _, ...without } = next;
    const cleared = writePart(saved, ref, { ...part, documents: [{ ...document, text: JSON.stringify(without) }] });
    expect(JSON.parse(readPart(cleared, ref).documents[0].text)).not.toHaveProperty("routeDefaults");
  });
});
