import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error .mjs module without type declarations
import { expandLayout, hexToRgba, readLayoutsConfig, resolveRule, writeExpandedTemplates } from "../layouts-config.mjs";

// @ts-expect-error .mjs module without type declarations
import { LAYOUTS_SOURCE_DIRNAME, formatLayoutsIndex, joinLayoutsSource } from "../layouts-source.mjs";
// @ts-expect-error .mjs module without type declarations
import { writeAnimatedLayoutData } from "../animated-layout-data.mjs";

const LAYOUTS_ROOT = path.resolve(__dirname, "../../gitpagelayouts");

/** What a family file says of a layout, as far as these checks read it. */
interface SourceLayout {
  id: string;
  colors: Record<string, string>;
  overrides?: { backgroundEffects?: { layers?: Array<{ id: string; kind?: string }> } };
}
/** No source file grows past this: the reason the catalog is kept in several files. */
const MAX_SOURCE_FILE_BYTES = 16 * 1024;

describe("gitpagelayouts source files", () => {
  const sourceDir = path.join(LAYOUTS_ROOT, LAYOUTS_SOURCE_DIRNAME);
  const readSource = (file: string) => JSON.parse(fs.readFileSync(path.join(sourceDir, file), "utf8"));
  const named: string[] = readSource("config.json").extends;

  it("join to exactly the committed index (run `pnpm run layouts:sync` after editing the source)", async () => {
    const committed = fs.readFileSync(path.join(LAYOUTS_ROOT, "config.json"), "utf8").replace(/\r\n/g, "\n");
    expect(formatLayoutsIndex(await joinLayoutsSource(LAYOUTS_ROOT))).toBe(committed);
  });

  it("are all named in extends, and every named file exists", () => {
    const onDisk = fs.readdirSync(path.join(sourceDir, "layouts")).map((name) => `layouts/${name}`).sort();
    expect([...named].sort()).toEqual(["base.json", ...onDisk].sort());
  });

  it("hold one theme family each, in the file named after it", () => {
    for (const file of named.filter((name) => name.startsWith("layouts/"))) {
      const family = path.basename(file, ".json");
      const { layouts } = readSource(file) as { layouts: Array<{ id: string; supportsLightAndDarkModesReference?: string }> };
      expect(layouts.length, file).toBeGreaterThan(0);
      for (const layout of layouts) {
        const own = (layout.supportsLightAndDarkModesReference ?? layout.id.replace(/-(?:dark|light)$/, "")).replace(/-1$/, "");
        expect(own, `${layout.id} in ${file}`).toBe(family);
      }
    }
  });

  /** The layouts of each family file. */
  const families = (): Array<{ file: string; layouts: SourceLayout[] }> => named
    .filter((name) => name.startsWith("layouts/"))
    .map((file) => ({ file, layouts: (readSource(file) as { layouts: SourceLayout[] }).layouts }));

  it("describe each layer of a background once: a layout that extends another changes it, and does not describe it again", () => {
    for (const { file, layouts } of families()) {
      const described = layouts.flatMap((layout) => (layout.overrides?.backgroundEffects?.layers ?? []).filter((layer) => layer.kind !== undefined).map((layer) => layer.id));
      expect(described.filter((id, position) => described.indexOf(id) !== position), file).toEqual([]);
    }
  });

  it("name a color of the palette instead of writing it again in what a layout changes", () => {
    for (const { file, layouts } of families()) {
      for (const layout of layouts) {
        const written = JSON.stringify(layout.overrides?.backgroundEffects ?? {}).match(/#[0-9A-Fa-f]{6}\b/g) ?? [];
        expect(written.filter((color) => Object.values(layout.colors).includes(color)), `${layout.id} in ${file}`).toEqual([]);
      }
    }
  });

  it("stay small", () => {
    for (const file of ["config.json", ...named]) {
      expect(fs.statSync(path.join(sourceDir, file)).size, file).toBeLessThanOrEqual(MAX_SOURCE_FILE_BYTES);
    }
  });

  it("refuses a source without its first file", async () => {
    await expect(joinLayoutsSource(path.join(LAYOUTS_ROOT, "templates"))).rejects.toThrow(/was not found/);
  });
});

describe("gitpagelayouts configuration source", () => {
  const { base, layouts } = readLayoutsConfig(LAYOUTS_ROOT);

  it("expands to exactly the committed templates (run `pnpm run layouts:sync` after editing config.json)", () => {
    for (const layout of layouts) {
      const committed = fs.readFileSync(path.join(LAYOUTS_ROOT, "templates", `${layout.id}.json`), "utf8");
      expect(`${JSON.stringify(expandLayout(base, layout, layouts), null, 2)}\n`, layout.id).toBe(committed.replace(/\r\n/g, "\n"));
    }
  });

  it("keeps each layout definition free of presentation values the base already provides", () => {
    for (const layout of layouts) {
      expect(Object.keys(layout).sort(), layout.id).toEqual(
        expect.arrayContaining(["colors", "id", "mode", "name", "supportsLightAndDarkModes"]),
      );
      expect(layout).not.toHaveProperty("typography");
      expect(layout).not.toHaveProperty("components");
    }
    // Only the two duet layouts carry their own component design.
    expect(layouts.filter((l: { overrides?: { components?: object } }) => l.overrides?.components).map((l: { id: string }) => l.id).sort()).toEqual([
      "duet-dark",
      "duet-light",
    ]);
  });

  it("derives control colors from the palette", () => {
    const matrix = expandLayout(base, layouts.find((l: { id: string }) => l.id === "matrix-dark"), layouts);
    expect(matrix.components.select.backgroundColor).toBe(matrix.colors.cardBackground);
    expect(matrix.components.select.border).toBe(`1px solid ${matrix.colors.cardBorder}`);
    expect(matrix.components.button.hoverGlow).toBe(`0 0 0 3px ${hexToRgba(matrix.colors.primary, 0.18)}`);
    expect(matrix.components.checkbox.checkMarkColor).toBe(matrix.colors.background);
  });
});

describe("layout configuration helpers", () => {
  it("converts hex colors to rgba", () => {
    expect(hexToRgba("#22C55E", 0.7)).toBe("rgba(34, 197, 94, 0.7)");
    expect(hexToRgba("#fff", 1)).toBe("rgba(255, 255, 255, 1)");
  });

  it("resolves palette placeholders and rejects unknown tokens", () => {
    const colors = { primary: "#000000", cardBorder: "#111111" };
    expect(resolveRule("1px solid {cardBorder}", colors)).toBe("1px solid #111111");
    expect(resolveRule("0 0 0 4px {primary|0.18}", colors)).toBe("0 0 0 4px rgba(0, 0, 0, 0.18)");
    expect(() => resolveRule("{nope}", colors)).toThrow(/Unknown palette token/);
  });

  it("rejects a layout with an unknown mode", () => {
    expect(() => expandLayout({ shared: {}, modes: {} }, { id: "x", mode: "sepia", colors: {} })).toThrow(/unknown mode/);
  });
});

it("expands the single configuration without a versioned source directory", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "layout-config-"));
  try {
    fs.writeFileSync(path.join(root, "config.json"), JSON.stringify({
      base: { shared: { author: "Example", version: "1.0.0" }, modes: { dark: {} } },
      layouts: [{ id: "example", name: "Example", mode: "dark", colors: { primary: "#112233" } }],
      fallbackLayoutIds: ["example"],
    }));
    expect(writeExpandedTemplates(root)).toEqual(["example"]);
    const template = JSON.parse(fs.readFileSync(path.join(root, "templates/example.json"), "utf8"));
    expect(template).toMatchObject({ id: "example", name: "Example", author: "Example", mode: "dark", colors: { primary: "#112233" } });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

describe("a catalogue whose layouts extend each other", () => {
  const EFFECTS = {
    enabled: true,
    surface: "linear-gradient({cardBackground}, {background})",
    layers: [{ id: "tide-orbs-1", kind: "orbs", count: 4, colors: ["{primary}"], opacity: 0.24 }],
  };
  const INDEX = {
    base: { shared: { author: "Example", version: "1.0.0" }, modes: { dark: {}, light: {} } },
    layouts: [
      { id: "plain", name: "Plain", file: "templates/plain.json", mode: "dark", colors: { background: "#000000", primary: "#FFFFFF", cardBackground: "#111111" } },
      {
        id: "tide-dark", name: "Tide Dark", file: "templates/tide-dark.json", mode: "dark",
        colors: { background: "#001018", primary: "#22D3EE", cardBackground: "#06202B" },
        overrides: { backgroundEffects: EFFECTS },
      },
      {
        id: "tide-light", name: "Tide Light", file: "templates/tide-light.json", mode: "light",
        colors: { background: "#F0FBFF", primary: "#0E7490", cardBackground: "#FFFFFF" },
        extends: "tide-dark",
        overrides: { backgroundEffects: { layers: [{ id: "tide-orbs-1", opacity: 0.17 }] } },
      },
    ],
    fallbackLayoutIds: ["plain"],
  };
  const LIGHT_EFFECTS = {
    enabled: true,
    surface: "linear-gradient(#FFFFFF, #F0FBFF)",
    layers: [{ id: "tide-orbs-1", kind: "orbs", count: 4, colors: ["#0E7490"], opacity: 0.17 }],
  };

  function inFolder<Result>(run: (root: string) => Result): Result {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "layout-extends-"));
    try {
      fs.writeFileSync(path.join(root, "config.json"), JSON.stringify(INDEX));
      return run(root);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }

  it("writes the whole template of a layout that extends another", () => {
    inFolder((root) => {
      expect(writeExpandedTemplates(root)).toEqual(["plain", "tide-dark", "tide-light"]);

      const template = JSON.parse(fs.readFileSync(path.join(root, "templates/tide-light.json"), "utf8"));
      expect(template).toMatchObject({ id: "tide-light", mode: "light", backgroundEffects: LIGHT_EFFECTS });
      expect(template).not.toHaveProperty("extends");
    });
  });

  it("compiles for the CLI the background a layout takes from the one it extends, and none for a layout without one", () => {
    inFolder((root) => {
      const output = path.join(root, "animated-layouts.mjs");

      expect(writeAnimatedLayoutData(root, output)).toEqual(["tide-dark", "tide-light"]);

      const compiled = /const themes = (\[[\s\S]*?\n\]);/.exec(fs.readFileSync(output, "utf8"))?.[1] ?? "";
      const [, light] = JSON.parse(compiled) as Array<{ layout: object; colors: object; backgroundEffects: object }>;
      expect(light.layout).toEqual({ id: "tide-light", name: "Tide Light", file: "templates/tide-light.json", mode: "light" });
      expect(light.colors).toEqual(INDEX.layouts[2].colors);
      expect(light.backgroundEffects).toEqual(LIGHT_EFFECTS);
    });
  });
});

