import { existsSync } from "node:fs";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { findOutdatedConfigKeys } from "@gitpagedocs/tools/config-format";
import { describe, expect, it } from "vitest";
import { DOC_VERSIONS, buildRootConfig } from "../../generator.mjs";
import { CancelledError, UsageError } from "../../src/errors";
import { readExistingSite } from "../../src/site/existing-site";
import { type EarlierSite, documentationLoss, keptVersions, writeProjectSite } from "../../src/site/project-site";
import { type Consent, type Loss, NO_LOSS, Replacement, type ReplacementRules, describeLoss } from "../../src/site/replacement";
import { templateLoss } from "../../src/site/template-site";
import { documentation, siteTarget } from "../support/documented-site";
import { ScriptedPrompter } from "../support/scripted-prompter";
import { readJson, readText, tempFolder, writeFiles } from "../support/temp-folder";

/** No earlier version stays listed: what a project that keeps no earlier versions passes. */
const NONE_KEPT: readonly [] = [];
/** A folder that held nothing. */
const NEW_FOLDER: EarlierSite = { kept: NONE_KEPT };

function rules(backupsDir: string, changes: Partial<ReplacementRules> = {}): ReplacementRules {
  return { overwrite: false, backup: true, backupsDir, now: () => new Date("2026-12-19T17:30:05.123Z"), ...changes };
}

describe("writeProjectSite", () => {
  it("writes the complete structure of a site: config.json, langs, icon.svg and the pages of the version", async () => {
    const projectDir = await tempFolder();

    await writeProjectSite(siteTarget(projectDir), documentation(), NEW_FOLDER);

    const pages = ["pt/md/overview.md", "en/md/overview.md", "pt/md/architecture.md", "en/md/architecture.md"].map((page) => `docs/versions/1.0.0/${page}`);
    for (const file of ["config.json", "icon.svg", "langs/pt.json", "langs/en.json", "langs/es.json", "docs/versions/1.0.0/config.json", ...pages]) {
      expect(existsSync(path.join(projectDir, "gitpagedocs", file)), file).toBe(true);
    }
    expect(await readText(projectDir, "gitpagedocs/docs/versions/1.0.0/en/md/overview.md")).toBe("# Overview\n\nText.\n");
  });

  it("names the site after the project, shows the languages it was written in and lists the version", async () => {
    const projectDir = await tempFolder();

    await writeProjectSite(siteTarget(projectDir), documentation(), NEW_FOLDER);
    const config = await readJson(projectDir, "gitpagedocs/config.json");
    const site = config.site as Record<string, unknown>;
    const versionControl = config.versionControl as { versions: Record<string, unknown>[] };

    expect(site).toMatchObject({ name: "engine", headerName: "engine", footerLinkName: "engine", defaultLanguage: "pt" });
    expect(site.languages).toEqual({
      pt: { enabled: true, path: "gitpagedocs/langs/pt.json" },
      en: { enabled: true, path: "gitpagedocs/langs/en.json" },
      es: { enabled: false, path: "gitpagedocs/langs/es.json" },
    });
    expect(versionControl.versions).toEqual([
      expect.objectContaining({
        id: "1.0.0",
        path: "gitpagedocs/docs/versions/1.0.0/config.json",
        updateDate: "2026-12-19",
        projectLink: "https://github.com/Ada/engine",
      }),
    ]);
    expect(findOutdatedConfigKeys(config)).toEqual([]);
  });

  it("gives each page a route and a menu entry, and reads a missing language from the main one", async () => {
    const projectDir = await tempFolder();

    await writeProjectSite(siteTarget(projectDir), documentation(), NEW_FOLDER);
    const version = await readJson(projectDir, "gitpagedocs/docs/versions/1.0.0/config.json");
    const routes = version.routesMd as Record<string, unknown>[];
    const menus = version.menusHeaderMd as Record<string, unknown>[];

    expect(routes.map((route) => route.id)).toEqual([1, 2]);
    expect(routes[0]).toMatchObject({
      title: { pt: "Visão geral", en: "Overview", es: "Visão geral" },
      path: {
        pt: "gitpagedocs/docs/versions/1.0.0/pt/md/overview.md",
        en: "gitpagedocs/docs/versions/1.0.0/en/md/overview.md",
        es: "gitpagedocs/docs/versions/1.0.0/pt/md/overview.md",
      },
    });
    expect(menus[1]).toEqual({
      id: 2,
      en: { title: "Architecture", pathClick: "gitpagedocs/docs/versions/1.0.0/en/md/architecture.md" },
      pt: { title: "Arquitetura", pathClick: "gitpagedocs/docs/versions/1.0.0/pt/md/architecture.md" },
      es: { title: "Arquitetura", pathClick: "gitpagedocs/docs/versions/1.0.0/pt/md/architecture.md" },
    });
    expect(version.routesHtml).toEqual([]);
    expect(version.menusHeaderPdf).toEqual([]);
    expect(findOutdatedConfigKeys(version)).toEqual([]);
  });

  it("writes into the folder the project uses, keeping the paths of the configuration in the standard form", async () => {
    const projectDir = await tempFolder();

    await writeProjectSite(siteTarget(projectDir, { folders: { docsFolder: "docs/site", layoutsFolder: "gitpagelayouts" } }), documentation(), NEW_FOLDER);
    const version = await readJson(projectDir, "docs/site/docs/versions/1.0.0/config.json");

    expect(existsSync(path.join(projectDir, "docs/site/docs/versions/1.0.0/pt/md/overview.md"))).toBe(true);
    expect((version.routesMd as { path: Record<string, string> }[])[0].path.pt).toBe("gitpagedocs/docs/versions/1.0.0/pt/md/overview.md");
  });
});

