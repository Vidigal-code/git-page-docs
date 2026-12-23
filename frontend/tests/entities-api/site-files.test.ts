import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SITE = { owner: "Vidigal-code", repo: "git-page-docs" };
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const OTHER_COMMIT = "fedcba9876543210fedcba9876543210fedcba98";
const KEPT = { commit: COMMIT, files: { "gitpagedocs/config.json": "{}", "gitpagedocsconfig.json": null } };

type ReadSiteFile = typeof import("@/entities/docs/api/io/site-files").readSiteFile;

/** The reader as a page that has just opened has it: with nothing asked yet. */
async function openReader(): Promise<ReadSiteFile> {
  return (await import("@/entities/docs/api/io/site-files")).readSiteFile;
}

function answerWith(body: unknown, status = 200): ReturnType<typeof vi.fn> {
  const request = vi.fn(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", request);
  return request;
}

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

describe("what a site keeps of the repository it was built from", () => {
  it("is asked of the site once, at the commit of its build, however many files are read", async () => {
    const request = answerWith(KEPT);
    const readSiteFile = await openReader();

    await Promise.all([readSiteFile(SITE, "gitpagedocs/config.json"), readSiteFile(SITE, "gitpagedocsconfig.json"), readSiteFile(SITE, "docs/a.md")]);
    await readSiteFile(SITE, "gitpagedocs/config.json");

    expect(request).toHaveBeenCalledTimes(1);
    expect(String(request.mock.calls[0][0])).toBe(`/git-page-docs/site-files.json?commit=${COMMIT}`);
  });

  it("gives the text of a file, says a file the repository does not have is not there, and has no answer for what the build did not ask for", async () => {
    answerWith(KEPT);
    const readSiteFile = await openReader();

    expect(await readSiteFile(SITE, "gitpagedocs/config.json")).toBe("{}");
    expect(await readSiteFile(SITE, "gitpagedocsconfig.json")).toBeNull();
    expect(await readSiteFile(SITE, "docs/a.md")).toBeUndefined();
  });

  it.each(["toString", "constructor", "__proto__", "hasOwnProperty"])("has no answer for %s, which every object has and no build kept", async (name) => {
    answerWith(KEPT);
    const readSiteFile = await openReader();

    expect(await readSiteFile(SITE, name)).toBeUndefined();
  });

  it("answers for the repository of the site whatever the case of its owner and its name", async () => {
    answerWith(KEPT);
    const readSiteFile = await openReader();

    expect(await readSiteFile({ owner: "vidigal-code", repo: "Git-Page-Docs" }, "gitpagedocs/config.json")).toBe("{}");
  });

  it("is not asked for a repository the site was not built from", async () => {
    const request = answerWith(KEPT);
    const readSiteFile = await openReader();

    expect(await readSiteFile({ owner: "someone", repo: "docs" }, "gitpagedocs/config.json")).toBeUndefined();
    expect(await readSiteFile({}, "gitpagedocs/config.json")).toBeUndefined();
    expect(request).not.toHaveBeenCalled();
  });

  it("is not asked by a site built from no repository", async () => {
    vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT", "");
    const request = answerWith(KEPT);
    const readSiteFile = await openReader();

    expect(await readSiteFile(SITE, "gitpagedocs/config.json")).toBeUndefined();
    expect(request).not.toHaveBeenCalled();
  });

  it.each([
    ["is of another build", { ...KEPT, commit: OTHER_COMMIT }, 200],
    ["is not there", "Not found", 404],
    ["is not written as JSON", "<html></html>", 200],
    ["is a list", [KEPT], 200],
    ["names no commit", { files: KEPT.files }, 200],
    ["keeps no files", { commit: COMMIT }, 200],
    ["keeps its files in a list", { commit: COMMIT, files: ["a"] }, 200],
    ["keeps something that is neither a text nor nothing", { commit: COMMIT, files: { "gitpagedocs/config.json": 1 } }, 200],
    ["is nothing", null, 200],
  ])("has no answer when what the site keeps %s, so the hosts of the repository are asked", async (_reason, body, status) => {
    const request = answerWith(body, status);
    const readSiteFile = await openReader();

    expect(await readSiteFile(SITE, "gitpagedocs/config.json")).toBeUndefined();
    expect(await readSiteFile(SITE, "gitpagedocsconfig.json")).toBeUndefined();
    // What cannot be used is not asked for again while the page is open.
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("has no answer when the site cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    const readSiteFile = await openReader();

    expect(await readSiteFile(SITE, "gitpagedocs/config.json")).toBeUndefined();
  });

  it("is asked at the root of a site that is served there", async () => {
    vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_BASE_PATH", "");
    const request = answerWith(KEPT);
    const readSiteFile = await openReader();

    await readSiteFile(SITE, "gitpagedocs/config.json");

    expect(String(request.mock.calls[0][0])).toBe(`/site-files.json?commit=${COMMIT}`);
  });
});
