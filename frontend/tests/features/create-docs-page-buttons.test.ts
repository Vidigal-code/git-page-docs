import { describe, expect, it } from "vitest";
import { buttonTarget, buttonsOf, withButtonChange } from "@/page-slices/create-docs/model/in-place/page-buttons";
import { readPart } from "@/page-slices/create-docs/model/parts";
import { isJsonObject, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official, versionOf, withVersion } from "./create-docs-fixtures";

const TEXT = { type: "md", id: 1 } as const;
const PAGE = { container: TEXT } as const;
const withItems = (items: JsonValue[]): Project => withVersion(official(), (config) => {
  config.routesMd = [{ ...((config.routesMd as JsonObject[])[0]), buttons: { items } }];
});
const itemsOf = (files: Project): JsonValue | undefined => {
  const { value } = readPart(files, { kind: "container", ...TEXT });
  const buttons = isJsonObject(value) ? value.buttons : undefined;
  return isJsonObject(buttons) ? buttons.items : undefined;
};
const optionsOf = (files: Project): JsonObject => readPart(files, { kind: "container", ...TEXT }).value as JsonObject;
const ONE = { label: "One", route: 1 };
const TWO = { label: "Two", url: "https://two.example" };

describe("the buttons of a container", () => {
  it("get one more at the end, with a text in every language and a page to go to", () => {
    const first = withButtonChange(official(), PAGE, { kind: "add", labels: { en: "New button", pt: "Novo botão" }, route: 1 });
    expect(itemsOf(first)).toEqual([{ label: { en: "New button", pt: "Novo botão" }, icon: "FiArrowRight", iconPosition: "end", route: 1 }]);
    const second = withButtonChange(withItems([ONE]), PAGE, { kind: "add", labels: { en: "New button" }, route: 4 });
    expect(itemsOf(second)).toEqual([ONE, expect.objectContaining({ route: 4 })]);
    expect(buttonsOf(second, PAGE)).toHaveLength(2);
  });

  it("are copied, moved and removed by their place", () => {
    const files = withItems([ONE, TWO]);
    expect(itemsOf(withButtonChange(files, PAGE, { kind: "copy", position: 0 }))).toEqual([ONE, ONE, TWO]);
    expect(itemsOf(withButtonChange(files, PAGE, { kind: "move", position: 0, step: 1 }))).toEqual([TWO, ONE]);
    expect(itemsOf(withButtonChange(files, PAGE, { kind: "move", position: 0, step: -1 }))).toEqual([ONE, TWO]);
    expect(itemsOf(withButtonChange(files, PAGE, { kind: "remove", position: 1 }))).toEqual([ONE]);
  });

  it("leave no empty list behind the last one", () => {
    const { value } = readPart(withButtonChange(withItems([ONE]), PAGE, { kind: "remove", position: 0 }), { kind: "container", ...TEXT });
    expect(value).not.toHaveProperty("buttons");
  });

  it("are the ones the version has for every page, until a page changes its own", () => {
    const shared = { alignment: "left", items: [ONE, TWO] };
    const files = withVersion(official(), (config) => {
      config.routeDefaults = { buttons: shared };
    });
    expect(buttonsOf(files, PAGE)).toEqual([ONE, TWO]);
    const own = withButtonChange(files, PAGE, { kind: "remove", position: 0 });
    expect(optionsOf(own).buttons).toEqual({ alignment: "left", items: [TWO] });
    expect(versionOf(own).routeDefaults).toEqual({ buttons: shared });
  });

  it("are none once a page has the last one removed, also where every page has some", () => {
    const files = withVersion(official(), (config) => {
      config.routeDefaults = { buttons: { items: [ONE] } };
    });
    const none = withButtonChange(files, PAGE, { kind: "remove", position: 0 });
    expect(buttonsOf(none, PAGE)).toEqual([]);
    expect(optionsOf(none).buttons).toEqual({ items: [] });
  });

  it("are changed where they are kept: in the container that shows the page among its own", () => {
    const files = withVersion(official(), (config) => {
      config.routesMd = [...(config.routesMd as JsonObject[]), { id: 2, title: { en: "All" }, buttons: { items: [ONE] }, pagination: { items: [{ routeId: 1 }] } }];
    });
    const within = { ...PAGE, owner: { type: "md", id: 2 } } as const;
    expect(buttonsOf(files, within)).toEqual([ONE]);
    const next = withButtonChange(files, within, { kind: "copy", position: 0 });
    expect(buttonsOf(next, within)).toEqual([ONE, ONE]);
    expect(optionsOf(next)).not.toHaveProperty("buttons");
  });

  it("refuse a change to one there is not", () => {
    expect(() => withButtonChange(withItems([ONE]), PAGE, { kind: "remove", position: 3 })).toThrow();
  });
});

