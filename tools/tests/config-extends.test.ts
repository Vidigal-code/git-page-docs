import { describe, expect, it } from "vitest";
import {
  ConfigModuleError,
  EXTENDS_KEY,
  mergeConfigParts,
  parseConfigPart,
  resolveConfigExtends,
} from "../src/config-format";

/** A reader over files kept in memory, which remembers what was asked. */
function filesOf(files: Record<string, string>) {
  const asked: string[] = [];
  const readText = async (path: string) => {
    asked.push(path);
    return files[path] ?? null;
  };
  return { readText, asked };
}

const SITE = { site: { name: "Docs", aiChatAutoLockSeconds: 10, languages: ["pt", "en"], docsVersion: "0.0.58" } };

describe("parseConfigPart", () => {
  it.each([
    ["part.json", JSON.stringify(SITE)],
    ["part.js", `export default ${JSON.stringify(SITE)};`],
    ["part.mjs", `const part = ${JSON.stringify(SITE)};\nexport default part;`],
    ["part.ts", `export default { site: { name: "Docs", aiChatAutoLockSeconds: 10, languages: ["pt", "en"], docsVersion: "0.0.58" } };`],
    [
      "part.xml",
      `<?xml version="1.0"?>\n<config>\n  <site>\n    <name>Docs</name>\n    <aiChatAutoLockSeconds>10</aiChatAutoLockSeconds>\n    <languages><item>pt</item><item>en</item></languages>\n    <docsVersion>0.0.58</docsVersion>\n  </site>\n</config>`,
    ],
    [
      "part.txt",
      `# the site\nsite.name = Docs\nsite.aiChatAutoLockSeconds = 10\n\nsite.languages = ["pt", "en"]\nsite.docsVersion = 0.0.58\n`,
    ],
  ])("reads %s into the same keys", (fileName, text) => {
    expect(parseConfigPart(text, fileName)).toEqual(SITE);
  });

  it("reads the values of an .xml part by what they look like, unless the element says its type", () => {
    const part = parseConfigPart(
      `<config>
        <enabled>true</enabled>
        <nothing>null</nothing>
        <ratio>-1.5</ratio>
        <code type="string">10</code>
        <title>  Git Page Docs  </title>
        <empty/>
        <none type="list"/>
        <blank type="object"/>
        <route id="7" path="a.md"><title>A</title></route>
        <routes><item><id>1</id></item><item><id>2</id></item></routes>
      </config>`,
      "part.xml",
    );
    expect(part).toEqual({
      enabled: true,
      nothing: null,
      ratio: -1.5,
      code: "10",
      title: "Git Page Docs",
      empty: "",
      none: [],
      blank: {},
      route: { id: 7, path: "a.md", title: "A" },
      routes: [{ id: 1 }, { id: 2 }],
    });
  });

  it.each([
    ["<config><a>1</a><a>2</a></config>", /"a" is repeated.*<item>/],
    ["<config><list><item>1</item><other>2</other></list></config>", /"list" mixes <item>/],
    ['<config><a type="date">x</a></config>', /type "date"/],
    ['<config><a type="list">x</a></config>', /"a" is a list/],
    ["<config>loose text<a>1</a></config>", /text beside elements/],
    ["<config><__proto__><a>1</a></__proto__></config>", /"__proto__" is not accepted/],
  ])("refuses the .xml part %s", (text, message) => {
    expect(() => parseConfigPart(text, "part.xml")).toThrow(message);
    expect(() => parseConfigPart(text, "part.xml")).toThrow(ConfigModuleError);
  });

  it("reads each line of a .txt part as a path and a value", () => {
    const part = parseConfigPart(
      [
        "﻿# comment",
        "  ; another comment",
        'site.title = "  kept as typed  "',
        "site.name=Git Page Docs = the docs",
        "site.port = 3100",
        'site.code = "3100"',
        "site.dark = false",
        'routesMd = [{ "id": 1 }]',
        "site.empty =",
        "",
      ].join("\r\n"),
      "part.txt",
    );
    expect(part).toEqual({
      site: { title: "  kept as typed  ", name: "Git Page Docs = the docs", port: 3100, code: "3100", dark: false, empty: "" },
      routesMd: [{ id: 1 }],
    });
  });

  it.each([
    ["site.name", /line 1: expected "key = value"/],
    [" = 1", /line 1: expected "key = value"/],
    ["a..b = 1", /line 1: "a..b" is not a key/],
    ["a = 1\na.b = 2", /line 2: "a" already holds a value/],
    ["a.b = 1\na = 2", /line 2: "a" already holds other keys/],
    ["a = 1\na = 2", /line 2: "a" is repeated/],
    ["__proto__.polluted = 1", /"__proto__" is not accepted/],
  ])("refuses the .txt part %j", (text, message) => {
    expect(() => parseConfigPart(text, "part.txt")).toThrow(message);
  });

  it.each([
    ["part.yaml", "a: 1", /part\.yaml.*\.json, \.xml, \.js, \.mjs, \.ts, \.txt or \.ini/],
    ["part.json", "[1, 2]", /part\.json must hold keys/],
    ["part.json", "{", /JSON/i],
    ["part.js", "module.exports = {}", /export default/],
  ])("refuses %s holding %j", (fileName, text, message) => {
    expect(() => parseConfigPart(text, fileName)).toThrow(message);
  });
});

