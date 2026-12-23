import { PROJECT_FILE_NAMES } from "@gitpagedocs/tools/config-format";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { recordRepositoryFiles } from "@/entities/docs/api/record-repository-files";
import { repoKeyFromUrl } from "./test-helpers";

const SITE = { owner: "Vidigal-code", repo: "git-page-docs" };
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const MAIN = "gitpagedocs/config.json";
const VERSION = "gitpagedocs/docs/versions/1.0.0/";
const OLD_VERSION = "gitpagedocs/docs/versions/0.9.0/";
const INDEX = "gitpagelayouts/config.json";
const TEMPLATE = "gitpagelayouts/templates/ocean-dark.json";
const OCEAN = { id: "ocean-dark", name: "Ocean Dark", author: "t", version: "1.0.0", mode: "dark", supportsLightAndDarkModes: false, colors: { background: "#012345" }, typography: {}, components: {}, animations: {} };

const PROJECT: Readonly<Record<string, string>> = {
  [MAIN]: JSON.stringify({
    site: { name: "Kept", defaultLanguage: "en" },
    versionControl: { versions: [{ id: "1.0.0", path: `${VERSION}config.json` }, { id: "0.9.0", path: `${OLD_VERSION}config.json` }] },
  }),
  [`${VERSION}config.json`]: JSON.stringify({
    routesMd: [{ id: 1, title: { en: "Intro", pt: "Introdução" }, path: { en: `${VERSION}en/md/intro.md`, pt: `${VERSION}pt/md/intro.md` } }],
    menusHeaderMd: [{ id: 1, en: { title: "Intro", pathClick: `${VERSION}en/md/intro.md` }, pt: { title: "Introdução", pathClick: `${VERSION}pt/md/intro.md` } }],
  }),
  [`${VERSION}en/md/intro.md`]: "# Hello",
  [`${VERSION}pt/md/intro.md`]: "# Olá",
  [`${OLD_VERSION}config.json`]: JSON.stringify({
    routesMd: [{ id: 1, title: { en: "Old" }, path: { en: `${OLD_VERSION}en/md/old.md` } }],
    menusHeaderMd: [{ id: 1, en: { title: "Old", pathClick: `${OLD_VERSION}en/md/old.md` } }],
  }),
  [`${OLD_VERSION}en/md/old.md`]: "# Old",
  [INDEX]: JSON.stringify({ layouts: [{ id: "ocean-dark", name: "Ocean Dark", author: "t", mode: "dark", file: "templates/ocean-dark.json" }] }),
  [TEMPLATE]: JSON.stringify(OCEAN),
};

/** A commit that holds `files`, and cannot answer for the paths of `unanswered`. */
const commitOf = (files: Readonly<Record<string, string>>, unanswered: readonly string[] = []) => async (path: string): Promise<string | null | undefined> => {
  if (unanswered.includes(path)) return undefined;
  return Object.hasOwn(files, path) ? files[path] : null;
};

interface Asked {
  /** What was asked of the site itself. */
  site: string[];
  /** What was asked of the hosts of a repository, as `owner/repo/path`. */
  hosts: string[];
}

/** A site that serves what its build kept, and the hosts of the repositories, which hold `repositories`. */
function stubSite(kept: unknown, repositories: Readonly<Record<string, string>>): Asked {
  const asked: Asked = { site: [], hosts: [] };
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const key = repoKeyFromUrl(url);
    if (key === null) {
      asked.site.push(url);
      return kept === undefined ? new Response("Not found", { status: 404 }) : new Response(JSON.stringify(kept));
    }
    asked.hosts.push(key);
    return key in repositories ? new Response(repositories[key]) : new Response("", { status: 404 });
  }));
  return asked;
}

const inRepository = ({ owner, repo }: typeof SITE, files: Readonly<Record<string, string>>): Record<string, string> =>
  Object.fromEntries(Object.entries(files).map(([path, text]) => [`${owner}/${repo}/${path}`, text]));

type Loader = typeof import("@/entities/docs/api/load-remote-docs-data-client");

