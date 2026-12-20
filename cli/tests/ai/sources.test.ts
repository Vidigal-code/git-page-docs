import { describe, expect, it } from "vitest";
import { collectSources } from "../../src/ai/sources/collect";
import { type GitHubAddress, GitHubSources, parseGitHubAddress } from "../../src/ai/sources/github";
import { localSources } from "../../src/ai/sources/local";
import { readProjectText } from "../../src/ai/sources/project-text";
import { MAX_SOURCE_FILE_BYTES, isSourceFile } from "../../src/ai/sources/source-file";
import { webSource } from "../../src/ai/sources/web";
import { UsageError } from "../../src/errors";
import { FakeWeb } from "../support/fake-web";
import { tempFolder, writeFiles } from "../support/temp-folder";

const TREE = "https://api.github.com/repos/Ada/engine/git/trees";
const RAW = "https://raw.githubusercontent.com/Ada/engine";

/** What GitHub answers when it lists a repository; `truncated` is true when it cut the list. */
function listingOf(paths: Record<string, number>, { truncated }: { truncated: boolean }): string {
  const tree = Object.entries(paths).map(([path, size]) => ({ path, type: "blob", size }));
  return JSON.stringify({ sha: "abc", tree: [...tree, { path: "src", type: "tree" }], truncated });
}

function listing(paths: Record<string, number>): string {
  return listingOf(paths, { truncated: false });
}

/** The address a GitHub link names, which every link of these tests does. */
function address(link: string): GitHubAddress {
  const parsed = parseGitHubAddress(link);
  if (!parsed) throw new Error(`${link} is not a GitHub address`);
  return parsed;
}

describe("isSourceFile", () => {
  it("takes what someone wrote", () => {
    for (const file of ["README.md", "src/index.ts", "Dockerfile", "docs/guide.rst", "api/schema.graphql"]) expect(isSourceFile(file), file).toBe(true);
  });

  it("leaves out what was installed, built, generated or locked, and anything holding credentials", () => {
    const refused = ["node_modules/x/index.js", "dist/app.js", "gitpagedocs/config.json", "pnpm-lock.yaml", ".env", "config/.env.production", "keys/server.pem", "app.min.js", "logo.png"];
    for (const file of refused) expect(isSourceFile(file), file).toBe(false);
    expect(isSourceFile("data.json", MAX_SOURCE_FILE_BYTES + 1)).toBe(false);
  });

  it("leaves out the data files named after the secrets they keep, and no page or code about them", () => {
    for (const file of ["credentials.json", "config/secrets.yml", "Secrets.toml", "service-account.json", "serviceAccountKey.json", "src/secret.yaml"]) expect(isSourceFile(file), file).toBe(false);
    for (const file of ["src/credentials.ts", "docs/secrets.md", "src/secret-sharing.ts", "service-account.md"]) expect(isSourceFile(file), file).toBe(true);
  });
});

describe("localSources", () => {
  async function project(): Promise<string> {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, {
      "README.md": "# Engine",
      "src/b.ts": "export const b = 2;",
      "src/a.ts": "export const a = 1;",
      "src/logo.png": "binary",
      "node_modules/dep/index.js": "module.exports = 1;",
      "docs/api/config.json": "{}",
      ".env": "TOKEN=1",
    });
    return projectDir;
  }

  it("reads the files of a folder and of the folders inside it, named from the project", async () => {
    const projectDir = await project();

    const files = await localSources(".", { projectDir, excludedFolders: ["docs/api"] });

    expect(files.map((file) => file.name)).toEqual(["README.md", "src/a.ts", "src/b.ts"]);
    expect(await files[1].read()).toBe("export const a = 1;");
  });

  it("reads one file that is named, and refuses one that holds credentials", async () => {
    const projectDir = await project();

    expect((await localSources("src/a.ts", { projectDir, excludedFolders: [] })).map((file) => file.name)).toEqual(["src/a.ts"]);
    await expect(localSources(".env", { projectDir, excludedFolders: [] })).rejects.toThrow(/holds credentials/);
  });

  it("says which path of the project does not exist", async () => {
    await expect(localSources("lib", { projectDir: await project(), excludedFolders: [] })).rejects.toThrow(UsageError);
  });
});

