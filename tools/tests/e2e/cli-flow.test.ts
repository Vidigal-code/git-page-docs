import { describe, it, expect, beforeEach, afterEach } from "vitest";
import os from "node:os";
import path from "node:path";
import { mkdtempSync, rmSync, existsSync, writeFileSync, readFileSync, symlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { DOC_VERSIONS } from "../../../cli/contracts/doc-versions.mjs";

const REPO = process.cwd();
const CLI = path.resolve(REPO, "cli/index.mjs");
const CLEANUP_TIMEOUT_MS = 30_000;
// Each run writes the whole documentation tree; on a slow disk, beside the rest of the
// suite, one test took close to five minutes: ten leaves margin.
const CLI_RUN_TIMEOUT_MS = 600_000;

/**
 * Give a temp project a node_modules junction to the repo's, replicating an
 * installed package so the bin's `node --import tsx` resolves tsx from the temp
 * cwd (as npx provides for real users).
 */
function linkNodeModules(cwd: string): void {
  symlinkSync(path.join(REPO, "node_modules"), path.join(cwd, "node_modules"), process.platform === "win32" ? "junction" : "dir");
}

interface RunResult {
  stdout: string;
  status: number;
}

/** Run the real CLI bin in a given cwd; never throws (captures exit status). */
function runCli(args: string[], cwd: string): RunResult {
  try {
    const stdout = execFileSync(process.execPath, [CLI, ...args], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { stdout, status: 0 };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; status?: number };
    return { stdout: (err.stdout ?? "") + (err.stderr ?? ""), status: err.status ?? 1 };
  }
}

describe("E2E: CLI bin in a temp project", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(path.join(os.tmpdir(), "gpd-e2e-cli-"));
    linkNodeModules(dir);
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }), CLEANUP_TIMEOUT_MS);

  it("config-only (no args, non-TTY) generates the gitpagedocs contract", () => {
    const res = runCli([], dir);
    expect(res.status).toBe(0);
    expect(existsSync(path.join(dir, "gitpagedocs", "config.json"))).toBe(true);
    expect(existsSync(path.join(dir, "gitpagedocs", "docs", "versions", DOC_VERSIONS[0], "config.json"))).toBe(true);
    const cfg = JSON.parse(readFileSync(path.join(dir, "gitpagedocs", "config.json"), "utf8"));
    expect(cfg.site).toBeTruthy();
    expect(cfg.versionControl).toBeTruthy();
    expect(cfg.site.langmenu).toBeUndefined();
    expect(cfg.translations).toBeUndefined();
  });

  it("config-only toggles the languages in config.json and ships one UI-strings bundle per language", () => {
    const res = runCli([], dir);
    expect(res.status).toBe(0);
    const cfg = JSON.parse(readFileSync(path.join(dir, "gitpagedocs", "config.json"), "utf8"));
    expect(cfg.site.languages).toEqual({
      en: { enabled: true, path: "gitpagedocs/langs/en.json" },
      pt: { enabled: true, path: "gitpagedocs/langs/pt.json" },
      es: { enabled: true, path: "gitpagedocs/langs/es.json" },
    });
    expect(existsSync(path.join(dir, "gitpagedocs", "langs.json"))).toBe(false);
    for (const { path: bundlePath } of Object.values<{ path: string }>(cfg.site.languages)) {
      const bundle = JSON.parse(readFileSync(path.join(dir, bundlePath), "utf8"));
      expect(typeof bundle.langmenu.menuOpen).toBe("string");
      expect(typeof bundle.translations.navigation.next).toBe("string");
    }
    expect(res.stdout).toContain("site.languages");
  });

  it("--layoutconfig emits local layout templates into the standalone home", () => {
    const res = runCli(["--layoutconfig"], dir);
    expect(res.status).toBe(0);
    expect(existsSync(path.join(dir, "gitpagelayouts", "config.json"))).toBe(true);
    expect(existsSync(path.join(dir, "gitpagelayouts", "templates"))).toBe(true);
    const catalog = JSON.parse(readFileSync(path.join(dir, "gitpagelayouts/config.json"), "utf8"));
    expect(catalog.layouts).toHaveLength(174);
    expect(catalog.fallbackLayoutIds).toEqual(["aurora-dark", "aurora-light"]);
    expect(existsSync(path.join(dir, "gitpagelayouts/layoutsFallbackConfig.json"))).toBe(false);
    // The legacy folder is no longer generated.
    expect(existsSync(path.join(dir, "gitpagedocs", "layouts"))).toBe(false);
    expect(res.stdout).toContain("Local layouts generated");
  });

  it("--layouts-dir generates into the requested folder and references it", () => {
    const res = runCli(["--layoutconfig", "--layouts-dir", "meus-temas", "--owner", "acme", "--repo", "docs"], dir);
    expect(res.status).toBe(0);
    expect(existsSync(path.join(dir, "meus-temas", "config.json"))).toBe(true);
    const cfg = JSON.parse(readFileSync(path.join(dir, "gitpagedocs", "config.json"), "utf8"));
    expect(cfg.site.layoutsConfigPath).toContain("meus-temas/config.json");
    expect(cfg.site.layoutsConfigPathTemplates).toContain("meus-temas/templates");
  });

  it("--push without owner/repo fails with a clear error (contract)", () => {
    const res = runCli(["--push"], dir);
    expect(res.status).not.toBe(0);
    expect(res.stdout.toLowerCase()).toContain("owner");
  });

  it("docs verb injects an idempotent managed region into README", () => {
    writeFileSync(path.join(dir, "README.md"), "# Temp\n\nManual.\n", "utf8");
    const first = runCli(["docs"], dir);
    expect(first.status).toBe(0);
    const readme = readFileSync(path.join(dir, "README.md"), "utf8");
    expect(readme).toContain("Manual.");
    expect(readme).toContain("Supported AI providers");
    const second = runCli(["docs"], dir);
    expect(second.stdout).toContain("already up to date");
  });
}, CLI_RUN_TIMEOUT_MS);
