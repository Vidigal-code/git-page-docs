import { expect, it } from "vitest";
import { archive } from "@/page-slices/create-docs/model/archives";
import { addContainer, removeContainer } from "@/page-slices/create-docs/model/containers";
import { encode, mergeFiles, readFiles } from "@/page-slices/create-docs/model/files";
import { withMovedItem } from "@/page-slices/create-docs/model/form";
import { readPart, writePart } from "@/page-slices/create-docs/model/parts";
import { root, type Project } from "@/page-slices/create-docs/model/project";

/** A Markdown page added in English, as the studio adds one. */
const addPage = (files: Project, title: string): Project => addContainer(files, { type: "md", title, languages: ["en"] }).files;

it("registers a new Markdown file in the version routes and menus", () => {
  const path = "gitpagedocs/docs/versions/0.0.60/config.json";
  const result = addPage({ [path]: "{}" }, "Intro");
  const config = JSON.parse(String(result[path]));
  const file = "gitpagedocs/docs/versions/0.0.60/en/md/intro.md";
  expect(result[file]).toBe("# Intro\n");
  expect(config.routesMd[0].path.en).toBe(file);
  expect(config.menusHeaderMd[0].en.pathClick).toBe(file);
});

it("round trips binary assets, empty files and UTF-8 text through ZIP", async () => {
  const files = {
    "gitpagedocs/icon.png": new Uint8Array([0, 255, 23]),
    "gitpagedocs/intro.md": "Início",
    "gitpagedocs/empty.md": "",
  };
  const file = new File([archive(encode(files), "zip")], "project.zip");
  expect(await readFiles([file])).toEqual(files);
});

it("rejects traversal before folder export", () => {
  expect(() => encode({ "gitpagedocs/../outside.md": "" })).toThrow("Invalid file path");
});

it("preserves relative folders when importing Markdown with local assets", () => {
  const base = "gitpagedocs/docs/versions/current/";
  const result = mergeFiles({ [base + "config.json"]: "{}" }, {
    "guide/README.md": "![Logo](logo.png)",
    "guide/logo.png": new Uint8Array([5]),
    "reference/README.md": "# Reference",
  }, "pt");
  expect(result[base + "pt/md/guide/logo.png"]).toEqual(new Uint8Array([5]));
  expect(result[base + "pt/md/reference/README.md"]).toBe("# Reference");
});

it("reorders the active version and protects page compositions", () => {
  const key = "gitpagedocs/docs/versions/current/config.json";
  const files = {
    [root]: JSON.stringify({ versionControl: { versions: [{ path: key }] } }),
    "gitpagedocs/docs/versions/old/config.json": "{}",
    [key]: JSON.stringify({ pages: [{ id: 10, blocks: [{ type: "md", routeId: 1 }] }] }),
  };
  const next = addPage(addPage(files, "One"), "Two");
  const one = "gitpagedocs/docs/versions/current/en/md/one.md";
  const two = "gitpagedocs/docs/versions/current/en/md/two.md";
  const menu = readPart(next, { kind: "menu" });
  const moved = writePart(next, { kind: "menu" }, { ...menu, value: withMovedItem(menu.value ?? null, ["menusHeaderMd"], { from: 1, to: 0 }) });
  expect(JSON.parse(String(moved[key])).menusHeaderMd[0].en.pathClick).toBe(two);
  expect(() => removeContainer(moved, { type: "md", id: 1 })).toThrow("#10");
  expect(removeContainer(moved, { type: "md", id: 2 })[two]).toBeUndefined();
});

it("keeps new pages distinct from composite pages in the live documentation", () => {
  const key = "gitpagedocs/docs/versions/current/config.json";
  const files = { [key]: JSON.stringify({ pages: [{ id: 1 }] }) };
  const next = addPage(files, "New");
  expect(JSON.parse(String(next[key])).routesMd[0].id).toBe(2);
});
