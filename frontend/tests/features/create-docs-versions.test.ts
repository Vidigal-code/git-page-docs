import { describe, expect, it } from "vitest";
import { addContainer, addVersion, listVersions } from "@/page-slices/create-docs/model/containers";
import { readPart, writePart } from "@/page-slices/create-docs/model/parts";
import { StudioError, asObject, blankProject, format, readConfig, root, versionPath, type Project } from "@/page-slices/create-docs/model/project";

const FIRST = "gitpagedocs/docs/versions/1.0/";
const SECOND = "gitpagedocs/docs/versions/2.0/";

/** A documentation of one version, with a page written in two languages. */
function documentation(): Project {
  const base: Project = {
    [root]: format({
      site: { name: "Docs", languages: { en: true, pt: true } },
      versionControl: { versions: [{ id: "1.0", path: `${FIRST}config.json`, projectLink: "https://example.com/project" }] },
    }),
    [`${FIRST}config.json`]: format({}),
    "gitpagedocs/langs/en.json": "{}",
  };
  return addContainer(base, { type: "md", title: "Guide", languages: ["en", "pt"] }).files;
}

const problemOf = (action: () => unknown): string | undefined => {
  try {
    action();
  } catch (reason) {
    return reason instanceof StudioError ? reason.problem : String(reason);
  }
  return undefined;
};

describe("the versions of a documentation", () => {
  it("starts a version as a copy of the one being written, and writes that one from then on", () => {
    const files = documentation();
    const next = addVersion(files, "2.0");

    expect(listVersions(next)).toEqual(["2.0", "1.0"]);
    expect(versionPath(next)).toBe(`${SECOND}config.json`);
    const config = readConfig(next, root);
    expect(config.site).toMatchObject({ name: "Docs", docsVersion: "2.0" });
    expect(config.versionControl).toEqual({
      versions: [
        { id: "2.0", path: `${SECOND}config.json`, projectLink: "https://example.com/project" },
        { id: "1.0", path: `${FIRST}config.json`, projectLink: "https://example.com/project" },
      ],
    });

    // The copy has the files of the version, and says of them where it keeps them.
    expect(next[`${SECOND}en/md/guide.md`]).toBe("# Guide\n");
    expect(next[`${SECOND}pt/md/guide.md`]).toBe("# Guide\n");
    const copy = readConfig(next, `${SECOND}config.json`);
    expect(copy.routesMd).toMatchObject([{ id: 1, path: { en: `${SECOND}en/md/guide.md`, pt: `${SECOND}pt/md/guide.md` } }]);
    expect(copy.menusHeaderMd).toMatchObject([{ id: 1, en: { pathClick: `${SECOND}en/md/guide.md` } }]);

    // What it was copied from stays as it was, and so does what belongs to no version.
    for (const path of Object.keys(files).filter(key => key !== root)) expect(next[path]).toBe(files[path]);
    expect(Object.keys(next).filter(path => path.includes("langs"))).toEqual(["gitpagedocs/langs/en.json"]);
  });

  it("keeps the settings of each when the site starts to show another: what the sheet of the versions says is of the one that was shown", () => {
    const files = addVersion(documentation(), "2.0");
    const [first, second] = [`${FIRST}config.json`, `${SECOND}config.json`];
    const told: Project = {
      ...files,
      [first]: format({ ...readConfig(files, first), routeDefaults: { titleIsVisible: true }, hierarchyPage: { md: 1 } }),
      [second]: format({ ...readConfig(files, second), routeDefaults: { descriptionIsVisible: true } }),
    };
    const part = readPart(told, { kind: "site" });
    const next = writePart(told, { kind: "site" }, { ...part, value: { ...asObject(part.value), docsVersion: "1.0" } });
    expect(versionPath(next)).toBe(first);
    expect(next[first]).toBe(told[first]);
    expect(next[second]).toBe(told[second]);
  });

  it("refuses a version that exists already, and a name a folder cannot have", () => {
    const files = documentation();

    expect(problemOf(() => addVersion(files, "1.0"))).toBe("versionExists");
    expect(problemOf(() => addVersion({ ...files, [`${SECOND}en/md/left.md`]: "left behind" }, "2.0"))).toBe("versionExists");
    for (const name of ["", " ", "a/b", "..", ".hidden", "1.", "two words", "é?"]) expect(problemOf(() => addVersion(files, name))).toBe("invalidVersion");
    expect(problemOf(() => addVersion(files, "2.0-beta_1"))).toBeUndefined();
  });

  it("starts from nothing in a first version, whatever version was being written", () => {
    const blank = blankProject(addVersion(documentation(), "2.0"), "Mine");

    expect(listVersions(blank)).toEqual(["0.0.1"]);
    expect(versionPath(blank)).toBe("gitpagedocs/docs/versions/0.0.1/config.json");
    expect(readConfig(blank, root).site).toMatchObject({ name: "Mine", docsVersion: "0.0.1" });
    // A site that named no version names none.
    expect(readConfig(blankProject(documentation(), "Mine"), root).site).not.toHaveProperty("docsVersion");
  });
});
