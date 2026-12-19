import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readRepositoryFile } from "@/entities/docs/api/io/project-repository";
import { resolveDocumentUrl } from "@/entities/docs/lib/media/resolve-document-url";

const SITE = { owner: "Vidigal-code", repo: "git-page-docs" };
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const SITE_AT_COMMIT = `https://raw.githubusercontent.com/Vidigal-code/git-page-docs/${COMMIT}`;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY", `${SITE.owner}/${SITE.repo}`);
  vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT", COMMIT);
});

afterEach(() => vi.unstubAllEnvs());

it("looks for a file that may not exist at the commit of the build, and takes not found as the answer", async () => {
  const asked: string[] = [];
  const request = async (url: string) => {
    asked.push(url);
    return new Response("", { status: 404 });
  };

  expect(await readRepositoryFile(SITE, "gitpagedocsconfig.json", request)).toBeNull();
  expect(asked).toEqual([`${SITE_AT_COMMIT}/gitpagedocsconfig.json`]);
});

it("gives a media file of the repository the site was built from the address of the commit of the build", () => {
  const visited = resolveDocumentUrl("videos/demo.mp4", { source: "remote", owner: "someone", repo: "docs" });

  expect(visited).toContain("https://raw.githubusercontent.com/someone/docs/HEAD/");
  expect(resolveDocumentUrl("videos/demo.mp4", { source: "remote", ...SITE })).toBe(visited.replace("/someone/docs/HEAD/", `/Vidigal-code/git-page-docs/${COMMIT}/`));
});