describe("mergeConfigParts", () => {
  it("joins objects key by key, joins lists and lets the later value win", () => {
    const merged = mergeConfigParts(
      { site: { name: "A", theme: { mode: "dark", id: "x" } }, routesMd: [{ id: 1 }], kept: 1 },
      { site: { name: "B", theme: { id: "y" } }, routesMd: [{ id: 2 }], added: null },
    );
    expect(merged).toEqual({ site: { name: "B", theme: { mode: "dark", id: "y" } }, routesMd: [{ id: 1 }, { id: 2 }], kept: 1, added: null });
  });

  it("changes neither side and cannot reach the prototype of objects", () => {
    const base = { site: { name: "A" }, list: [1] };
    const extension = JSON.parse('{ "__proto__": { "polluted": true }, "constructor": { "x": 1 }, "site": { "b": 1 }, "list": [2] }') as Record<string, unknown>;
    const merged = mergeConfigParts(base, extension) as Record<string, unknown>;
    expect(base).toEqual({ site: { name: "A" }, list: [1] });
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    expect(Object.keys(merged)).toEqual(["site", "list"]);
  });

  it("replaces a value of another kind", () => {
    expect(mergeConfigParts({ a: [1], b: { c: 1 }, d: 1 }, { a: { x: 1 }, b: [2], d: undefined })).toEqual({ a: { x: 1 }, b: [2], d: 1 });
  });
});

