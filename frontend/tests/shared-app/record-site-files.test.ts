import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { recordSiteFiles } from "@/processes/site-files";
import { SITE_FILES_PATH } from "@/shared/config/constants";

const SITE = "Vidigal-code/git-page-docs";
const UNKNOWN_COMMIT = "0123456789abcdef0123456789abcdef01234567";
/** The clone is made by several runs of git, each of which takes a while on a busy machine. */
const CLONE_TIMEOUT_MS = 60_000;
const MAIN = "gitpagedocs/config.json";
const VERSION = "gitpagedocs/docs/versions/1.0.0/";
const FILES: Readonly<Record<string, string>> = {
  [MAIN]: JSON.stringify({ site: { name: "Committed", defaultLanguage: "en" }, versionControl: { versions: [{ id: "1.0.0", path: `${VERSION}config.json` }] } }),
  [`${VERSION}config.json`]: JSON.stringify({
    routesMd: [{ id: 1, title: { en: "Intro" }, path: { en: `${VERSION}en/md/intro.md` } }],
    menusHeaderMd: [{ id: 1, en: { title: "Intro", pathClick: `${VERSION}en/md/intro.md` } }],
  }),
  [`${VERSION}en/md/intro.md`]: "# Committed",
};

const git = (cwd: string, ...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

function write(root: string, file: string, text: string): void {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text, "utf8");
}

let clone: string;
let commit: string;

beforeAll(() => {
  clone = mkdtempSync(path.join(tmpdir(), "gpd-site-files-"));
  git(clone, "init", "-q");
  git(clone, "config", "core.autocrlf", "false");
  for (const [file, text] of Object.entries(FILES)) write(clone, file, text);
  git(clone, "add", "-A");
  git(clone, "-c", "user.name=Test", "-c", "user.email=test@example.test", "commit", "-q", "-m", "first");
  commit = git(clone, "rev-parse", "HEAD");
  // What the folder holds after the commit is not what the site was built from.
  write(clone, `${VERSION}en/md/intro.md`, "# Rewritten");
}, CLONE_TIMEOUT_MS);

afterAll(() => rmSync(clone, { recursive: true, force: true }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function buildFrom(builtCommit: string, checkout: string | undefined): void {
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY", SITE);
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT", builtCommit);
  vi.stubEnv("GITHUB_WORKSPACE", checkout);
}

describe("what a site keeps of its own repository while it is built", () => {
  it("is what its documentation asks for, as the commit of the build holds it, read from the checkout of the workflow", async () => {
    buildFrom(commit, clone);

    const kept = await recordSiteFiles();

    expect(kept.commit).toBe(commit);
    expect(kept.files[MAIN]).toBe(FILES[MAIN]);
    expect(kept.files[`${VERSION}en/md/intro.md`]).toBe("# Committed");
    expect(kept.files["gitpagedocsconfig.json"]).toBeNull();
  });

  it("is read from the folder the site is built in when the workflow names no checkout", async () => {
    buildFrom(commit, undefined);
    vi.spyOn(process, "cwd").mockReturnValue(path.join(clone, "gitpagedocs"));

    const kept = await recordSiteFiles();

    expect(kept.files[`${VERSION}en/md/intro.md`]).toBe("# Committed");
  });

  it("is nothing when no clone has the commit of the build, so the page asks the hosts of the repository", async () => {
    buildFrom(UNKNOWN_COMMIT, clone);

    expect(await recordSiteFiles()).toEqual({ commit: UNKNOWN_COMMIT, files: {} });
  });

  it("is nothing for a site built from no repository", async () => {
    vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY", "");
    vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT", "");
    vi.stubEnv("GITHUB_WORKSPACE", clone);

    expect(await recordSiteFiles()).toEqual({ commit: "", files: {} });
  });
});

describe("the address a site serves what it kept at", () => {
  it("is the one its page asks, written once while the site is built", async () => {
    vi.resetModules();
    vi.doMock("@/processes/site-files", () => ({ recordSiteFiles: async () => ({ commit: UNKNOWN_COMMIT, files: { [MAIN]: "{}", "gitpagedocsconfig.json": null } }) }));
    const route = await import("@/app/site-files.json/route");

    const response = await route.GET();

    expect(route.dynamic).toBe("force-static");
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({ commit: UNKNOWN_COMMIT, files: { [MAIN]: "{}", "gitpagedocsconfig.json": null } });
    vi.doUnmock("@/processes/site-files");
  });

  it("is a file of the site, where the routes of the site are", () => {
    expect(SITE_FILES_PATH).toBe("/site-files.json");
    expect(existsSync(path.resolve(`frontend/src/app${SITE_FILES_PATH}/route.ts`))).toBe(true);
  });
});