describe("an earlier documentation in the folder", () => {
  it("is not there for a folder that holds none", async () => {
    expect(await readExistingSite(await tempFolder(), "gitpagedocs")).toBeUndefined();
  });

  it("keeps its versions next to a new one when earlier versions are kept", async () => {
    const projectDir = await tempFolder();
    await writeProjectSite(siteTarget(projectDir), documentation(), NEW_FOLDER);

    const existing = await readExistingSite(projectDir, "gitpagedocs");
    const kept = keptVersions(existing, "1.1.0");
    await writeProjectSite(siteTarget(projectDir), documentation({ version: "1.1.0" }), { existing, kept });
    const config = await readJson(projectDir, "gitpagedocs/config.json");

    expect(documentationLoss(existing, "1.1.0", kept)).toEqual(NO_LOSS);
    expect((config.versionControl as { versions: { id: string }[] }).versions.map((version) => version.id)).toEqual(["1.1.0", "1.0.0"]);
    expect(existsSync(path.join(projectDir, "gitpagedocs/docs/versions/1.0.0/pt/md/overview.md"))).toBe(true);
  });

  it("loses the version that is written again, and every other one when earlier versions are not kept", async () => {
    const projectDir = await tempFolder();
    await writeProjectSite(siteTarget(projectDir), documentation(), NEW_FOLDER);
    const existing = await readExistingSite(projectDir, "gitpagedocs");

    expect(describeLoss(documentationLoss(existing, "1.0.0", keptVersions(existing, "1.0.0")))).toBe("replaces version 1.0.0");
    expect(describeLoss(documentationLoss(existing, "2.0.0", NONE_KEPT))).toBe("removes version 1.0.0");
  });

  it("cannot keep versions of a site written in an earlier format", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, {
      "gitpagedocs/config.json": JSON.stringify({ site: { ThemeDefault: "aurora-dark" }, VersionControl: { versions: [{ id: "0.0.8", path: "x" }] } }),
      "gitpagedocs/docs/versions/0.0.8/config.json": "{}",
      "gitpagedocs/docs/versions/0.0.17/config.json": "{}",
    });

    const existing = await readExistingSite(projectDir, "gitpagedocs");

    expect(existing?.versions.map((version) => version.id).sort()).toEqual(["0.0.17", "0.0.8"]);
    expect(keptVersions(existing, "1.0.0")).toEqual([]);
    expect(documentationLoss(existing, "1.0.0", NONE_KEPT).removed).toHaveLength(2);
    expect(templateLoss(existing)).toMatchObject({ removed: [{ id: "0.0.8" }], rewritten: [{ id: "0.0.17" }] });
  });
});

