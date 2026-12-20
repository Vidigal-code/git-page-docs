import { describe, it, expect, afterAll, beforeAll } from "vitest";
import os from "node:os";
import path from "node:path";
import { mkdirSync, mkdtempSync, rmSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { DOC_VERSIONS } from "../../../cli/contracts/doc-versions.mjs";

const REPO = process.cwd();
const CLI = path.resolve(REPO, "cli/index.mjs");
const CLEANUP_TIMEOUT_MS = 60_000;
// Each run writes the whole documentation tree; on a slow disk, beside the rest of the
// suite, one test took close to five minutes: ten leaves margin.
const CLI_RUN_TIMEOUT_MS = 600_000;

interface RunResult {
  stdout: string;
  status: number;
}

/** A project in a folder of its own, with a settings folder of its own. */
class Project {
  readonly dir = mkdtempSync(path.join(os.tmpdir(), "gpd-e2e-cli-"));
  readonly home = mkdtempSync(path.join(os.tmpdir(), "gpd-e2e-home-"));

  constructor(files: Record<string, string> = {}) {
    projects.push(this);
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(this.dir, file)), { recursive: true });
      writeFileSync(path.join(this.dir, file), content, "utf8");
    }
  }

  /**
   * Runs the real command in the project, away from a terminal, so the settings
   * of whoever runs the suite are neither read nor written. Never throws: the
   * exit status is part of the result.
   */
  run(...args: string[]): RunResult {
    const env = { ...process.env, GITPAGEDOCS_CONFIG_DIR: this.home, CI: "true" };
    try {
      const stdout = execFileSync(process.execPath, [CLI, ...args], { cwd: this.dir, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      return { stdout, status: 0 };
    } catch (e) {
      const err = e as { stdout?: string; stderr?: string; status?: number };
      return { stdout: (err.stdout ?? "") + (err.stderr ?? ""), status: err.status ?? 1 };
    }
  }

  has(file: string): boolean {
    return existsSync(path.join(this.dir, file));
  }

  text(file: string): string {
    return readFileSync(path.join(this.dir, file), "utf8");
  }

  json(file: string) {
    return JSON.parse(this.text(file));
  }

  remove(): void {
    for (const folder of [this.dir, this.home]) rmSync(folder, { recursive: true, force: true });
  }
}

const projects: Project[] = [];
afterAll(() => {
  for (const project of projects) project.remove();
}, CLEANUP_TIMEOUT_MS);

describe("E2E: gitpagedocs without arguments, away from a terminal, in a new project", () => {
  let project: Project;
  let result: RunResult;
  beforeAll(() => {
    project = new Project();
    result = project.run();
  }, CLI_RUN_TIMEOUT_MS);

  it("writes the starting site", () => {
    expect(result.status).toBe(0);
    expect(project.has("gitpagedocs/icon.svg")).toBe(true);
    expect(project.has(`gitpagedocs/docs/versions/${DOC_VERSIONS[0]}/config.json`)).toBe(true);
    const cfg = project.json("gitpagedocs/config.json");
    expect(cfg.site).toBeTruthy();
    expect(cfg.versionControl.versions.map((version: { id: string }) => version.id)).toEqual(DOC_VERSIONS);
    expect(cfg.site.langmenu).toBeUndefined();
    expect(cfg.translations).toBeUndefined();
    expect(result.stdout).toContain("Site written to gitpagedocs/ (config.json, langs/, docs/, icon.svg).");
  });

  it("registers the languages in config.json and ships one UI-strings bundle per language", () => {
    const { languages } = project.json("gitpagedocs/config.json").site;
    expect(languages).toEqual({
      en: { enabled: true, path: "gitpagedocs/langs/en.json" },
      pt: { enabled: true, path: "gitpagedocs/langs/pt.json" },
      es: { enabled: true, path: "gitpagedocs/langs/es.json" },
    });
    expect(project.has("gitpagedocs/langs.json")).toBe(false);
    for (const { path: bundlePath } of Object.values<{ path: string }>(languages)) {
      const bundle = project.json(bundlePath);
      expect(typeof bundle.langmenu.menuOpen).toBe("string");
      expect(typeof bundle.translations.navigation.next).toBe("string");
    }
  });

  it("leaves the settings folder of the run untouched", () => {
    expect(existsSync(path.join(project.home, ".gitpagedocsconfig"))).toBe(false);
  });
});

describe("E2E: the installed command in a project", () => {
  it("writes the starting site around the settings, the texts and the icon of a site that is there", () => {
    const docsAccess = { enabled: true, publicKey: "0a1b2c" };
    const texts = '{ "langmenu": { "en": "Plain English" } }';
    const project = new Project({
      "gitpagedocs/config.json": JSON.stringify({ site: { name: "Handbook", docsAccess, defaultTheme: "aurora-light" }, versionControl: { versions: [] } }),
      "gitpagedocs/langs/en.json": texts,
      "gitpagedocs/icon.svg": "<svg/>",
    });

    const res = project.run("--owner", "acme", "--repo", "docs");

    expect(res.status).toBe(0);
    const { site, versionControl } = project.json("gitpagedocs/config.json");
    expect(site).toMatchObject({ name: "Handbook", docsAccess, defaultTheme: "aurora-light", projectLink: "https://github.com/acme/docs" });
    expect(site.languages).toBeUndefined();
    expect(versionControl.versions.map((version: { id: string }) => version.id)).toEqual(DOC_VERSIONS);
    expect(project.text("gitpagedocs/langs/en.json")).toBe(texts);
    expect(project.text("gitpagedocs/icon.svg")).toBe("<svg/>");
    expect(typeof project.json("gitpagedocs/langs/pt.json").langmenu.menuOpen).toBe("string");
  });

  it("--layoutconfig writes the layouts into the project", () => {
    const project = new Project();
    const res = project.run("--layoutconfig");
    expect(res.status).toBe(0);
    expect(project.has("gitpagelayouts/templates")).toBe(true);
    const catalog = project.json("gitpagelayouts/config.json");
    expect(catalog.layouts).toHaveLength(254);
    expect(catalog.fallbackLayoutIds).toEqual(["aurora-dark", "aurora-light"]);
    expect(project.has("gitpagelayouts/layoutsFallbackConfig.json")).toBe(false);
    expect(project.has("gitpagedocs/layouts")).toBe(false);
    expect(res.stdout).toContain("Layouts written to gitpagelayouts/.");
  });

  it("--layouts-dir generates into the requested folder and references it", () => {
    const project = new Project();
    const res = project.run("--layoutconfig", "--layouts-dir", "meus-temas", "--owner", "acme", "--repo", "docs");
    expect(res.status).toBe(0);
    expect(project.has("meus-temas/config.json")).toBe(true);
    const { site } = project.json("gitpagedocs/config.json");
    expect(site.layoutsConfigPath).toContain("meus-temas/config.json");
    expect(site.layoutsConfigPathTemplates).toContain("meus-temas/templates");
  });

  it("--push without owner/repo fails with a clear error (contract)", () => {
    const res = new Project().run("--push");
    expect(res.status).not.toBe(0);
    expect(res.stdout.toLowerCase()).toContain("owner");
  });

  it("docs verb injects an idempotent managed region into README", () => {
    const project = new Project({ "README.md": "# Temp\n\nManual.\n" });
    const first = project.run("docs");
    expect(first.status).toBe(0);
    const readme = project.text("README.md");
    expect(readme).toContain("Manual.");
    expect(readme).toContain("Supported AI providers");
    const second = project.run("docs");
    expect(second.stdout).toContain("already up to date");
  });
}, CLI_RUN_TIMEOUT_MS);
