import { describe, expect, it } from "vitest";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { CODE_EXAMPLE_LANGUAGES, CODE_EXAMPLES, codeConfigFileName, codeSourceFileName } from "../content/code-examples.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { CODE_ROUTE_METAS } from "../data/route-metas.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { buildVersionConfig } from "../builders/version-config-builder.mjs";
import { loadCodeDocument } from "../../frontend/src/entities/docs/lib/code/load-code-document";
import { CODE_LANGUAGES } from "../../frontend/src/entities/docs/model/types/code";

const SITE_LANGUAGES = ["en", "pt", "es"] as const;
const examples = CODE_EXAMPLES as Record<string, Record<string, string>>;

describe("code examples", () => {
  it("covers every programming language of the container", () => {
    expect(CODE_EXAMPLE_LANGUAGES).toEqual([...CODE_LANGUAGES]);
  });

  it.each(SITE_LANGUAGES.flatMap((site) => (CODE_EXAMPLE_LANGUAGES as string[]).map((language) => [site, language] as const)))(
    "%s: the %s example loads without problems and its steps end with the expected output",
    async (site, language) => {
      const folder = `docs/${site}`;
      const read = async (path: string) => examples[site][path.slice(folder.length + 1)] ?? null;

      const document = await loadCodeDocument(`${folder}/${codeConfigFileName(language)}`, read);

      expect(document.issues).toEqual([]);
      expect(document.language).toBe(language);
      expect(document.fileName).toBe(codeSourceFileName(language));
      expect(document.source).toBe(examples[site][codeSourceFileName(language)]);
      expect(document.output).toBe("6\n");
      expect(document.steps).toHaveLength(9);
      expect(document.steps.map((step) => step.output).join("")).toBe(document.output);
      expect(document.breakpoints).toEqual([document.steps.at(-1)?.line]);
      // Every step stops on a line that has code.
      const lines = document.source.split("\n");
      for (const step of document.steps) expect(lines[step.line - 1].trim(), `line ${step.line}`).not.toBe("");
      expect(document.steps.at(-1)?.variables).toEqual([{ name: "n", value: "3" }, { name: "total", value: "6" }]);
    },
  );

  it("registers one editable route and one menu entry per programming language, each with its files", () => {
    const config = buildVersionConfig("0.0.1", {}) as { routesCode: { id: number; editable: boolean; path: Record<string, string> }[]; menusHeaderCode: { id: number; en: { pathClick: string } }[]; hierarchyPage: Record<string, number> };

    expect(config.routesCode.map((route) => route.id)).toEqual(CODE_ROUTE_METAS.map((meta: { id: number }) => meta.id));
    expect(config.routesCode).toHaveLength(9);
    for (const route of config.routesCode) {
      expect(route.editable).toBe(true);
      for (const site of SITE_LANGUAGES) {
        const [language, folder, file] = route.path[site].split("/").slice(-3);
        expect(language).toBe(site);
        expect(folder).toBe("code");
        expect(examples[site][file], file).toEqual(expect.any(String));
      }
    }
    expect(config.menusHeaderCode.map((menu) => menu.en.pathClick)).toEqual(config.routesCode.map((route) => `page:${route.id}`));
    expect(config.hierarchyPage.code).toBe(7);
  });
});