/** The loader as a page that has just opened has it: with nothing asked of the site yet. */
const openLoader = (): Promise<Loader> => import("@/entities/docs/api/load-remote-docs-data-client");

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY", `${SITE.owner}/${SITE.repo}`);
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT", COMMIT);
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_BASE_PATH", "/git-page-docs");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("what a build keeps of the repository its site is built from", () => {
  it("is what the documentation asks for while it loads: its settings, the pages of each language and its layouts, as the commit holds them", async () => {
    const kept = await recordRepositoryFiles(SITE, commitOf(PROJECT));

    for (const path of [MAIN, `${VERSION}config.json`, `${VERSION}en/md/intro.md`, `${VERSION}pt/md/intro.md`, INDEX, TEMPLATE]) {
      expect(kept[path], path).toBe(PROJECT[path]);
    }
  });

  it("says the repository has no project file, so its page does not look for one", async () => {
    const kept = await recordRepositoryFiles(SITE, commitOf(PROJECT));

    for (const name of PROJECT_FILE_NAMES) expect(kept[name], name).toBeNull();
  });

  it("leaves out the versions the documentation does not open with, which are read when a reader opens them", async () => {
    const kept = await recordRepositoryFiles(SITE, commitOf(PROJECT));

    expect(Object.keys(kept).filter((path) => path.startsWith(OLD_VERSION))).toEqual([]);
  });

  it("leaves out a file the commit cannot answer for, and keeps the rest", async () => {
    const unanswered = `${VERSION}pt/md/intro.md`;

    const kept = await recordRepositoryFiles(SITE, commitOf(PROJECT, [unanswered]));

    expect(Object.hasOwn(kept, unanswered)).toBe(false);
    expect(kept[`${VERSION}en/md/intro.md`]).toBe("# Hello");
  });

  it.each([
    ["a repository with layouts of its own", PROJECT],
    ["a repository drawn with the official layouts", Object.fromEntries(Object.entries(PROJECT).filter(([path]) => !path.startsWith("gitpagelayouts/")))],
    ["a repository with no documentation", {}],
  ])("asks no host while it reads %s", async (_name, files) => {
    const request = vi.fn(async () => new Response("", { status: 404 }));
    vi.stubGlobal("fetch", request);

    await recordRepositoryFiles(SITE, commitOf(files));

    expect(request).not.toHaveBeenCalled();
  });

  it("keeps what was read when the documentation cannot be loaded to its end, so the site is still built", async () => {
    const read = commitOf(PROJECT);
    const stopping = async (path: string): Promise<string | null | undefined> => {
      if (path === `${VERSION}config.json`) throw new Error("The clone stopped answering.");
      return read(path);
    };

    const kept = await recordRepositoryFiles(SITE, stopping);

    expect(kept[MAIN]).toBe(PROJECT[MAIN]);
    expect(Object.hasOwn(kept, `${VERSION}config.json`)).toBe(false);
  });

  it("keeps a path named like something every object has as one more path", async () => {
    const odd = "__proto__";
    const files = { [MAIN]: JSON.stringify({ site: { name: "Odd", defaultLanguage: "en" }, versionControl: { versions: [{ id: "1.0.0", path: odd }] } }) };

    const kept = await recordRepositoryFiles(SITE, commitOf(files));

    expect(Object.hasOwn(kept, odd)).toBe(true);
    expect(Object.getOwnPropertyDescriptor(kept, odd)?.value).toBeNull();
    expect(Object.getPrototypeOf(kept)).toBe(Object.prototype);
  });
});

describe("the page of the repository a site was built from", () => {
  it("loads from what the build kept, without asking the hosts of the repository for anything", async () => {
    const asked = stubSite({ commit: COMMIT, files: await recordRepositoryFiles(SITE, commitOf(PROJECT)) }, {});
    const { findRepositoryDocs, loadRemoteDocsData } = await openLoader();

    expect(await findRepositoryDocs(SITE.owner, SITE.repo)).toEqual({ installed: true });
    const data = await loadRemoteDocsData(SITE.owner, SITE.repo, undefined, "pt");

    expect(data?.pages[0].md?.markdownByLanguage.en).toContain("Hello");
    expect(data?.pages[0].md?.markdownByLanguage.pt).toContain("Olá");
    expect(data?.activeVersionId).toBe("1.0.0");
    expect(data?.themes["ocean-dark"]?.colors.background).toBe(OCEAN.colors.background);
    expect(data?.layoutsIssues).toBeUndefined();
    expect(asked.hosts).toEqual([]);
    expect(asked.site).toEqual([`/git-page-docs/site-files.json?commit=${COMMIT}`]);
  });

  it("asks the hosts only for what the build did not read, such as a version a reader opens", async () => {
    const asked = stubSite({ commit: COMMIT, files: await recordRepositoryFiles(SITE, commitOf(PROJECT)) }, inRepository(SITE, PROJECT));
    const { loadRemoteDocsData } = await openLoader();

    const data = await loadRemoteDocsData(SITE.owner, SITE.repo, "0.9.0");

    expect(data?.activeVersionId).toBe("0.9.0");
    expect(data?.pages[0].md?.markdownByLanguage.en).toContain("Old");
    expect(asked.hosts.length).toBeGreaterThan(0);
    expect(asked.hosts.filter((key) => !key.startsWith(`${SITE.owner}/${SITE.repo}/${OLD_VERSION}`))).toEqual([]);
  });

  it("asks the hosts for everything when the site keeps nothing", async () => {
    const asked = stubSite(undefined, inRepository(SITE, PROJECT));
    const { findRepositoryDocs, loadRemoteDocsData } = await openLoader();

    expect(await findRepositoryDocs(SITE.owner, SITE.repo)).toEqual({ installed: true });
    const data = await loadRemoteDocsData(SITE.owner, SITE.repo);

    expect(data?.pages[0].md?.markdownByLanguage.en).toContain("Hello");
    expect(asked.hosts).toContain(`${SITE.owner}/${SITE.repo}/${MAIN}`);
    // What the site does not keep is asked for once, not before every file.
    expect(asked.site).toHaveLength(1);
  });

  it("says a repository with no documentation has none without asking its hosts, when the build kept that", async () => {
    const asked = stubSite({ commit: COMMIT, files: await recordRepositoryFiles(SITE, commitOf({})) }, {});
    const { findRepositoryDocs } = await openLoader();

    expect(await findRepositoryDocs(SITE.owner, SITE.repo)).toEqual({ installed: false });
    expect(asked.hosts).toEqual([]);
  });
});

describe("the page of any other repository", () => {
  const VISITED = { owner: "someone", repo: "docs" };

  it("reads it from its hosts, and asks the site for nothing", async () => {
    const asked = stubSite({ commit: COMMIT, files: await recordRepositoryFiles(SITE, commitOf(PROJECT)) }, inRepository(VISITED, PROJECT));
    const { findRepositoryDocs, loadRemoteDocsData } = await openLoader();

    expect(await findRepositoryDocs(VISITED.owner, VISITED.repo)).toEqual({ installed: true });
    const data = await loadRemoteDocsData(VISITED.owner, VISITED.repo);

    expect(data?.pages[0].md?.markdownByLanguage.en).toContain("Hello");
    expect(asked.site).toEqual([]);
    expect(asked.hosts).toContain(`${VISITED.owner}/${VISITED.repo}/${MAIN}`);
  });
});
