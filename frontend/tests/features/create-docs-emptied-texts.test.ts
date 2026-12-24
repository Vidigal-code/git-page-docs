// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseHomeConfig } from "@/entities/docs/lib/home/parse-home-config";
import { fieldSaying, withFieldText } from "@/page-slices/create-docs/model/in-place/page-texts";
import { pageSettingsReader, withPageSetting, type PagePartRef } from "@/page-slices/create-docs/model/in-place/page-settings";
import { format, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";
import { writePlainText } from "@/page-slices/create-docs/ui/in-place/plain-writing";
import { VERSION_FOLDER, official, withVersion } from "./create-docs-fixtures";

const COVER = { type: "home", id: 3 } as const;
const PATH = `${VERSION_FOLDER}en/home/cover.json`;
const cover = (said: JsonObject): Project => ({
  ...withVersion(official(), (config) => { config.routesHome = [{ id: 3, title: { en: "Cover" }, path: { en: PATH } }]; }),
  [PATH]: format(said),
});
const written = (files: Project): JsonObject => JSON.parse(String(files[PATH])) as JsonObject;

describe("a text of a cover or of a card that is left empty", () => {
  const files = cover({ title: "Docs", eyebrow: "New", introduction: "One\n\nTwo", features: [{ title: "Fast", description: "Very" }] });
  const emptied = (said: string): JsonObject => {
    const field = fieldSaying(files, COVER, { language: "en", said });
    if (!field) throw new Error(`${said} is in the file`);
    return written(withFieldText(files, COVER, { ...field, text: "" }));
  };

  it("is taken out of the file when the page can go without it", () => {
    expect(emptied("New")).not.toHaveProperty("eyebrow");
    expect(emptied("Very").features).toEqual([{ title: "Fast" }]);
  });

  it("is one paragraph less when it was one of several", () => {
    expect(emptied("One").introduction).toBe("Two");
    expect(emptied("Two").introduction).toBe("One");
  });

  it("is told apart from a name, which something has to have", () => {
    const isOptional = (said: string): unknown => fieldSaying(files, COVER, { language: "en", said })?.isOptional;
    expect([isOptional("Docs"), isOptional("Fast"), isOptional("New"), isOptional("Very")]).toEqual([false, false, true, true]);
  });
});

describe("a text of the page that may be left empty", () => {
  afterEach(() => { document.body.innerHTML = ""; });

  it("is handed over empty, and stays so on the page", () => {
    document.body.innerHTML = "<p>Says</p>";
    const element = document.querySelector("p") as HTMLElement;
    const onEnd = vi.fn<(text: string | null) => void>();
    const writing = writePlainText({ element, label: "Text", isOptional: true, isHeld: () => false, onEnd });
    element.textContent = " ";
    writing.end();
    expect(onEnd).toHaveBeenCalledExactlyOnceWith("");
    expect(element.textContent).toBe("");
  });
});

describe("the side a cover is aligned to", () => {
  const ref: PagePartRef = { part: "container", container: COVER };
  const side = (files: Project): unknown => pageSettingsReader(files, "en")(ref).find(({ id }) => id === "coverAlign");

  it("can be any of the three, as every other thing of a page", () => {
    expect(parseHomeConfig({ title: "Docs", align: "end" })).toMatchObject({ align: "end", issues: [] });
    for (const [chosen, kept] of [["left", "start"], ["center", "center"], ["right", "end"]]) {
      const next = withPageSetting(cover({ title: "Docs" }), ref, { id: "coverAlign", language: "en", value: chosen });
      expect(written(next).align).toBe(kept);
      expect(side(next)).toMatchObject({ kind: "align", value: chosen });
    }
  });

  it("is none of them while the cover decides it by what it shows", () => {
    expect(side(cover({ title: "Docs" }))).toMatchObject({ value: "auto" });
  });
});
