import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { resolveFrameSandbox, resolveFrameSource } from "@/widgets/docs-shell/model/framed-page";

const SITE_REPOSITORY_VARIABLE = "NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY";
const SITE_COMMIT_VARIABLE = "NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT";
const SITE_REPOSITORY = { owner: "Vidigal-code", repo: "git-page-docs" };
const SITE_COMMIT = "0123456789abcdef0123456789abcdef01234567";
const OWN_PAGE = { href: "https://docs.example.com/guide/", sameOrigin: true };

beforeEach(() => {
  vi.stubEnv(SITE_REPOSITORY_VARIABLE, `${SITE_REPOSITORY.owner}/${SITE_REPOSITORY.repo}`);
  vi.stubEnv(SITE_COMMIT_VARIABLE, SITE_COMMIT);
});
afterEach(() => vi.unstubAllEnvs());

it("frames the pages of the site when the documentation is its own", () => {
  expect(resolveFrameSource({ source: "local" })).toBe("local");
  expect(resolveFrameSource({ source: "local", ...SITE_REPOSITORY })).toBe("local");
  expect(resolveFrameSource({ source: "local", owner: "someone", repo: "docs" })).toBe("local");
});

it("frames the pages of the site when it reads by its address the repository it was built from", () => {
  expect(resolveFrameSource({ source: "remote", ...SITE_REPOSITORY })).toBe("local");
  expect(resolveFrameSource({ source: "remote", owner: "vidigal-code", repo: "GIT-PAGE-DOCS" })).toBe("local");
});

it.each([
  ["another repository", { owner: "someone", repo: "docs" }],
  ["a fork of the site", { owner: "someone", repo: "git-page-docs" }],
  ["another repository of the same owner", { owner: "Vidigal-code", repo: "other-docs" }],
  ["a repository without a name", { owner: "Vidigal-code" }],
  ["a repository without an owner", { repo: "git-page-docs" }],
])("frames the pages of a visited repository when the site reads %s", (_what, repository) => {
  expect(resolveFrameSource({ source: "remote", ...repository })).toBe("remote");
});

it("frames the pages of a visited repository when the build named none, whichever is read", () => {
  vi.stubEnv(SITE_REPOSITORY_VARIABLE, "");

  expect(resolveFrameSource({ source: "remote", ...SITE_REPOSITORY })).toBe("remote");
});

it("frames the pages of a visited repository when the build named the repository of the site without its commit", () => {
  vi.stubEnv(SITE_COMMIT_VARIABLE, "");

  expect(resolveFrameSource({ source: "remote", ...SITE_REPOSITORY })).toBe("remote");
  expect(resolveFrameSandbox(resolveFrameSource({ source: "remote", ...SITE_REPOSITORY }), undefined).split(" ")).not.toContain("allow-same-origin");
});

it("gives a page of the site its origin only when the site itself names it", () => {
  const ofSite = resolveFrameSandbox(resolveFrameSource({ source: "remote", ...SITE_REPOSITORY }), OWN_PAGE).split(" ");
  const ofVisited = resolveFrameSandbox(resolveFrameSource({ source: "remote", owner: "someone", repo: "docs" }), OWN_PAGE).split(" ");

  expect(ofSite).toContain("allow-same-origin");
  expect(ofVisited).not.toContain("allow-same-origin");
  expect(ofVisited).toContain("allow-scripts");
});

it("gives an inline page its origin only when it is of the site", () => {
  const ofSite = resolveFrameSandbox(resolveFrameSource({ source: "remote", ...SITE_REPOSITORY }), undefined).split(" ");
  const ofFork = resolveFrameSandbox(resolveFrameSource({ source: "remote", owner: "someone", repo: "git-page-docs" }), undefined).split(" ");

  expect(ofSite).toContain("allow-same-origin");
  expect(ofFork).not.toContain("allow-same-origin");
});