describe("the text of the layouts index", () => {
  it("keeps on one line a group or a list that fits, and gives a line to each value of one that does not", () => {
    const text = formatLayoutsIndex({
      layouts: [{ id: "tide", size: { min: 1, max: 4 }, colors: ["#22D3EE", "#A5B4FC"], empty: {}, none: [], preview: "x".repeat(120) }],
    });

    expect(text).toBe([
      "{",
      '  "layouts": [',
      "    {",
      '      "id": "tide",',
      '      "size": { "min": 1, "max": 4 },',
      '      "colors": ["#22D3EE", "#A5B4FC"],',
      '      "empty": {},',
      '      "none": [],',
      `      "preview": "${"x".repeat(120)}"`,
      "    }",
      "  ]",
      "}",
      "",
    ].join("\n"));
  });

  it("says the same as the index it was written from, whatever its texts hold", () => {
    const index = { layouts: [{ id: "a", preview: 'line\nbreak, "quotes" and { braces }', list: [[1, [2, 3]], { deep: { deeper: [true, null, 0.5] } }] }], fallbackLayoutIds: [] };

    expect(JSON.parse(formatLayoutsIndex(index))).toEqual(index);
  });

  it("leaves out a key whose value is not defined and writes null for one in a list, as JSON does", () => {
    const index = { layouts: [{ id: "a", extends: undefined, stops: [1, undefined] }], base: undefined };

    expect(formatLayoutsIndex(index)).toBe('{ "layouts": [{ "id": "a", "stops": [1, null] }] }\n');
    expect(JSON.parse(formatLayoutsIndex(index))).toEqual(JSON.parse(JSON.stringify(index)));
  });

  it("never writes a line longer than the width it is given, unless one value alone is longer", () => {
    const index = { layouts: Array.from({ length: 12 }, (_, position) => ({ id: `layout-${position}`, colors: { background: "#000000", primary: "#FFFFFF" }, layers: [{ id: "a", opacity: 0.1 }, { id: "b", opacity: 0.2 }] })) };

    const lines = formatLayoutsIndex(index).split("\n");

    expect(Math.max(...lines.map((line) => line.length))).toBeLessThanOrEqual(120);
    expect(lines.length).toBeLessThan(JSON.stringify(index, null, 2).split("\n").length / 2);
  });
});
