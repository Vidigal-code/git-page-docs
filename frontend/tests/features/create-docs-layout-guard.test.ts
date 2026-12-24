import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MODERN_STYLE_FIELDS } from "@/entities/docs";
import type { FieldPath } from "@/page-slices/create-docs/model/form";
import { layoutProblems, layoutRange } from "@/page-slices/create-docs/model/layout-guard";
import type { JsonValue } from "@/page-slices/create-docs/model/project";

const readJson = (path: string): JsonValue => JSON.parse(readFileSync(path, "utf8")) as JsonValue;
const jsonFilesOf = (folder: string): string[] => readdirSync(folder, { recursive: true, encoding: "utf8" })
  .filter(path => path.endsWith(".json")).map(path => join(folder, path));
const problemsOf = (value: JsonValue): string[] => layoutProblems(value).map(({ path, detail }) => `${path.join(".")}: ${detail}`);

describe("what would break the layout of a page", () => {
  it.each([
    "position: fixed; top: 0", "position:absolute", "float: right", "margin-left: -40px", "margin: 0 -2rem", "width: 1200px", "min-width: 900px", "white-space: nowrap",
    "transform: translateX(50%)", "z-index: 99", "height: 10px", "font-size: 400px", "padding: 0 600px", "width: 140%", "width: 100vw", "inset: 0", "letter-spacing: 90px",
    "letter-spacing: -4px", "font: 700 300px/1.2 sans-serif", "line-height: 12", "line-height: 400px", "line-height: 0.2",
    "min-width: max-content", "width: -moz-max-content", "width: 40cm", "width: 400mm", "width: 1e4px", "width: 1.5E3px", "width: 200vi", "width: 300cqmin", "font-size: 40pc", "width: 5000foo",
  ])("is a style that takes a text out of its place or out of the page: %s", (declaration) => {
    expect(layoutProblems({ titleCss: `color: red; ${declaration}` })).toHaveLength(declaration.includes("top") ? 2 : 1);
    expect(problemsOf({ cards: [{ darkCss: declaration }] })[0]).toMatch(/^cards\.0\.darkCss: /);
  });

  it.each([
    "color: red; font-weight: 700; font-style: italic; text-decoration: underline", "font-size: clamp(1.5rem, 4vw, 3rem)", "margin: 0 auto; max-width: 640px", "padding: 8px 16px",
    "background: linear-gradient(90deg, #f00, #00f); border-radius: 999px", "letter-spacing: -0.02em; line-height: 1.4; text-transform: uppercase", "width: 100%", "width: min(600px, 100%)",
    "border: 2px solid var(--primary); box-shadow: 0 10px 40px rgb(0 0 0 / 0.3)", "--own: 4000px", "", "display: block; opacity: 0.8", "text-align: center",
    "font: 700 2rem/1.2 'Segoe UI', sans-serif", "line-height: normal; font-weight: 900", "line-height: 28px",
    "width: 5cm", "width: 1e2px", "width: 2in", "width: fit-content", "max-width: 100svw", "font-size: 1.2rem",
  ])("is not a style that stays in its place: %s", (css) => {
    expect(problemsOf({ titleCss: css, descriptionCss: css })).toEqual([]);
  });

  it("is a measure too small to be seen or too large for its place", () => {
    expect(problemsOf({ marginTop: "-20px", marginBottom: "5000px" })).toEqual(["marginTop: -20px", "marginBottom: 5000px"]);
    expect(problemsOf({ containerActions: { iconSize: "400px" }, backToTop: { iconSize: "2px" } })).toEqual(["containerActions.iconSize: 400px", "backToTop.iconSize: 2px"]);
    expect(problemsOf({ icons: { themeSelector: { size: "300px", imgWidth: 900 } } })).toEqual(["icons.themeSelector.size: 300px", "icons.themeSelector.imgWidth: 900"]);
    expect(problemsOf({ containerMode: { modern: { menu: { width: "3000px" }, page: { contentPadding: "0 900px" }, header: { borderWidth: "80px" } } } })).toHaveLength(3);
    expect(problemsOf({ container: 90_000, columns: 40, pageSize: 1 })).toEqual(["container: 90000", "columns: 40"]);
    expect(problemsOf({ components: { header: { height: "900px" }, card: { padding: "24px" } }, typography: { fontSize: { base: "9rem" } } })).toEqual(["components.header.height: 900px", "typography.fontSize.base: 9rem"]);
    // A formula is read by the measures it is made of.
    expect(problemsOf({ containerMode: { modern: { heading: { h1Size: "clamp(2rem, 1.4rem + 2.4vw, 60rem)" } } } })).toHaveLength(1);
  });

  it("is no measure in its place, whatever the unit, nor one that says nothing", () => {
    expect(problemsOf({ marginTop: "", marginBottom: "2rem", iconSize: "1.2rem", container: "full", tocScrollMaxHeightDesktop: "min(65vh, 400px)" })).toEqual([]);
    expect(problemsOf({ containerMode: { modern: { page: { contentPadding: "24px 18px 80px", contentMaxWidth: "min(95%, 1400px)" }, heading: { h1Size: "clamp(2rem, 1.4rem + 2.4vw, 3rem)" } } } })).toEqual([]);
    expect(problemsOf({ marginTop: "var(--space)" })).toEqual([]);
  });

  it("is any measure of the Modern look that goes past its place, whichever it is", () => {
    const measures = Object.entries(MODERN_STYLE_FIELDS).flatMap(([group, fields]) => Object.entries(fields).filter(([, kind]) => kind === "length" || kind === "lengths" || kind === "blur").map(([name]) => [group, name]));
    expect(measures.length).toBeGreaterThan(40);
    // The corners of what holds little are as round as they are asked to be.
    const round = measures.filter(([group, name]) => layoutProblems({ containerMode: { modern: { [group]: { [name]: "9999px" } } } }).length === 0);
    expect(round.map(place => place.join("."))).toEqual(["control.radius", "menu.itemRadius", "breadcrumb.itemRadius", "navigation.radius"]);
    expect(problemsOf({ containerMode: { modern: { page: { lineHeight: 9 } } } })).toEqual(["containerMode.modern.page.lineHeight: 9"]);
    expect(problemsOf({ containerMode: { modern: { page: { lineHeight: 1 } } } })).toHaveLength(1);
    expect(problemsOf({ containerMode: { modern: { page: { lineHeight: 1.65 } } } })).toEqual([]);
  });

  it.each([
    ["components.card.padding", "0", 1], ["components.card.padding", "24px 4px", 1], ["components.card.padding", "8px", 0], ["components.header.height", "130px", 1], ["components.footer.height", "220px", 1],
    ["modern.header.padding", "40px 18px", 1], ["modern.header.padding", "24px 60px", 0], ["modern.menu.itemPadding", "8px 48px", 1], ["modern.menu.itemPadding", "0.375rem 0.75rem", 0],
    ["modern.breadcrumb.itemPadding", "48px 8px", 1], ["modern.table.cellPadding", "0.75rem", 0], ["modern.page.contentPadding", "24px 18px 100px", 0], ["modern.container.padding", "100px 24px", 1],
    ["modern.control.borderWidth", "6px", 1], ["modern.control.borderWidth", "3px", 0], ["modern.quote.borderWidth", "8px", 0], ["modern.page.contentMaxWidth", "500px", 1], ["modern.page.contentMaxWidth", "720px", 0],
    ["typography.fontSize.base", "3rem", 1], ["typography.fontSize.xlarge", "3rem", 0], ["typography.fontSize.small", "30px", 1],
  ])("keeps each part of the page as large as it can be there: %s %s", (place, value, count) => {
    const said = place.split(".").reduceRight<JsonValue>((inside, step) => ({ [step]: inside }), value);
    expect(problemsOf(said)).toHaveLength(count);
  });

  it("says what each is kept between, in the unit it is written in", () => {
    expect(layoutProblems({ iconSize: "9rem" })[0].limits).toEqual({ min: "0.75rem", max: "1.75rem" });
    expect(layoutProblems({ marginTop: "900px" })[0].limits).toEqual({ min: "0px", max: "120px" });
    expect(layoutProblems({ columns: 9 })[0].limits).toEqual({ min: "1", max: "4" });
    expect(layoutProblems({ titleCss: "float: left" })[0].limits).toBeUndefined();
  });

  it("is nothing the official documentation says, nor any official theme", () => {
    const files = [...jsonFilesOf("gitpagedocs"), ...jsonFilesOf("gitpagelayouts/templates")];
    expect(files.length).toBeGreaterThan(250);
    const found = files.flatMap(path => problemsOf(readJson(path)).map(problem => `${path} ${problem}`));
    expect(found.slice(0, 12)).toEqual([]);
  });
});

