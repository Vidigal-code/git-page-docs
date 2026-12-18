import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error .mjs module without type declarations
import { expandLayout, hexToRgba, readLayoutsConfig, resolveRule, writeExpandedTemplates } from "../layouts-config.mjs";

// @ts-expect-error .mjs module without type declarations
import { LAYOUTS_SOURCE_DIRNAME, joinLayoutsSource } from "../layouts-source.mjs";

const LAYOUTS_ROOT = path.resolve(__dirname, "../../gitpagelayouts");
/** No source file grows past this: the reason the catalog is kept in several files. */
const MAX_SOURCE_FILE_BYTES = 16 * 1024;

describe("gitpagelayouts source files", () => {
  const sourceDir = path.join(LAYOUTS_ROOT, LAYOUTS_SOURCE_DIRNAME);
  const readSource = (file: string) => JSON.parse(fs.readFileSync(path.join(sourceDir, file), "utf8"));
  const named: string[] = readSource("config.json").extends;

  it("join to exactly the committed index (run `pnpm run layouts:sync` after editing the source)", async () => {
    const committed = fs.readFileSync(path.join(LAYOUTS_ROOT, "config.json"), "utf8").replace(/\r\n/g, "\n");
    expect(`${JSON.stringify(await joinLayoutsSource(LAYOUTS_ROOT), null, 2)}\n`).toBe(committed);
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
      expect(`${JSON.stringify(expandLayout(base, layout), null, 2)}\n`, layout.id).toBe(committed.replace(/\r\n/g, "\n"));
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
    const matrix = expandLayout(base, layouts.find((l: { id: string }) => l.id === "matrix-dark"));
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
