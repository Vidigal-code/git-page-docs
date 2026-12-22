import { describe, expect, it } from "vitest";
import { encode } from "@/page-slices/create-docs/model/files";
import { PROJECT_FILE, STANDARD_FOLDERS, exportedFiles, folderNames, projectFileAmong, standardPlace, withFolderNames } from "@/page-slices/create-docs/model/folders";
import { root, type Project } from "@/page-slices/create-docs/model/project";
import { official } from "./create-docs-fixtures";

const withLayouts = (): Project => ({ ...official(), "gitpagelayouts/config.json": "{}", "gitpagelayouts/templates/mine.json": "{}" });
/** What is brought in, each file where the studio keeps it. */
const importedFiles = (files: Project): Project => {
  const projectFile = projectFileAmong(Object.keys(files));
  const place = standardPlace(projectFile, projectFile === undefined ? undefined : files[projectFile]);
  return Object.fromEntries(Object.entries(files).map(([path, body]) => [place(path), body]));
};

describe("the folders of a project", () => {
  it("have the standard names while the project names no other", () => {
    expect(folderNames(official())).toEqual(STANDARD_FOLDERS);
    expect(STANDARD_FOLDERS).toEqual({ docs: "gitpagedocs", layouts: "gitpagelayouts" });
  });

  it("are named in one file of the project, which says only the names that are not the standard ones", () => {
    const named = withFolderNames(official(), { docs: " ./docs/ ", layouts: "gitpagelayouts" });
    expect(JSON.parse(named[PROJECT_FILE] as string)).toEqual({ gitpagedocs: "docs" });
    expect(folderNames(named)).toEqual({ docs: "docs", layouts: "gitpagelayouts" });
    const both = withFolderNames(named, { docs: "site/docs", layouts: "site/layouts" });
    expect(JSON.parse(both[PROJECT_FILE] as string)).toEqual({ gitpagedocs: "site/docs", gitpagelayouts: "site/layouts" });
    // The standard names need no file.
    expect(withFolderNames(both, STANDARD_FOLDERS)[PROJECT_FILE]).toBeUndefined();
  });

  it("are folders inside the project, each its own", () => {
    const refused = (names: { docs: string; layouts: string }) => expect(() => withFolderNames(official(), names)).toThrow(expect.objectContaining({ problem: "invalidFolder" }));
    refused({ docs: "../docs", layouts: "gitpagelayouts" });
    refused({ docs: "", layouts: "gitpagelayouts" });
    refused({ docs: "docs", layouts: "my layouts" });
    refused({ docs: "same", layouts: "same" });
  });

  it("keep the files where the studio reads them, whatever they are called", () => {
    const named = withFolderNames(withLayouts(), { docs: "docs", layouts: "themes" });
    expect(Object.hasOwn(named, root)).toBe(true);
    expect(Object.hasOwn(named, "gitpagelayouts/config.json")).toBe(true);
  });

  it("are written under their names when the documentation is exported", () => {
    const exported = exportedFiles(withFolderNames(withLayouts(), { docs: "docs", layouts: "site/themes" }));
    expect(Object.keys(exported)).toEqual(expect.arrayContaining(["docs/config.json", "docs/langs/en.json", "site/themes/config.json", "site/themes/templates/mine.json", PROJECT_FILE]));
    expect(Object.keys(exported).some(path => path.startsWith("gitpagedocs/") || path.startsWith("gitpagelayouts/"))).toBe(false);
    // What the documentation writes inside its files keeps naming the standard folder.
    expect(exported["docs/config.json"]).toBe(withLayouts()[root]);
    expect(exportedFiles(withLayouts())).toEqual(withLayouts());
  });

  it("are read back under the standard names when such a documentation is brought in", () => {
    const named = withFolderNames(withLayouts(), { docs: "docs", layouts: "site/themes" });
    expect(importedFiles(exportedFiles(named))).toEqual(named);
    // In a folder of its own, as an archive of a repository has it.
    const wrapped = Object.fromEntries(Object.entries(exportedFiles(named)).map(([path, body]) => [`repo-main/${path}`, body]));
    expect(importedFiles(wrapped)).toEqual(named);
    const standard = Object.fromEntries(Object.entries(withLayouts()).map(([path, body]) => [`repo-main/${path}`, body]));
    expect(importedFiles(standard)).toEqual(withLayouts());
    // Files that are no documentation stay as they are.
    expect(importedFiles({ "notes/a.md": "# A" })).toEqual({ "notes/a.md": "# A" });
  });

  it("leave a project file that cannot be read as it is, with the standard names", () => {
    const broken = { ...official(), [PROJECT_FILE]: "{" };
    expect(folderNames(broken)).toEqual(STANDARD_FOLDERS);
    expect(importedFiles(broken)).toEqual(broken);
  });
});

describe("the folders of a project, as it is exported", () => {
  const withThemes = (files: Project): Project => ({ ...files, "gitpagelayouts/config.json": "{}" });

  it("names the folder of its layouts once the project keeps layouts of its own", () => {
    const named = withFolderNames(official(), { docs: "docs", layouts: "themes" });
    // The studio remembers the name, which the site would look for a list under.
    expect(folderNames(named)).toEqual({ docs: "docs", layouts: "themes" });
    expect(JSON.parse(exportedFiles(named)[PROJECT_FILE] as string)).toEqual({ gitpagedocs: "docs" });
    const exported = exportedFiles(withThemes(named));
    expect(JSON.parse(exported[PROJECT_FILE] as string)).toEqual({ gitpagedocs: "docs", gitpagelayouts: "themes" });
    expect(Object.keys(exported)).toContain("themes/config.json");
  });

  it("has no file naming its folders when there is nothing for it to say", () => {
    const named = withFolderNames(official(), { docs: "gitpagedocs", layouts: "themes" });
    expect(Object.hasOwn(exportedFiles(named), PROJECT_FILE)).toBe(false);
    expect(Object.keys(exportedFiles(named)).sort()).toEqual(Object.keys(official()).sort());
  });
});

describe("a folder the studio cannot write under", () => {
  it("is refused as a name, so that what is exported can be written", () => {
    for (const docs of [".docs", "docs.", "site/.hidden"]) {
      expect(() => withFolderNames(official(), { docs, layouts: "gitpagelayouts" }), docs).toThrow(expect.objectContaining({ problem: "invalidFolder" }));
    }
    // A name that is accepted is one every file can be written under.
    expect(() => encode(exportedFiles(withFolderNames(official(), { docs: "site/docs-v2", layouts: "gitpagelayouts" })))).not.toThrow();
  });

  it("is read as the standard one when a project file names it", () => {
    expect(folderNames({ ...official(), [PROJECT_FILE]: JSON.stringify({ gitpagedocs: ".docs" }) })).toEqual({ docs: "gitpagedocs", layouts: "gitpagelayouts" });
  });
});
