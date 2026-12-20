import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DOC_VERSIONS } from "../../generator.mjs";
import { readExistingSite, showsDocumentation } from "../../src/site/existing-site";
import { writeProjectSite } from "../../src/site/project-site";
import { NO_LOSS } from "../../src/site/replacement";
import { templateLoss, writeTemplateSite } from "../../src/site/template-site";
import { documentation, siteTarget } from "../support/documented-site";
import { readJson, readText, tempFolder, writeFiles } from "../support/temp-folder";

const CONFIG = "gitpagedocs/config.json";
const PAGE = "gitpagedocs/docs/versions/1.0.0/en/md/overview.md";
const [NEWEST] = DOC_VERSIONS;

/** A project with a documentation of its own, written before its repository was known. */
async function documentedProject(version = "1.0.0"): Promise<string> {
  const projectDir = await tempFolder();
  await writeProjectSite(siteTarget(projectDir, { repository: undefined }), documentation({ version }), { kept: [] });
  return projectDir;
}

async function projectWithConfig(config: object): Promise<string> {
  const projectDir = await tempFolder();
  await writeFiles(projectDir, { [CONFIG]: JSON.stringify(config) });
  return projectDir;
}

describe("the starting site, over a documentation the site can show", () => {
  it.each(["1.0.0", NEWEST])("takes nothing from it, also when it has the number of a bundled version: %s", async (version) => {
    const projectDir = await documentedProject(version);

    expect(templateLoss(await readExistingSite(projectDir, "gitpagedocs"))).toEqual(NO_LOSS);
  });

  it("leaves its pages and its versions as they are, and points it to the repository and the layouts of the run", { timeout: 60_000 }, async () => {
    const projectDir = await documentedProject();
    await writeFiles(projectDir, { [PAGE]: "# My words\n" });
    const { versionControl: before } = (await readJson(projectDir, CONFIG)) as { versionControl: { versions: object[] } };

    await writeTemplateSite(siteTarget(projectDir, { localLayouts: true }), await readExistingSite(projectDir, "gitpagedocs"));

    const { site, versionControl } = await readJson(projectDir, CONFIG);
    expect(site).toMatchObject({ name: "engine", projectLink: "https://github.com/Ada/engine", layoutsConfigPathOfficial: false });
    expect(versionControl).toEqual({
      ...before,
      versions: [{ ...before.versions[0], projectLink: "https://github.com/Ada/engine", sourceViewerPath: "https://github.com/Ada/engine/tree/HEAD" }],
    });
    expect(await readdir(path.join(projectDir, "gitpagedocs/docs/versions"))).toEqual(["1.0.0"]);
    expect(await readText(projectDir, PAGE)).toBe("# My words\n");
    expect(existsSync(path.join(projectDir, "gitpagelayouts/config.json"))).toBe(true);
  });

  it("does not write versions into a configuration that leaves them to another file", async () => {
    const projectDir = await documentedProject();
    const { site, versionControl } = await readJson(projectDir, CONFIG);
    await writeFiles(projectDir, { [CONFIG]: JSON.stringify({ extends: "versions.json", site }), "gitpagedocs/versions.json": JSON.stringify({ versionControl }) });

    await writeTemplateSite(siteTarget(projectDir), await readExistingSite(projectDir, "gitpagedocs"));

    expect(await readJson(projectDir, CONFIG)).toEqual({ extends: "versions.json", site: expect.objectContaining({ projectLink: "https://github.com/Ada/engine" }) });
  });

  it.each(["routesMd", "routesHtml", "routes", "routesHome"])("takes a configuration that lists pages itself as one: %s", async (list) => {
    const projectDir = await projectWithConfig({ site: { name: "Engine" }, [list]: [{ id: 1, path: { en: "docs/a.md" } }] });

    expect(showsDocumentation(await readExistingSite(projectDir, "gitpagedocs"))).toBe(true);
  });

  it("finds none in a configuration whose lists are empty", async () => {
    const projectDir = await projectWithConfig({ site: { name: "Engine" }, routesMd: [], versionControl: { versions: [] } });

    expect(showsDocumentation(await readExistingSite(projectDir, "gitpagedocs"))).toBe(false);
  });
});

describe("the starting site, over versions the site cannot show", () => {
  it("takes their place", async () => {
    const projectDir = await documentedProject();
    await writeFiles(projectDir, { "gitpagedocs/docs/versions/1.0.0/config.json": "{ broken" });

    expect(templateLoss(await readExistingSite(projectDir, "gitpagedocs"))).toEqual({ rewritten: [], removed: [expect.objectContaining({ id: "1.0.0" })], bundled: [] });
  });
});

describe("the configuration of the starting site", () => {
  it("is written after what it lists: a run that stops half-way leaves no site whose pages are missing", { timeout: 60_000 }, async () => {
    const projectDir = await tempFolder();

    await expect(writeTemplateSite(siteTarget(projectDir, { packageDir: path.join(projectDir, "missing") }))).rejects.toThrow(/ENOENT/);

    expect(existsSync(path.join(projectDir, CONFIG))).toBe(false);
  });
});
