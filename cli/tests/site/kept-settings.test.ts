import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildRootConfig } from "../../generator.mjs";
import { readExistingSite } from "../../src/site/existing-site";
import { keepSettings, siteRepository } from "../../src/site/kept-settings";
import { type ProjectDocumentation, keptVersions, writeProjectSite } from "../../src/site/project-site";
import type { SiteTarget } from "../../src/site/template-site";
import { documentation, siteTarget } from "../support/documented-site";
import { readJson, readText, tempFolder, writeFiles } from "../support/temp-folder";

const PROTECTION = { enabled: true, publicKey: "0a1b2c" };
const CONFIG = "gitpagedocs/config.json";

type Values = Record<string, unknown>;
interface Config {
  site: Values;
  versionControl: Values & { versions: Values[] };
  [key: string]: unknown;
}

interface Run {
  documentation?: Partial<ProjectDocumentation>;
  target?: Partial<SiteTarget>;
}

/** Writes the documentation over what the folder holds, as a run does, and gives the configuration of the site. */
async function document(projectDir: string, run: Run = {}): Promise<Config> {
  const written = documentation(run.documentation);
  const existing = await readExistingSite(projectDir, "gitpagedocs");
  await writeProjectSite(siteTarget(projectDir, run.target), written, { existing, kept: keptVersions(existing, written.version) });
  return readConfig(projectDir);
}

async function readConfig(projectDir: string): Promise<Config> {
  return (await readJson(projectDir, CONFIG)) as Config;
}

/** Changes the configuration of the site, as the person does in an editor. */
async function edit(projectDir: string, change: (config: Config) => void): Promise<void> {
  const config = await readConfig(projectDir);
  change(config);
  await writeFiles(projectDir, { [CONFIG]: JSON.stringify(config) });
}

async function documentedProject(run: Run = {}): Promise<string> {
  const projectDir = await tempFolder();
  await document(projectDir, run);
  return projectDir;
}