describe("parseGitHubAddress", () => {
  it("reads a repository, a folder of it and one of its files", () => {
    expect(parseGitHubAddress("https://github.com/Ada/engine")).toEqual({ owner: "Ada", repo: "engine", kind: "repository", segments: [] });
    expect(parseGitHubAddress("https://github.com/Ada/engine.git")).toMatchObject({ repo: "engine", kind: "repository" });
    expect(parseGitHubAddress("https://github.com/Ada/engine/tree/main/cli/src/")).toEqual({ owner: "Ada", repo: "engine", kind: "tree", segments: ["main", "cli", "src"] });
    expect(parseGitHubAddress("https://github.com/Ada/engine/blob/main/README.md")).toMatchObject({ kind: "blob", segments: ["main", "README.md"] });
  });

  it("is not a repository address for any other page", () => {
    expect(parseGitHubAddress("https://github.com/Ada")).toBeUndefined();
    expect(parseGitHubAddress("https://github.com/Ada/engine/issues/3")).toBeUndefined();
    expect(parseGitHubAddress("https://example.com/Ada/engine")).toBeUndefined();
    expect(parseGitHubAddress("https://github.com/Ada/engine/tree/main/%E0%A4%A")).toBeUndefined();
    expect(parseGitHubAddress("src")).toBeUndefined();
  });
});

describe("GitHubSources", () => {
  const FILES = { "README.md": 20, "cli/src/main.ts": 300, "cli/logo.png": 900, "frontend/app.tsx": 50, "cli/dist/main.js": 10 };

  it("lists a repository once for every address of the same branch, and reads a file only when asked", async () => {
    const web = new FakeWeb({ [`${TREE}/main?recursive=1`]: listing(FILES), [`${RAW}/main/cli/src/main.ts`]: "console.log(1);" });
    const github = new GitHubSources({ fetch: web.fetch, env: {} });

    const cli = await github.sources(address("https://github.com/Ada/engine/tree/main/cli"));
    const all = await github.sources(address("https://github.com/Ada/engine/tree/main"));

    expect(cli.files.map((file) => file.name)).toEqual(["Ada/engine/cli/src/main.ts"]);
    expect(all.files.map((file) => file.name)).toEqual(["Ada/engine/README.md", "Ada/engine/cli/src/main.ts", "Ada/engine/frontend/app.tsx"]);
    expect(web.requested).toEqual([`${TREE}/main?recursive=1`]);
    expect(await cli.files[0].read()).toBe("console.log(1);");
  });

  it("reads the default branch of a repository that is named without one", async () => {
    const web = new FakeWeb({ [`${TREE}/HEAD?recursive=1`]: listing({ "README.md": 20 }), [`${RAW}/HEAD/README.md`]: "# Engine" });

    const { files } = await new GitHubSources({ fetch: web.fetch, env: {} }).sources(address("https://github.com/Ada/engine"));

    expect(await files[0].read()).toBe("# Engine");
  });

  it("finds the branch whose name holds a slash", async () => {
    const web = new FakeWeb({ [`${TREE}/feature?recursive=1`]: 404, [`${TREE}/feature%2Fdocs?recursive=1`]: listing({ "cli/a.ts": 1 }) });

    const { files } = await new GitHubSources({ fetch: web.fetch, env: {} }).sources(address("https://github.com/Ada/engine/tree/feature/docs/cli"));

    expect(files.map((file) => file.name)).toEqual(["Ada/engine/cli/a.ts"]);
  });

  it("reads one file that is named, whatever its extension", async () => {
    const web = new FakeWeb({ [`${TREE}/main?recursive=1`]: listing({ "cli/notes": 12 }), [`${RAW}/main/cli/notes`]: "plain notes" });

    const { files } = await new GitHubSources({ fetch: web.fetch, env: {} }).sources(address("https://github.com/Ada/engine/blob/main/cli/notes"));

    expect(await files[0].read()).toBe("plain notes");
  });

  it("sends the token of the environment, for a private repository or a higher limit", async () => {
    const web = new FakeWeb({ [`${TREE}/HEAD?recursive=1`]: listing({ "README.md": 20 }) });

    await new GitHubSources({ fetch: web.fetch, env: { GH_TOKEN: "ghp_test" } }).sources(address("https://github.com/Ada/engine"));

    expect(web.headersOf(`${TREE}/HEAD?recursive=1`).get("authorization")).toBe("Bearer ghp_test");
  });

  it("says that the listing is partial when GitHub cut it", async () => {
    const web = new FakeWeb({ [`${TREE}/HEAD?recursive=1`]: listingOf({ "README.md": 20 }, { truncated: true }) });

    const { notices } = await new GitHubSources({ fetch: web.fetch, env: {} }).sources(address("https://github.com/Ada/engine"));

    expect(notices).toEqual(["GitHub listed only part of Ada/engine: the repository is too large for one listing. Name its folders one by one to read all of them."]);
  });

  it("says what to do about a repository that is not found, a folder that is not there and a limit that was reached", async () => {
    const missing = new GitHubSources({ fetch: new FakeWeb({}).fetch, env: {} });
    const limited = new GitHubSources({ fetch: new FakeWeb({ [`${TREE}/HEAD?recursive=1`]: { status: 403, headers: { "x-ratelimit-remaining": "0" } } }).fetch, env: {} });
    const listed = new GitHubSources({ fetch: new FakeWeb({ [`${TREE}/main?recursive=1`]: listing(FILES) }).fetch, env: {} });

    await expect(missing.sources(address("https://github.com/Ada/engine"))).rejects.toThrow(/Ada\/engine was not found on GitHub.*GITHUB_TOKEN/);
    await expect(limited.sources(address("https://github.com/Ada/engine"))).rejects.toThrow(/limit of requests.*GITHUB_TOKEN/);
    await expect(listed.sources(address("https://github.com/Ada/engine/tree/main/server"))).rejects.toThrow(/"server" was not found in Ada\/engine/);
  });
});

