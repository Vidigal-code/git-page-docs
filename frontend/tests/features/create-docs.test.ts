import { expect, it } from "vitest";
import { addPage, root } from "@/page-slices/create-docs/project";
import { archive } from "@/page-slices/create-docs/archives";
import { encode, mergeFiles, readFiles } from "@/page-slices/create-docs/files";
import { movePage, removePage } from "@/page-slices/create-docs/pages";

it("registers a new Markdown file in the version routes and menus", () => {
  const path = "gitpagedocs/docs/versions/0.0.59/config.json";
  const result = addPage({ [path]: "{}" }, "Intro", "en");
  const config = JSON.parse(String(result[path]));
  const file = "gitpagedocs/docs/versions/0.0.59/en/md/intro.md";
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
  const next = addPage(addPage(files, "One", "en"), "Two", "en");
  const one = "gitpagedocs/docs/versions/current/en/md/one.md";
  const two = "gitpagedocs/docs/versions/current/en/md/two.md";
  const moved = movePage(next, two, one);
  expect(JSON.parse(String(moved[key])).menusHeaderMd[0].en.pathClick).toBe(two);
  expect(() => removePage(moved, one)).toThrow("page 10");
  expect(removePage(moved, two)[two]).toBeUndefined();
});
