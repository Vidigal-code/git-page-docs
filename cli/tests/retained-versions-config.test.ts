import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { buildRootConfig } from "../builders/root-config-builder.mjs";
// @ts-expect-error .mjs content module has no declaration file.
import { DOCS as documentationTemplates } from "../content/docs.mjs";
// @ts-expect-error .mjs output module has no declaration file.
import { writeConfigOnlyOutput as writeOutput } from "../runtime/output.mjs";

it("offers documentation versions from 0.0.9 through the current release in descending order", () => {
  expect(buildRootConfig().versionControl.versions).toMatchObject([
    { id: "0.0.60", path: "gitpagedocs/docs/versions/0.0.60/config.json" },
    { id: "0.0.59", path: "gitpagedocs/docs/versions/0.0.59/config.json" },
    { id: "0.0.58", path: "gitpagedocs/docs/versions/0.0.58/config.json" },
    { id: "0.0.57", path: "gitpagedocs/docs/versions/0.0.57/config.json" },
    { id: "0.0.56", path: "gitpagedocs/docs/versions/0.0.56/config.json" },
    { id: "0.0.55", path: "gitpagedocs/docs/versions/0.0.55/config.json" },
    { id: "0.0.54", path: "gitpagedocs/docs/versions/0.0.54/config.json" },
    { id: "0.0.53", path: "gitpagedocs/docs/versions/0.0.53/config.json" },
    { id: "0.0.52", path: "gitpagedocs/docs/versions/0.0.52/config.json" },
    { id: "0.0.51", path: "gitpagedocs/docs/versions/0.0.51/config.json" },
    { id: "0.0.50", path: "gitpagedocs/docs/versions/0.0.50/config.json" },
    { id: "0.0.49", path: "gitpagedocs/docs/versions/0.0.49/config.json" },
    { id: "0.0.48", path: "gitpagedocs/docs/versions/0.0.48/config.json" },
    { id: "0.0.47", path: "gitpagedocs/docs/versions/0.0.47/config.json" },
    { id: "0.0.46", path: "gitpagedocs/docs/versions/0.0.46/config.json" },
    { id: "0.0.45", path: "gitpagedocs/docs/versions/0.0.45/config.json" },
    { id: "0.0.44", path: "gitpagedocs/docs/versions/0.0.44/config.json" },
    { id: "0.0.43", path: "gitpagedocs/docs/versions/0.0.43/config.json" },
    { id: "0.0.42", path: "gitpagedocs/docs/versions/0.0.42/config.json" },
    { id: "0.0.41", path: "gitpagedocs/docs/versions/0.0.41/config.json" },
    { id: "0.0.40", path: "gitpagedocs/docs/versions/0.0.40/config.json" },
    { id: "0.0.39", path: "gitpagedocs/docs/versions/0.0.39/config.json" },
    { id: "0.0.38", path: "gitpagedocs/docs/versions/0.0.38/config.json" },
    { id: "0.0.37", path: "gitpagedocs/docs/versions/0.0.37/config.json" },
    { id: "0.0.36", path: "gitpagedocs/docs/versions/0.0.36/config.json" },
    { id: "0.0.35", path: "gitpagedocs/docs/versions/0.0.35/config.json" },
    { id: "0.0.34", path: "gitpagedocs/docs/versions/0.0.34/config.json" },
    { id: "0.0.33", path: "gitpagedocs/docs/versions/0.0.33/config.json" },
    { id: "0.0.32", path: "gitpagedocs/docs/versions/0.0.32/config.json" },
    { id: "0.0.31", path: "gitpagedocs/docs/versions/0.0.31/config.json" },
    { id: "0.0.30", path: "gitpagedocs/docs/versions/0.0.30/config.json" },
    { id: "0.0.29", path: "gitpagedocs/docs/versions/0.0.29/config.json" },
    { id: "0.0.28", path: "gitpagedocs/docs/versions/0.0.28/config.json" },
    { id: "0.0.27", path: "gitpagedocs/docs/versions/0.0.27/config.json" },
    { id: "0.0.26", path: "gitpagedocs/docs/versions/0.0.26/config.json" },
    { id: "0.0.25", path: "gitpagedocs/docs/versions/0.0.25/config.json" },
    { id: "0.0.24", path: "gitpagedocs/docs/versions/0.0.24/config.json" },
    { id: "0.0.23", path: "gitpagedocs/docs/versions/0.0.23/config.json" },
    { id: "0.0.22", path: "gitpagedocs/docs/versions/0.0.22/config.json" },
    { id: "0.0.21", path: "gitpagedocs/docs/versions/0.0.21/config.json" },
    { id: "0.0.20", path: "gitpagedocs/docs/versions/0.0.20/config.json" },
    { id: "0.0.19", path: "gitpagedocs/docs/versions/0.0.19/config.json" },
    { id: "0.0.18", path: "gitpagedocs/docs/versions/0.0.18/config.json" },
    { id: "0.0.17", path: "gitpagedocs/docs/versions/0.0.17/config.json" },
    { id: "0.0.16", path: "gitpagedocs/docs/versions/0.0.16/config.json" },
    { id: "0.0.15", path: "gitpagedocs/docs/versions/0.0.15/config.json" },
    { id: "0.0.14", path: "gitpagedocs/docs/versions/0.0.14/config.json" },
    { id: "0.0.13", path: "gitpagedocs/docs/versions/0.0.13/config.json" },
    { id: "0.0.12", path: "gitpagedocs/docs/versions/0.0.12/config.json" },
    { id: "0.0.11", path: "gitpagedocs/docs/versions/0.0.11/config.json" },
    { id: "0.0.10", path: "gitpagedocs/docs/versions/0.0.10/config.json" },
    { id: "0.0.9", path: "gitpagedocs/docs/versions/0.0.9/config.json" },
  ]);
});