describe("resolveConfigExtends", () => {
  it("leaves a configuration without extends as it is and reads nothing", async () => {
    const { readText, asked } = filesOf({});
    const config = { site: { name: "A" } };
    await expect(resolveConfigExtends(config, "gitpagedocs/config.json", readText)).resolves.toEqual({ config, files: [] });
    await expect(resolveConfigExtends(null, "gitpagedocs/config.json", readText)).resolves.toEqual({ config: null, files: [] });
    expect(asked).toEqual([]);
  });

  it("joins the parts in the order they are named, in any format, and lets the file itself win", async () => {
    const { readText } = filesOf({
      "gitpagedocs/config/site.json": JSON.stringify({ site: { name: "From the part", docsVersion: "0.0.1" }, routesMd: [{ id: 1 }] }),
      "gitpagedocs/config/more.xml": "<config><site><docsVersion>0.0.58</docsVersion></site><routesMd><item><id>2</id></item></routesMd></config>",
      "gitpagedocs/config/labels.txt": "site.footer = Made here",
      "gitpagedocs/config/routes.ts": "export default { routesMd: [{ id: 3 }] };",
    });
    const resolved = await resolveConfigExtends(
      { [EXTENDS_KEY]: ["config/site.json", "./config/more.xml", "config/labels.txt", "config/routes.ts"], site: { name: "Own" }, routesMd: [{ id: 4 }] },
      "gitpagedocs/config.json",
      readText,
    );
    expect(resolved.config).toEqual({
      site: { name: "Own", docsVersion: "0.0.58", footer: "Made here" },
      routesMd: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }],
    });
    expect(resolved.files).toEqual(["gitpagedocs/config/site.json", "gitpagedocs/config/more.xml", "gitpagedocs/config/labels.txt", "gitpagedocs/config/routes.ts"]);
  });

  it("accepts one path instead of a list, and a part that extends others from its own folder", async () => {
    const { readText } = filesOf({
      "langs/en/all.json": JSON.stringify({ extends: ["menu/a.json", "menu/b.json"], langmenu: { c: "C" } }),
      "langs/en/menu/a.json": JSON.stringify({ langmenu: { a: "A", c: "from a" } }),
      "langs/en/menu/b.json": JSON.stringify({ langmenu: { b: "B" } }),
    });
    const resolved = await resolveConfigExtends({ extends: "en/all.json" }, "langs/en.json", readText);
    expect(resolved.config).toEqual({ langmenu: { a: "A", c: "C", b: "B" } });
    expect(resolved.files).toEqual(["langs/en/menu/a.json", "langs/en/menu/b.json", "langs/en/all.json"]);
  });

  it("reads the parts of one file at the same time and keeps their order", async () => {
    const order: string[] = [];
    const readText = async (path: string) => {
      order.push(path);
      await new Promise((resolve) => setTimeout(resolve, path.endsWith("slow.json") ? 30 : 0));
      return JSON.stringify({ list: [path] });
    };
    const resolved = await resolveConfigExtends({ extends: ["slow.json", "fast.json"] }, "config.json", readText);
    expect(order).toEqual(["slow.json", "fast.json"]);
    expect(resolved.config).toEqual({ list: ["slow.json", "fast.json"] });
  });

  it.each([
    [{ extends: ["missing.json"] }, /"missing\.json", named in "extends" of config\.json, could not be read/],
    [{ extends: ["../outside.json"] }, /"\.\.\/outside\.json".*inside the folder of config\.json/],
    [{ extends: ["/etc/passwd.json"] }, /inside the folder/],
    [{ extends: ["https://example.com/a.json"] }, /inside the folder/],
    [{ extends: [""] }, /inside the folder/],
    [{ extends: [1] }, /"extends" of config\.json must be a path or a list of paths/],
    [{ extends: { a: 1 } }, /must be a path or a list of paths/],
    [{ extends: ["broken.json"] }, /broken\.json: /],
    [{ extends: ["list.json"] }, /list\.json must hold keys/],
    [{ extends: ["notes.md"] }, /notes\.md/],
  ])("tells what is wrong with %j", async (config, message) => {
    const { readText } = filesOf({ "broken.json": "{", "list.json": "[]", "notes.md": "# notes" });
    await expect(resolveConfigExtends(config, "config.json", readText)).rejects.toThrow(message);
    await expect(resolveConfigExtends(config, "config.json", readText)).rejects.toBeInstanceOf(ConfigModuleError);
  });

  it("refuses a file that ends up extending itself", async () => {
    const { readText } = filesOf({
      "a.json": JSON.stringify({ extends: "b.json" }),
      "b.json": JSON.stringify({ extends: "config.json" }),
      "config.json": JSON.stringify({ extends: "a.json" }),
    });
    await expect(resolveConfigExtends({ extends: "a.json" }, "config.json", readText)).rejects.toThrow(/config\.json extends itself \(config\.json → a\.json → b\.json → config\.json\)/);
  });

  it("reads a shared part once per resolution and gives each branch independent values", async () => {
    const parts = {
      "a.json": JSON.stringify({ extends: "shared.json", a: 1 }),
      "b.json": JSON.stringify({ extends: "shared.json", b: 1 }),
      "shared.json": JSON.stringify({ shared: [{ id: 1 }] }),
    };
    const { readText, asked } = filesOf(parts);
    const root: { extends: string[]; shared: { id: number }[] } = { extends: ["a.json", "b.json"], shared: [] };
    const { config, files } = await resolveConfigExtends(root, "config.json", readText);
    expect(asked).toEqual(["a.json", "b.json", "shared.json"]);
    expect(files).toEqual(["shared.json", "a.json", "shared.json", "b.json"]);
    expect(config).toEqual({ shared: [{ id: 1 }, { id: 1 }], a: 1, b: 1 });
    config.shared[0].id = 2;
    expect(config.shared[1].id).toBe(1);

    parts["shared.json"] = JSON.stringify({ shared: [{ id: 3 }] });
    const refreshed = await resolveConfigExtends(root, "config.json", readText);
    expect(refreshed.config.shared).toEqual([{ id: 3 }, { id: 3 }]);
  });

  it("stops at the limits of depth and of files", async () => {
    const chain: Record<string, string> = {};
    for (let level = 1; level <= 6; level += 1) chain[`p${level}.json`] = JSON.stringify({ extends: `p${level + 1}.json` });
    await expect(resolveConfigExtends({ extends: "p1.json" }, "config.json", filesOf(chain).readText)).rejects.toThrow(/more than 4 levels/);

    const many = Array.from({ length: 129 }, (_, index) => `p${index}.json`);
    const wide = Object.fromEntries(many.map((name) => [name, "{}"]));
    await expect(resolveConfigExtends({ extends: many }, "config.json", filesOf(wide).readText)).rejects.toThrow(/more than 128 files/);
  });

  it("joins as many files and levels as the caller allows, for a tool that reads its own files", async () => {
    const many = Array.from({ length: 129 }, (_, index) => `p${index}.json`);
    const wide = Object.fromEntries(many.map((name, index) => [name, JSON.stringify({ items: [index] })]));
    const { config, files } = await resolveConfigExtends<{ extends?: string[]; items?: number[] }>({ extends: many }, "config.json", filesOf(wide).readText, { maxFiles: 200 });
    expect(config.items).toHaveLength(129);
    expect(files).toHaveLength(129);
    await expect(resolveConfigExtends({ extends: many }, "config.json", filesOf(wide).readText, { maxFiles: 100 })).rejects.toThrow(/more than 100 files/);
  });
});