describe("a button that leads to a heading", () => {
  const inTwoLanguages = (pt: string): Project => {
    const files = withItems([{ label: "Go", route: 1 }]);
    const folder = `${VERSION_FOLDER}pt/md/old.md`;
    return {
      ...withVersion(files, (config) => {
        const [page] = config.routesMd as JsonObject[];
        page.path = { ...(page.path as JsonObject), pt: folder };
      }),
      [`${VERSION_FOLDER}en/md/old.md`]: "# Start\n\n## The second\n\n## The third\n",
      [folder]: pt,
    };
  };
  const goTo = (files: Project): JsonValue | undefined => itemsOf(withButtonChange(files, PAGE, { kind: "target", position: 0, language: "en", target: { route: 1, anchor: "the-third", open: "direct" } }));

  it("leads to the same one in each language, by the id it has there", () => {
    expect(goTo(inTwoLanguages("# Início\n\n## A segunda\n\n## A terceira\n"))).toEqual([{ label: "Go", route: 1, anchor: { en: "the-third", pt: "a-terceira", es: "the-third" } }]);
  });

  it("keeps the one of the language that is read where the texts have other headings", () => {
    expect(goTo(inTwoLanguages("# Início\n"))).toEqual([{ label: "Go", route: 1, anchor: "the-third" }]);
  });
});

describe("where a button leads", () => {
  it("is read as the page follows it", () => {
    expect(buttonTarget(ONE, "pt")).toEqual({ route: 1, open: "direct" });
    expect(buttonTarget(TWO, "pt")).toEqual({ url: "https://two.example", open: "newTab" });
    expect(buttonTarget({ label: "x", anchor: { en: "start", pt: "inicio" }, open: "direct" }, "pt")).toEqual({ anchor: "inicio", open: "direct" });
    expect(buttonTarget({ label: "x" }, "pt")).toEqual({ open: "direct" });
  });

  it("is changed as a whole: what it led to before is forgotten", () => {
    const at = (target: object, items: JsonValue[] = [ONE]): JsonValue | undefined =>
      itemsOf(withButtonChange(withItems(items), PAGE, { kind: "target", position: 0, language: "pt", target: target as never }));
    expect(at({ url: "https://b.example", open: "inPage" })).toEqual([{ label: "One", url: "https://b.example", open: "inPage" }]);
    expect(at({ route: 7, anchor: "sobre", open: "newTab" })).toEqual([{ label: "One", route: 7, anchor: "sobre", open: "newTab" }]);
    expect(at({ anchor: "sobre", open: "direct" })).toEqual([{ label: "One", anchor: "sobre" }]);
  });

  it("keeps what the other languages say when one of them goes somewhere else", () => {
    const written = [{ label: "x", url: { en: "https://en.example", pt: "https://pt.example", es: "https://pt.example" } }];
    expect(itemsOf(withButtonChange(withItems(written), PAGE, { kind: "target", position: 0, language: "pt", target: { url: "https://new.example", open: "newTab" } })))
      .toEqual([{ label: "x", url: { en: "https://en.example", pt: "https://new.example", es: "https://new.example" } }]);
  });
});