describe("what a number or a measure is moved between", () => {
  const range = (path: FieldPath, value: JsonValue) => layoutRange(path, value);

  it("is what keeps the layout, in the unit it is written in", () => {
    expect(range(["actions", "iconSize"], "20px")).toEqual({ min: 12, max: 28, step: 1 });
    expect(range(["actions", "iconSize"], "1.2rem")).toEqual({ min: 0.75, max: 1.75, step: 0.025 });
    expect(range(["marginTop"], "0px")).toEqual({ min: 0, max: 120, step: 1 });
    expect(range(["containerMode", "modern", "menu", "width"], "300px")).toEqual({ min: 200, max: 480, step: 1 });
    expect(range(["items", 0, "columns"], 3)).toEqual({ min: 1, max: 4, step: 1 });
    expect(range(["backToTop", "minPageHeightViewports"], 3)).toEqual({ min: 1.5, max: 10, step: 0.5 });
  });

  it("is nothing for what is a formula, several measures, or has no limits", () => {
    expect(range(["containerMode", "modern", "page", "contentPadding"], "24px 18px")).toBeNull();
    expect(range(["containerMode", "modern", "heading", "h1Size"], "clamp(1rem, 2vw, 3rem)")).toBeNull();
    expect(range(["id"], 3)).toBeNull();
    expect(range(["marginTop"], "")).toBeNull();
  });
});