describe("a site that is written again", () => {
  it("keeps the protection of the documentation and every other setting the person changed", async () => {
    const projectDir = await documentedProject();
    await edit(projectDir, (config) => {
      Object.assign(config.site, { docsAccess: PROTECTION, defaultTheme: "aurora-light", aiChatEnabled: false, ownSetting: ["kept"] });
      delete config.site.audioTracks;
      config.versionControl.updateDateFormat = { en: "yyyy-MM-dd" };
      config.note = "written by hand";
    });

    const config = await document(projectDir, { documentation: { version: "1.1.0" } });

    expect(config.site).toMatchObject({ docsAccess: PROTECTION, defaultTheme: "aurora-light", aiChatEnabled: false, ownSetting: ["kept"] });
    expect(config.site).not.toHaveProperty("audioTracks");
    expect(config.versionControl.updateDateFormat).toEqual({ en: "yyyy-MM-dd" });
    expect(config.note).toBe("written by hand");
    expect(config.versionControl.versions.map((version) => version.id)).toEqual(["1.1.0", "1.0.0"]);
  });

  it("carries the name of the project in its header, its title and its footer", async () => {
    const config = await readConfig(await documentedProject());

    expect(config.site).toMatchObject({ name: "engine", headerName: "engine", footerLinkName: "engine", footerLinkUrl: "https://github.com/Ada/engine" });
  });

  it("takes the name of the project in place of the one of the starting site", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, { [CONFIG]: JSON.stringify(buildRootConfig()) });

    const { site } = await document(projectDir);

    expect(site).toMatchObject({ name: "engine", headerName: "engine", footerLinkName: "engine" });
  });

  it("follows the repository and the layouts the run names, while nobody changed them", async () => {
    const projectDir = await documentedProject({ target: { repository: undefined } });
    await document(projectDir, { target: { repository: { owner: "Ada", repo: "engin" } } });

    const { site, versionControl } = await document(projectDir, { target: { localLayouts: true } });

    expect(site).toMatchObject({
      projectLink: "https://github.com/Ada/engine",
      footerLinkUrl: "https://github.com/Ada/engine",
      rendering: "https://Ada.github.io/engine/",
      layoutsConfigPathOfficial: false,
      layoutsConfigPath: "https://github.com/Ada/engine/blob/HEAD/gitpagelayouts/config.json",
    });
    expect(versionControl.versions).toEqual([expect.objectContaining({ projectLink: "https://github.com/Ada/engine", sourceViewerPath: "https://github.com/Ada/engine/tree/HEAD" })]);
  });

  it("goes on pointing to its repository when the run names none", async () => {
    const projectDir = await documentedProject();

    const { site, versionControl } = await document(projectDir, { documentation: { version: "1.1.0" }, target: { repository: undefined } });

    expect(site).toMatchObject({ projectLink: "https://github.com/Ada/engine", rendering: "https://Ada.github.io/engine/" });
    expect(versionControl.versions.map((version) => version.projectLink)).toEqual(["https://github.com/Ada/engine", "https://github.com/Ada/engine"]);
  });

  it("keeps the names, the links and the address of the layouts the person changed", async () => {
    const projectDir = await documentedProject();
    const changes = {
      name: "The Engine",
      headerName: "The Engine",
      footerLinkUrl: "https://engine.dev",
      rendering: "https://docs.engine.dev/",
      projectLink: "https://github.com/Ada/engine-core",
      layoutsConfigPathOfficialUrl: "https://github.com/Ada/themes/blob/main/config.json",
    };
    await edit(projectDir, (config) => Object.assign(config.site, changes));

    const { site } = await document(projectDir, { documentation: { version: "1.1.0" } });

    expect(site).toMatchObject(changes);
  });

  it("keeps what the person added to the version that is written again", async () => {
    const projectDir = await documentedProject();
    const added = { release: [{ name: "v1.0.0", url: "https://github.com/Ada/engine/releases/v1.0.0" }], sourceViewerPath: "https://github.com/Ada/engine/tree/v1.0.0" };
    await edit(projectDir, (config) => Object.assign(config.versionControl.versions[0], added));

    const { versionControl } = await document(projectDir, { documentation: { updateDate: "2026-12-20" } });

    expect(versionControl.versions).toEqual([expect.objectContaining({ id: "1.0.0", updateDate: "2026-12-20", ...added })]);
  });

  it("goes on with the layouts it had when the run does not choose, and creates no folder for them", async () => {
    const projectDir = await documentedProject();
    const themes = "https://github.com/Ada/themes/blob/main/config.json";
    await edit(projectDir, (config) => Object.assign(config.site, { layoutsConfigPathOfficial: false, layoutsConfigPathOfficialUrl: "", layoutsConfigPath: themes }));

    const { site } = await document(projectDir, { documentation: { version: "1.1.0" } });

    expect(site).toMatchObject({ layoutsConfigPathOfficial: false, layoutsConfigPath: themes });
    expect(existsSync(path.join(projectDir, "gitpagelayouts"))).toBe(false);
  });

  it("points to the folder of layouts the run names, also after another one", async () => {
    const projectDir = await tempFolder();
    const inFolder = (layoutsFolder: string): Run => ({ target: { localLayouts: true, folders: { docsFolder: "gitpagedocs", layoutsFolder } } });
    await document(projectDir, inFolder("assets/layouts"));

    const { site } = await document(projectDir, inFolder("themes"));

    expect(site).toMatchObject({
      layoutsConfigPath: "https://github.com/Ada/engine/blob/HEAD/themes/config.json",
      layoutsConfigPathTemplates: "https://github.com/Ada/engine/blob/HEAD/themes/templates",
    });
  });

  it("leaves the texts and the icon as their author left them, and writes the ones that are missing", async () => {
    const projectDir = await documentedProject();
    const own = { "gitpagedocs/langs/en.json": '{ "langmenu": { "en": "Plain English" } }', "gitpagedocs/icon.svg": "<svg/>" };
    await writeFiles(projectDir, own);
    const spanish = await readText(projectDir, "gitpagedocs/langs/es.json");
    await rm(path.join(projectDir, "gitpagedocs/langs/es.json"));

    await document(projectDir);

    for (const [file, content] of Object.entries(own)) expect(await readText(projectDir, file), file).toBe(content);
    expect(await readText(projectDir, "gitpagedocs/langs/es.json")).toBe(spanish);
  });

  it("leaves the layouts of the project as they are, also the ones that were taken out", async () => {
    const projectDir = await documentedProject({ target: { localLayouts: true } });
    const own = { "gitpagelayouts/config.json": '{ "layouts": [] }', "gitpagelayouts/templates/aurora-dark.json": '{ "mine": true }' };
    await writeFiles(projectDir, own);
    await rm(path.join(projectDir, "gitpagelayouts/templates/aurora-light.json"));

    await document(projectDir, { target: { localLayouts: true } });

    for (const [file, content] of Object.entries(own)) expect(await readText(projectDir, file), file).toBe(content);
    expect(existsSync(path.join(projectDir, "gitpagelayouts/templates/aurora-light.json"))).toBe(false);
  });

  it("completes a folder of layouts that lacks its index, keeping the layouts that are there", async () => {
    const projectDir = await documentedProject({ target: { localLayouts: true } });
    const index = await readText(projectDir, "gitpagelayouts/config.json");
    await rm(path.join(projectDir, "gitpagelayouts/config.json"));
    await rm(path.join(projectDir, "gitpagelayouts/templates/aurora-light.json"));
    await writeFiles(projectDir, { "gitpagelayouts/templates/aurora-dark.json": '{ "mine": true }' });

    await document(projectDir, { target: { localLayouts: true } });

    expect(await readText(projectDir, "gitpagelayouts/config.json")).toBe(index);
    expect(await readText(projectDir, "gitpagelayouts/templates/aurora-dark.json")).toBe('{ "mine": true }');
    expect(existsSync(path.join(projectDir, "gitpagelayouts/templates/aurora-light.json"))).toBe(true);
  });
});