interface RecipeConfig {
  site: { docsVersion: string };
  versionControl: { versions: { id: string; path: string }[] };
}

interface RecipeOutputOptions {
  root: string;
  outputDir: string;
  artifacts: {
    rootConfig: ReturnType<typeof buildRootConfig>;
    languageBundles: Record<string, unknown>;
    docs: Record<string, Record<string, string>>;
    versionConfigs: Record<string, { routesMd: { path: Record<string, string> }[] }>;
  };
  useLocalLayoutConfig: boolean;
}

const DOCS = documentationTemplates as Record<string, Record<string, string>>;
const writeConfigOnlyOutput = writeOutput as (options: RecipeOutputOptions) => Promise<void>;
const LANGUAGES = ["en", "pt", "es"] as const;
const RECIPE_FILE = "configuration-recipes.md";
const CURRENT_PACKAGE = "@gitpagedocs/cli@0.0.60";
const HISTORICAL_VERSIONS = ["0.0.32", "0.0.31", "0.0.30", "0.0.29", "0.0.28", "0.0.27", "0.0.26", "0.0.25", "0.0.24", "0.0.23", "0.0.22", "0.0.21", "0.0.20", "0.0.19", "0.0.18", "0.0.17", "0.0.16", "0.0.15", "0.0.14", "0.0.13", "0.0.12", "0.0.11", "0.0.10", "0.0.9"];

it.each(["0.0.32", "0.0.31", "0.0.30", "0.0.29", "0.0.28", "0.0.27", "0.0.26", "0.0.25", "0.0.24", "0.0.23", "0.0.22", "0.0.21", "0.0.20", "0.0.19", "0.0.18", "0.0.17", "0.0.16", "0.0.15", "0.0.14", "0.0.9"])(
  "generates coherent recipe configuration for documentation %s without changing package versions",
  async (versionId) => {
    const root = await mkdtemp(path.join(tmpdir(), "gpd-recipe-version-"));
    try {
      const documentationPaths = Object.fromEntries(LANGUAGES.map((language) => [
        language, `gitpagedocs/docs/versions/${versionId}/${language}/${RECIPE_FILE}`,
      ]));
      await writeConfigOnlyOutput({
        root,
        outputDir: "gitpagedocs",
        artifacts: {
          rootConfig: buildRootConfig(),
          languageBundles: {},
          docs: Object.fromEntries(LANGUAGES.map((language) => [
            language, { configurationRecipes: DOCS[language].configurationRecipes },
          ])),
          versionConfigs: { [versionId]: { routesMd: [{ path: documentationPaths }] } },
        },
        useLocalLayoutConfig: false,
      });

      for (const language of LANGUAGES) {
        const content = await readFile(path.join(root, documentationPaths[language]), "utf8");
        const jsonExample = content.match(/```json\r?\n([\s\S]*?)\r?\n```/)?.[1];
        if (jsonExample === undefined) throw new Error(`${documentationPaths[language]} holds no JSON example`);
        const recipe = JSON.parse(jsonExample) as RecipeConfig;
        expect(recipe.site.docsVersion).toBe(versionId);
        expect(recipe.versionControl.versions).toEqual([
          { id: versionId, path: `gitpagedocs/docs/versions/${versionId}/config.json` },
        ]);
        expect(content).toContain(CURRENT_PACKAGE);
        const introduction = content.slice(0, content.indexOf("```json"));
        for (const historicalVersion of HISTORICAL_VERSIONS) {
          expect(introduction).toContain(historicalVersion);
        }
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);
