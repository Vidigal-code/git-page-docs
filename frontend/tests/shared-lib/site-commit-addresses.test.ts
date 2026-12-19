import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildGithubHeadCandidates, buildGithubRawCandidates } from "@/shared/lib/remote/github-url";

const SITE = { owner: "Vidigal-code", repo: "git-page-docs" };
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const SITE_AT_COMMIT = `https://raw.githubusercontent.com/Vidigal-code/git-page-docs/${COMMIT}`;
const SITE_MIRROR_AT_COMMIT = `https://cdn.jsdelivr.net/gh/Vidigal-code/git-page-docs@${COMMIT}`;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY", `${SITE.owner}/${SITE.repo}`);
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT", COMMIT);
});

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });

interface Answer { ok: boolean; status: number; text: () => Promise<string> }

const found = (text: string): Answer => ({ ok: true, status: 200, text: async () => text });
const missing: Answer = { ok: false, status: 404, text: async () => "" };

/** Answers each address with `answer`, and keeps the addresses that were asked for, in order. */
function stubRequests(answer: (url: string) => Answer): string[] {
  const asked: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    asked.push(String(input));
    return answer(String(input));
  }));
  return asked;
}

/** The reader of repository files, with no memory of an earlier test. */
async function loadReader() {
  return (await import("@/shared/api/fetch-client")).fetchRepoText;
}

describe("the addresses of a file of the repository a site was built from", () => {
  it("are of the commit of the build alone, on the host of the repository and on its mirror", () => {
    const expected = [`${SITE_AT_COMMIT}/gitpagedocs/config.json`, `${SITE_MIRROR_AT_COMMIT}/gitpagedocs/config.json`];

    expect(buildGithubRawCandidates(SITE.owner, SITE.repo, "/gitpagedocs/config.json")).toEqual(expected);
    expect(buildGithubHeadCandidates(SITE.owner, SITE.repo, "gitpagedocs/config.json")).toEqual(expected);
  });

  it("stay the ones of its branches for any other repository", () => {
    expect(buildGithubRawCandidates("someone", "docs", "a.json")).toEqual([
      "https://raw.githubusercontent.com/someone/docs/HEAD/a.json",
      "https://raw.githubusercontent.com/someone/docs/main/a.json",
      "https://raw.githubusercontent.com/someone/docs/master/a.json",
      "https://cdn.jsdelivr.net/gh/someone/docs@HEAD/a.json",
      "https://cdn.jsdelivr.net/gh/someone/docs@main/a.json",
      "https://cdn.jsdelivr.net/gh/someone/docs@master/a.json",
    ]);
    expect(buildGithubHeadCandidates("someone", "docs", "a.json")).toEqual([
      "https://raw.githubusercontent.com/someone/docs/HEAD/a.json",
      "https://cdn.jsdelivr.net/gh/someone/docs@HEAD/a.json",
    ]);
  });

  it("stay the ones of its branches when the build named no commit", () => {
    vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT", "");

    expect(buildGithubRawCandidates(SITE.owner, SITE.repo, "a.json")).toHaveLength(6);
    expect(buildGithubHeadCandidates(SITE.owner, SITE.repo, "a.json")[0]).toBe("https://raw.githubusercontent.com/Vidigal-code/git-page-docs/HEAD/a.json");
  });
});

describe("reading a file of the repository a site was built from", () => {
  it("asks for the commit of the build", async () => {
    const asked = stubRequests(() => found("content"));
    const fetchRepoText = await loadReader();

    expect(await fetchRepoText(SITE.owner, SITE.repo, "gitpagedocs/config.json")).toBe("content");
    expect(asked).toEqual([`${SITE_AT_COMMIT}/gitpagedocs/config.json`]);
  });

  it("asks the mirror for the same commit when the file is not answered, and no branch at all", async () => {
    const asked = stubRequests(() => missing);
    const fetchRepoText = await loadReader();

    expect(await fetchRepoText(SITE.owner, SITE.repo, "gitpagedocs/config.json")).toBeNull();
    expect(asked).toEqual([`${SITE_AT_COMMIT}/gitpagedocs/config.json`, `${SITE_MIRROR_AT_COMMIT}/gitpagedocs/config.json`]);
  });

  it("is not led to a branch by where another repository was last answered", async () => {
    const asked = stubRequests((url) => (url.includes("/someone/docs/master/") || url.includes(COMMIT) ? found("content") : missing));
    const fetchRepoText = await loadReader();

    await fetchRepoText("someone", "docs", "a.json");
    asked.length = 0;

    expect(await fetchRepoText(SITE.owner, SITE.repo, "b.json")).toBe("content");
    expect(asked).toEqual([`${SITE_AT_COMMIT}/b.json`]);
  });

  it("does not change where another repository is asked first", async () => {
    const asked = stubRequests((url) => (url.includes("cdn.jsdelivr.net") || url.includes("/someone/docs/HEAD/") ? found("content") : missing));
    const fetchRepoText = await loadReader();

    await fetchRepoText(SITE.owner, SITE.repo, "a.json");
    asked.length = 0;

    await fetchRepoText("someone", "docs", "b.json");
    expect(asked).toEqual(["https://raw.githubusercontent.com/someone/docs/HEAD/b.json"]);
  });
});