describe("the languages of a site that is written again", () => {
  it("shows the documented ones and leaves the ones the person registered as they are", async () => {
    const projectDir = await documentedProject({ documentation: { languages: ["pt"] } });
    await edit(projectDir, (config) => {
      config.site.languages = {
        pt: { enabled: true, path: "gitpagedocs/langs/pt.json" },
        en: { enabled: false, path: "gitpagedocs/langs/plain-english.json" },
        fr: { enabled: true, path: "gitpagedocs/langs/fr.json" },
        de: false,
      };
    });

    const { site } = await document(projectDir, { documentation: { version: "1.1.0" } });

    expect(site.languages).toEqual({
      pt: { enabled: true, path: "gitpagedocs/langs/pt.json" },
      en: { enabled: true, path: "gitpagedocs/langs/plain-english.json" },
      fr: { enabled: true, path: "gitpagedocs/langs/fr.json" },
      de: { enabled: false, path: "gitpagedocs/langs/de.json" },
    });
  });

  it("gives every page to a language of the person too, in the main language", async () => {
    const projectDir = await documentedProject();
    await edit(projectDir, (config) => Object.assign(config.site.languages as Values, { fr: { enabled: true, path: "gitpagedocs/langs/fr.json" } }));

    await document(projectDir, { documentation: { version: "1.1.0" } });
    const version = await readJson(projectDir, "gitpagedocs/docs/versions/1.1.0/config.json");

    expect((version.routesMd as { path: Values; title: Values }[])[0]).toMatchObject({ path: { fr: "gitpagedocs/docs/versions/1.1.0/pt/md/overview.md" }, title: { fr: "Visão geral" } });
    expect((version.menusHeaderMd as Values[])[0].fr).toEqual({ title: "Visão geral", pathClick: "gitpagedocs/docs/versions/1.1.0/pt/md/overview.md" });
  });

  it("opens in the main language of the documentation, unless the person chose another one that is documented", async () => {
    const projectDir = await documentedProject();

    const reordered = await document(projectDir, { documentation: { languages: ["en", "pt"] } });
    await edit(projectDir, (config) => Object.assign(config.site, { defaultLanguage: "pt" }));
    const chosen = await document(projectDir, { documentation: { languages: ["en", "pt"] } });
    const gone = await document(projectDir, { documentation: { languages: ["en"] } });

    expect([reordered, chosen, gone].map(({ site }) => site.defaultLanguage)).toEqual(["en", "pt", "en"]);
  });
});