describe("a file that extends names in a way of the caller's", () => {
  it("keeps caller-provided readers distinct when their paths match a shared text file", async () => {
    const path = "shared.json";
    const { readText, asked } = filesOf({ [path]: '{"items":["file"]}' });
    const { config } = await resolveConfigExtends({ extends: [path, "first", "second", path] }, "config.json", readText, {
      locatePart: (name) => name === path ? undefined : { path, read: async () => ({ items: [name] }) },
    });
    expect(config).toEqual({ items: ["file", "first", "second", "file"] });
    expect(asked).toEqual([path]);
  });

  it("is found where the caller says, even outside the folder, and read like any other file", async () => {
    const { readText, asked } = filesOf({ "shared/brand.txt": "site.name = Docs", "docs/local.json": '{"site":{"footer":"Made here"}}' });

    const { config, files } = await resolveConfigExtends({ extends: ["brand", "local.json"], site: { theme: "dark" } }, "docs/config.json", readText, {
      locatePart: (name) => (name === "brand" ? { path: "shared/brand.txt" } : undefined),
    });

    expect(config).toEqual({ site: { name: "Docs", footer: "Made here", theme: "dark" } });
    expect(files).toEqual(["shared/brand.txt", "docs/local.json"]);
    expect(asked).toEqual(["shared/brand.txt", "docs/local.json"]);
  });

  it("holds what the caller read itself, and may name other files in turn", async () => {
    const { readText, asked } = filesOf({ "shared/colors.json": '{"site":{"color":"teal"}}' });
    const namedBy: string[] = [];

    const { config, files } = await resolveConfigExtends({ extends: "base", site: { theme: "dark" } }, "docs/config.json", readText, {
      locatePart: (name, file) => {
        namedBy.push(`${name} in ${file}`);
        return name === "base" ? { path: "shared/base.custom", read: async () => ({ extends: "colors.json", site: { name: "Docs" } }) } : undefined;
      },
    });

    expect(config).toEqual({ site: { color: "teal", name: "Docs", theme: "dark" } });
    expect(files).toEqual(["shared/colors.json", "shared/base.custom"]);
    expect(asked).toEqual(["shared/colors.json"]);
    expect(namedBy).toEqual(["base in docs/config.json", "colors.json in shared/base.custom"]);
  });

  it("names the file the caller could not read, or that holds no keys", async () => {
    const { readText } = filesOf({});
    const join = (read: () => Promise<unknown>) => resolveConfigExtends({ extends: "base" }, "docs/config.json", readText, { locatePart: () => ({ path: "shared/base.custom", read }) });

    await expect(join(async () => null)).rejects.toThrow(new ConfigModuleError('"shared/base.custom", named in "extends" of docs/config.json, could not be read'));
    await expect(join(async () => ["a"])).rejects.toThrow(new ConfigModuleError("shared/base.custom must hold keys, not a list or a single value"));
    await expect(join(async () => { throw new ConfigModuleError("unexpected element <x>"); })).rejects.toThrow(new ConfigModuleError("shared/base.custom: unexpected element <x>"));
    await expect(join(async () => { throw new TypeError("not about the file"); })).rejects.toThrow(TypeError);
  });

  it("refuses a file that leads back to itself through a name, and counts it in the limits", async () => {
    const { readText } = filesOf({});
    const parts: Record<string, unknown> = { a: { extends: "b" }, b: { extends: "a" } };
    const locatePart = (name: string) => ({ path: `named/${name}`, read: async () => parts[name] });

    await expect(resolveConfigExtends({ extends: "a" }, "docs/config.json", readText, { locatePart })).rejects.toThrow("named/a extends itself (named/a → named/b → named/a)");
    await expect(resolveConfigExtends({ extends: ["a", "a"] }, "docs/config.json", readText, { locatePart: (name) => ({ path: `named/${name}`, read: async () => ({}) }), maxFiles: 1 }))
      .rejects.toThrow('docs/config.json names more than 1 files in "extends"');
  });
});
