import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readOfficialProject } from "@/page-slices/create-docs/server";
import { folder, root } from "@/page-slices/create-docs/model/project";

const NEWEST = `${folder}7.1.0/`;
const OLDER = `${folder}0.0.1/`;
const PDF = new Uint8Array([37, 80, 68, 70, 0, 255]);
const VERSIONS = [{ id: "7.1.0", path: `${NEWEST}config.json`, sourceViewer: true }, { id: "0.0.1", path: `${OLDER}config.json` }];

describe("the official documentation the studio starts with", () => {
  let base: string;
  const write = (path: string, body: string | Uint8Array): void => {
    mkdirSync(dirname(join(base, path)), { recursive: true });
    writeFileSync(join(base, path), body);
  };
  const configure = (config: unknown): void => write(root, JSON.stringify(config));

  beforeEach(() => {
    base = mkdtempSync(join(tmpdir(), "studio-official-"));
    configure({
      site: { name: "Official", defaultLanguage: "en", layoutsConfigPathOfficial: true, layoutsConfigPathOfficialUrl: "https://example.com/layouts/config.json", layoutsConfigPath: "" },
      versionControl: { updateDateFormat: { en: "MM/dd/yyyy" }, versions: VERSIONS },
    });
    write("gitpagedocs/icon.svg", "<svg/>");
    write("gitpagedocs/langs/en.json", "{}");
    write(`${NEWEST}config.json`, "{}");
    write(`${NEWEST}en/md/guide.md`, "# Guide");
    write(`${NEWEST}en/pdfs/guide.pdf`, PDF);
    write(`${NEWEST}en/jsoncontext/contextjsondocs.json`, "{}");
    write(`${NEWEST}pt/jsoncontext/contextjsondocs.json`, "{}");
    write(`${OLDER}config.json`, "{}");
    write(`${OLDER}en/md/old.md`, "# Old");
  });

  afterEach(() => rmSync(base, { recursive: true, force: true }));

  it("holds the settings, the texts, the icon and every file of the version its list starts with, whatever that version is called", () => {
    const { files } = readOfficialProject(base);
    expect(Object.keys(files).sort()).toEqual([
      root, "gitpagedocs/icon.svg", "gitpagedocs/langs/en.json", `${NEWEST}config.json`, `${NEWEST}en/md/guide.md`, `${NEWEST}en/pdfs/guide.pdf`,
    ].sort());
    expect(files[`${NEWEST}en/md/guide.md`]).toBe("# Guide");
    expect(files[`${NEWEST}en/pdfs/guide.pdf`]).toEqual(PDF);
  });

  it("lists that version alone, as its configuration has it, and says where its site keeps the layouts", () => {
    const { files, layoutsSettings } = readOfficialProject(base);
    expect(JSON.parse(String(files[root])).versionControl).toEqual({ updateDateFormat: { en: "MM/dd/yyyy" }, versions: [VERSIONS[0]] });
    expect(layoutsSettings).toEqual({ layoutsConfigPathOfficial: true, layoutsConfigPathOfficialUrl: "https://example.com/layouts/config.json", layoutsConfigPath: "" });
  });

  it("starts with the version its site opens with, when the site names one", () => {
    configure({ site: { name: "Official", docsVersion: "0.0.1" }, versionControl: { versions: VERSIONS } });

    const { files } = readOfficialProject(base);
    expect(Object.keys(files).filter(path => path.startsWith(folder)).sort()).toEqual([`${OLDER}config.json`, `${OLDER}en/md/old.md`]);
    expect(JSON.parse(String(files[root])).versionControl.versions).toEqual([VERSIONS[1]]);
  });

  it("leaves out the JSON contexts, which the studio writes again when the documentation is exported", () => {
    const { files } = readOfficialProject(base);
    expect(Object.keys(files).filter(path => path.includes("jsoncontext"))).toEqual([]);
  });

  it.each([
    { said: "lists no version", config: { site: { name: "Official" }, versionControl: { versions: [] } } },
    { said: "says nothing of its versions", config: { site: { name: "Official" } } },
    { said: "names a version without the file of its settings", config: { versionControl: { versions: [{ id: "7.1.0" }] } } },
    { said: "keeps its version outside the folder of the versions", config: { versionControl: { versions: [{ id: "7.1.0", path: "../elsewhere/config.json" }] } } },
  ])("says that a documentation that $said has no version to start with", ({ config }) => {
    configure(config);
    expect(() => readOfficialProject(base)).toThrowError(expect.objectContaining({ problem: "missingVersion" }));
  });

  it("says that settings that are no JSON cannot be read", () => {
    write(root, "{ not json");
    expect(() => readOfficialProject(base)).toThrowError(expect.objectContaining({ problem: "invalidJson", detail: root }));
  });

  it("takes of the site only what says where the layouts are, each setting only as what it is", () => {
    configure({ site: { layoutsConfigPathOfficial: "yes", layoutsConfigPath: 5, layoutsConfigPathTemplates: "templates/", theme: "nord-dark" }, versionControl: { versions: VERSIONS } });
    expect(readOfficialProject(base).layoutsSettings).toEqual({ layoutsConfigPathTemplates: "templates/" });

    configure({ site: "Official", versionControl: { versions: VERSIONS } });
    expect(readOfficialProject(base).layoutsSettings).toEqual({});
  });
});