describe("a site whose configuration is not a plain config.json of this format", () => {
  it("keeps only the protection of one in an earlier format, which the site no longer reads", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, { [CONFIG]: JSON.stringify({ site: { ThemeDefault: "aurora-light", headerName: "Old", docsAccess: PROTECTION }, VersionControl: { versions: [] } }) });

    const config = await document(projectDir);

    expect(config.site).toMatchObject({ docsAccess: PROTECTION, defaultTheme: "aurora-dark", headerName: "engine" });
    expect(config).not.toHaveProperty("VersionControl");
  });

  it("goes on being made of several files: what they say stays in them and is never overridden", async () => {
    const projectDir = await documentedProject();
    const { versionControl, site } = await readConfig(projectDir);
    delete site.docsAccess;
    delete site.headerName;
    await writeFiles(projectDir, {
      [CONFIG]: JSON.stringify({ extends: ["parts/access.json", "parts/versions.json"], site }),
      "gitpagedocs/parts/access.json": JSON.stringify({ site: { docsAccess: PROTECTION, headerName: "The Engine" } }),
      "gitpagedocs/parts/versions.json": JSON.stringify({ versionControl }),
    });

    const config = await document(projectDir, { documentation: { version: "1.1.0" } });

    expect(config.extends).toEqual(["parts/access.json", "parts/versions.json"]);
    expect(config.site).not.toHaveProperty("docsAccess");
    expect(config.site).not.toHaveProperty("headerName");
    expect(config.versionControl.versions.map((version) => version.id)).toEqual(["1.1.0", "1.0.0"]);
  });

  it("takes the settings of one written in another format", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, { "gitpagedocs/config.ts": `export default { site: { docsAccess: { enabled: true, publicKey: "0a1b2c" }, defaultTheme: "aurora-light" } };` });

    const existing = await readExistingSite(projectDir, "gitpagedocs");
    const config = await document(projectDir);

    expect(existing?.config?.file).toBe("gitpagedocs/config.ts");
    expect(config.site).toMatchObject({ docsAccess: PROTECTION, defaultTheme: "aurora-light", name: "engine" });
  });

  it("is never replaced when it cannot be read: the command stops and says what to do", async () => {
    const projectDir = await tempFolder();
    const broken = '{ "site": { "docsAccess": { "enabled": true, "publicKey": "0a1b2c" }, } }';
    await writeFiles(projectDir, { [CONFIG]: broken });

    await expect(document(projectDir)).rejects.toThrow(/gitpagedocs\/config\.json cannot be read.*Fix it, or delete it/);
    expect(await readText(projectDir, CONFIG)).toBe(broken);
  });
});

describe("the starting site written again", () => {
  it("keeps the settings and the languages of the person, and follows the repository of the run", async () => {
    const projectDir = await tempFolder();
    const first = buildRootConfig();
    const languages = { en: { enabled: true, path: "gitpagedocs/langs/en.json" }, es: { enabled: false, path: "gitpagedocs/langs/es.json" } };
    await writeFiles(projectDir, { [CONFIG]: JSON.stringify({ ...first, site: { name: "Handbook", docsAccess: PROTECTION, languages, defaultLanguage: "es", projectLink: first.site.projectLink } }) });
    const existing = await readExistingSite(projectDir, "gitpagedocs");

    const { site } = keepSettings(buildRootConfig({ githubOwner: "Ada", githubRepo: "engine" }), existing, { versions: false, languages: false, layouts: false });

    expect(site).toEqual({ name: "Handbook", headerName: "Git Page Docs", footerLinkName: "GitPageDocs", docsAccess: PROTECTION, languages, defaultLanguage: "es", projectLink: "https://github.com/Ada/engine", footerLinkUrl: "https://github.com/Ada/engine", rendering: "https://Ada.github.io/engine/" });
  });

  it("is written for the repository it already had when the run names none", async () => {
    const projectDir = await documentedProject();

    expect(siteRepository(undefined, await readExistingSite(projectDir, "gitpagedocs"))).toEqual({ owner: "Ada", repo: "engine" });
    expect(siteRepository({ owner: "Ada", repo: "motor" }, await readExistingSite(projectDir, "gitpagedocs"))).toEqual({ owner: "Ada", repo: "motor" });
    expect(siteRepository(undefined, undefined)).toBeUndefined();
  });
});