/** A folder that holds the starting site: versions of the bundled documentation, listed as the generator lists them. */
async function projectWithStartingSite(ids: string[]): Promise<string> {
  const projectDir = await tempFolder();
  const entries = buildRootConfig().versionControl.versions.filter((entry) => ids.includes(entry.id));
  await writeFiles(projectDir, {
    "gitpagedocs/config.json": JSON.stringify({ site: { name: "Git Page Docs" }, versionControl: { versions: entries } }),
    ...Object.fromEntries(ids.map((id) => [`gitpagedocs/docs/versions/${id}/config.json`, "{}"])),
  });
  return projectDir;
}

describe("the bundled documentation in the folder", () => {
  const [NEWEST, EARLIER] = DOC_VERSIONS;

  it("gives way to the documentation of the project without a question, after a copy, and is never listed next to it", async () => {
    const projectDir = await projectWithStartingSite([NEWEST, EARLIER]);
    const existing = await readExistingSite(projectDir, "gitpagedocs");
    const loss = documentationLoss(existing, "1.0.0", keptVersions(existing, "1.0.0"));
    const prompter = new ScriptedPrompter();
    const backupsDir = path.join(await tempFolder(), "backups");

    const backup = await replace(projectDir, loss, { rules: rules(backupsDir), consent: { canAsk: true, prompter } });

    expect(loss).toMatchObject({ rewritten: [], removed: [], bundled: [{ id: NEWEST }, { id: EARLIER }] });
    expect(keptVersions(existing, "1.0.0")).toEqual([]);
    expect(prompter.asked).toEqual([]);
    expect(existsSync(path.join(backup as string, `gitpagedocs/docs/versions/${NEWEST}/config.json`))).toBe(true);
    expect(existsSync(path.join(projectDir, `gitpagedocs/docs/versions/${NEWEST}`))).toBe(false);
  });


  it("does not claim a version of the project that has one of its numbers", async () => {
    const projectDir = await tempFolder();
    await writeProjectSite(siteTarget(projectDir), documentation({ version: NEWEST }), NEW_FOLDER);
    const existing = await readExistingSite(projectDir, "gitpagedocs");

    expect(documentationLoss(existing, "9.0.0", NONE_KEPT)).toMatchObject({ rewritten: [], removed: [{ id: NEWEST }], bundled: [] });
    expect(keptVersions(existing, "9.0.0")).toEqual([expect.objectContaining({ id: NEWEST, updateDate: "2026-12-19" })]);
  });
});

/** What writing version 1.0.0 again takes from a project documented at that version. */
async function lossOfWritingAgain(projectDir: string): Promise<Loss> {
  const existing = await readExistingSite(projectDir, "gitpagedocs");
  return documentationLoss(existing, "1.0.0", keptVersions(existing, "1.0.0"));
}

/** Agrees to a replacement and makes it, as a generation does. */
async function replace(projectDir: string, loss: Loss, settings: { rules: ReplacementRules; consent: Consent }): Promise<string | undefined> {
  const replacement = new Replacement({ projectDir, docsFolder: "gitpagedocs" }, loss, settings.rules);
  await replacement.agree(settings.consent);
  return replacement.apply(async () => undefined);
}

