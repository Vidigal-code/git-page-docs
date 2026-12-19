import { afterEach, describe, expect, it, vi } from "vitest";
import { isSiteRepository, resolveSiteCommit } from "@/shared/lib/site-repository";

const SITE_REPOSITORY_VARIABLE = "NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY";
const SITE_COMMIT_VARIABLE = "NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT";
const SITE = { owner: "Vidigal-code", repo: "git-page-docs" };
const COMMIT = "0123456789abcdef0123456789abcdef01234567";

/** A site whose build named `repository` and `commit`. */
function buildSite(repository: string | undefined, commit: string | undefined): void {
  vi.stubEnv(SITE_REPOSITORY_VARIABLE, repository);
  vi.stubEnv(SITE_COMMIT_VARIABLE, commit);
}

describe("the repository a site was built from", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is recognized whatever the case of its owner and of its name, and is read at the commit of the build", () => {
    buildSite("Vidigal-code/git-page-docs", COMMIT);

    expect(isSiteRepository(SITE)).toBe(true);
    expect(isSiteRepository({ owner: "vidigal-CODE", repo: "Git-Page-Docs" })).toBe(true);
    expect(resolveSiteCommit(SITE)).toBe(COMMIT);
    expect(resolveSiteCommit({ owner: "vidigal-CODE", repo: "Git-Page-Docs" })).toBe(COMMIT);
  });

  it.each([
    ["a fork", { owner: "someone", repo: "git-page-docs" }],
    ["another repository of the owner", { owner: "Vidigal-code", repo: "other-docs" }],
    ["a name that starts like it", { owner: "Vidigal-code", repo: "git-page-docs-fork" }],
    ["an owner that ends like it", { owner: "not-Vidigal-code", repo: "git-page-docs" }],
    ["both joined in the owner", { owner: "Vidigal-code/git-page-docs", repo: "" }],
    ["its owner and its name in each other's place", { owner: "git-page-docs", repo: "Vidigal-code" }],
    ["an owner written with an escape", { owner: "Vidigal%2Dcode", repo: "git-page-docs" }],
    ["a name with a space after it", { owner: "Vidigal-code", repo: "git-page-docs " }],
    ["a documentation without an owner", { repo: "git-page-docs" }],
    ["a documentation without a name", { owner: "Vidigal-code" }],
    ["a documentation of no repository", {}],
  ])("is not %s, which is read as it is", (_what, repository) => {
    buildSite("Vidigal-code/git-page-docs", COMMIT);

    expect(isSiteRepository(repository)).toBe(false);
    expect(resolveSiteCommit(repository)).toBeUndefined();
  });

  it.each([
    ["nothing", ""],
    ["blank text", "   "],
    ["an owner alone", "Vidigal-code"],
    ["an owner without a name", "Vidigal-code/"],
    ["a name without an owner", "/git-page-docs"],
    ["a longer path", "Vidigal-code/git-page-docs/extra"],
    ["a name GitHub would not write", "Vidigal code/git-page-docs"],
    ["no repository at all", undefined],
  ])("is none when the build named %s", (_what, named) => {
    buildSite(named, COMMIT);

    expect(isSiteRepository(SITE)).toBe(false);
    expect(isSiteRepository({ owner: "Vidigal code", repo: "git-page-docs" })).toBe(false);
    expect(isSiteRepository({ owner: "", repo: "" })).toBe(false);
  });

  it.each([
    ["no commit", undefined],
    ["an empty commit", ""],
    ["a short commit", "0123456"],
    ["a branch", "main"],
    ["a commit with a character that is not of one", "0123456789abcdef0123456789abcdef0123456g"],
    ["a commit followed by a path", `${COMMIT}/../main`],
    ["a longer name", `${COMMIT}0`],
  ])("is none when the build named %s, so nothing is read at a moving name", (_what, commit) => {
    buildSite("Vidigal-code/git-page-docs", commit);

    expect(isSiteRepository(SITE)).toBe(false);
    expect(resolveSiteCommit(SITE)).toBeUndefined();
  });

  it("accepts spaces around what the build wrote, and a commit in upper case", () => {
    buildSite("  Vidigal-code/git-page-docs \n", `  ${COMMIT.toUpperCase()} \n`);

    expect(isSiteRepository(SITE)).toBe(true);
    expect(resolveSiteCommit(SITE)).toBe(COMMIT);
  });
});