describe("webSource", () => {
  it("reads a page as the text a person would read on it", async () => {
    const page = "<html><head><title>Guide</title><style>p { color: red; }</style><script>alert(1)</script></head><body><h1>Guide</h1><p>Install &amp; run.</p></body></html>";
    const web = new FakeWeb({ "https://example.com/guide": { body: page, headers: { "content-type": "text/html; charset=utf-8" } } });

    const file = await webSource("https://example.com/guide", web.fetch);

    expect(file.name).toBe("https://example.com/guide");
    expect(await file.read()).toBe("Guide\nGuide\nInstall & run.");
  });

  it("reads plain text as it is, and refuses what is not text", async () => {
    const web = new FakeWeb({
      "https://example.com/notes.txt": { body: "line 1\nline 2", headers: { "content-type": "text/plain" } },
      "https://example.com/logo.png": { body: "binary", headers: { "content-type": "image/png" } },
    });

    expect(await (await webSource("https://example.com/notes.txt", web.fetch)).read()).toBe("line 1\nline 2");
    await expect(webSource("https://example.com/logo.png", web.fetch)).rejects.toThrow(/is not text/);
    await expect(webSource("https://example.com/missing", web.fetch)).rejects.toThrow(/answered 404/);
  });
});

describe("readProjectText", () => {
  it("gives the text of every file a documentation is written from, by its path", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, { "README.md": "# Engine", "src/engine.py": "def ignite(): ...", "docs/guide.md": "Guide", ".env": "KEY=1" });

    expect(await readProjectText({ projectDir, excludedFolders: ["docs"] })).toEqual({
      documents: [
        { path: "README.md", content: "# Engine" },
        { path: "src/engine.py", content: "def ignite(): ..." },
      ],
      notices: [],
    });
  });

  it("reads the first files of a project with more text than a question can be compared with, and says so", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, { "a.md": "12345", "b.md": "12345", "c.md": "1" });

    const { documents, notices } = await readProjectText({ projectDir, excludedFolders: [] }, 10);

    expect(documents.map(({ path }) => path)).toEqual(["a.md", "b.md"]);
    expect(notices).toEqual([expect.stringContaining("Only 2 of the 3 files of the project were read")]);
  });
});

describe("collectSources", () => {
  it("joins what every path of a project names, each file once", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, { "README.md": "# Local", "src/a.ts": "a" });
    const web = new FakeWeb({ [`${TREE}/main?recursive=1`]: listing({ "README.md": 20, "cli/a.ts": 1 }) });

    const { files, notices } = await collectSources(["src", ".", "https://github.com/Ada/engine/tree/main/cli", "https://github.com/Ada/engine/tree/main"], {
      projectDir,
      excludedFolders: [],
      fetch: web.fetch,
      env: {},
    });

    expect(files.map((file) => file.name)).toEqual(["src/a.ts", "README.md", "Ada/engine/cli/a.ts", "Ada/engine/README.md"]);
    expect(notices).toEqual([]);
  });

  it("stops when the paths hold nothing that can be documented", async () => {
    const projectDir = await tempFolder();
    await writeFiles(projectDir, { "logo.png": "binary" });

    await expect(collectSources(["."], { projectDir, excludedFolders: [], fetch: new FakeWeb({}).fetch, env: {} })).rejects.toThrow(/Nothing to document was found/);
  });
});