describe("Replacement", () => {
  async function projectWithVersion(): Promise<{ projectDir: string; backupsDir: string }> {
    const projectDir = await tempFolder();
    await writeProjectSite(siteTarget(projectDir), documentation(), NEW_FOLDER);
    return { projectDir, backupsDir: path.join(await tempFolder(), "backups", "engine") };
  }

  it("changes nothing and asks nothing when nothing is lost", async () => {
    const { projectDir, backupsDir } = await projectWithVersion();
    const prompter = new ScriptedPrompter();

    const backup = await replace(projectDir, NO_LOSS, { rules: rules(backupsDir), consent: { canAsk: true, prompter } });

    expect(backup).toBeUndefined();
    expect(prompter.asked).toEqual([]);
  });

  it("stops, saying how to allow it, where nobody can be asked", async () => {
    const { projectDir, backupsDir } = await projectWithVersion();
    const loss = await lossOfWritingAgain(projectDir);

    const attempt = replace(projectDir, loss, { rules: rules(backupsDir), consent: { canAsk: false, prompter: new ScriptedPrompter() } });

    await expect(attempt).rejects.toThrow(UsageError);
    await expect(attempt).rejects.toThrow(/replaces version 1\.0\.0.*config set config\.overwrite true/);
    expect(existsSync(path.join(projectDir, "gitpagedocs/docs/versions/1.0.0/config.json"))).toBe(true);
  });

  it("asks in a terminal and leaves everything in place after a no", async () => {
    const { projectDir, backupsDir } = await projectWithVersion();
    const loss = await lossOfWritingAgain(projectDir);
    const prompter = new ScriptedPrompter({ "gitpagedocs/ already holds documentation": false });

    await expect(replace(projectDir, loss, { rules: rules(backupsDir), consent: { canAsk: true, prompter } })).rejects.toThrow(CancelledError);
    expect(existsSync(path.join(projectDir, "gitpagedocs/docs/versions/1.0.0/pt/md/overview.md"))).toBe(true);
  });

  it("copies what is lost and removes it, without asking when overwriting is allowed", async () => {
    const { projectDir, backupsDir } = await projectWithVersion();
    const loss = documentationLoss(await readExistingSite(projectDir, "gitpagedocs"), "2.0.0", NONE_KEPT);
    const prompter = new ScriptedPrompter();

    const backup = await replace(projectDir, loss, { rules: rules(backupsDir, { overwrite: true }), consent: { canAsk: true, prompter } });

    expect(backup).toBe(path.join(backupsDir, "2026-12-19T17-30-05-123Z"));
    expect(await readText(backup as string, "gitpagedocs/docs/versions/1.0.0/pt/md/overview.md")).toContain("# Visão geral");
    expect(existsSync(path.join(backup as string, "gitpagedocs/config.json"))).toBe(true);
    expect(existsSync(path.join(projectDir, "gitpagedocs/docs/versions/1.0.0"))).toBe(false);
    expect(prompter.asked).toEqual([]);
  });

  it("removes without a copy when backups are off", async () => {
    const { projectDir, backupsDir } = await projectWithVersion();
    const loss = documentationLoss(await readExistingSite(projectDir, "gitpagedocs"), "2.0.0", NONE_KEPT);

    const backup = await replace(projectDir, loss, { rules: rules(backupsDir, { overwrite: true, backup: false }), consent: { canAsk: false, prompter: new ScriptedPrompter() } });

    expect(backup).toBeUndefined();
    expect(existsSync(backupsDir)).toBe(false);
    expect(existsSync(path.join(projectDir, "gitpagedocs/docs/versions/1.0.0"))).toBe(false);
  });

  it("says where the copy is when the new site cannot be written", async () => {
    const { projectDir, backupsDir } = await projectWithVersion();
    const loss = await lossOfWritingAgain(projectDir);
    const replacement = new Replacement({ projectDir, docsFolder: "gitpagedocs" }, loss, rules(backupsDir));

    const attempt = replacement.apply(() => Promise.reject(new Error("ENOSPC: no space left on device")));

    await expect(attempt).rejects.toThrow(UsageError);
    await expect(attempt).rejects.toThrow(`ENOSPC: no space left on device\nA copy of what was replaced is in ${path.join(backupsDir, "2026-12-19T17-30-05-123Z")}`);
  });

  it("deletes the oldest copies, and nothing else that is kept in their folder", async () => {
    const { projectDir, backupsDir } = await projectWithVersion();
    const copies = [10, 11, 12, 13, 14, 15].map((day) => `2026-12-${day}T00-00-00-000Z`);
    for (const copy of copies) await mkdir(path.join(backupsDir, copy), { recursive: true });
    await writeFiles(backupsDir, { ".gitpagedocsconfig": "{}", "before the rewrite/config.json": "{}" });

    await replace(projectDir, await lossOfWritingAgain(projectDir), { rules: rules(backupsDir, { overwrite: true }), consent: { canAsk: false, prompter: new ScriptedPrompter() } });

    expect((await readdir(backupsDir)).sort()).toEqual([".gitpagedocsconfig", ...copies.slice(2), "2026-12-19T17-30-05-123Z", "before the rewrite"]);
  });
});
