import { UsageError } from "../../errors";
import { sourceRequest } from "./request";
import { type SourceFile, isSecretFile, isSourceFile } from "./source-file";

const GITHUB_HOSTS: ReadonlySet<string> = new Set(["github.com", "www.github.com"]);
const API_ROOT = "https://api.github.com";
const RAW_ROOT = "https://raw.githubusercontent.com";
/** Variables a GitHub token is read from, for a private repository or a higher limit of requests. */
const TOKEN_VARIABLES = ["GITHUB_TOKEN", "GH_TOKEN"] as const;
/** What a repository named without a branch is read at: its default branch. */
const DEFAULT_REF = "HEAD";
/** The name of a branch may hold slashes: this many leading segments of an address are tried as the branch. */
const MOST_REF_SEGMENTS = 4;
const NOT_FOUND = 404;
const LIMIT_STATUSES: ReadonlySet<number> = new Set([403, 429]);
const REMAINING_HEADER = "x-ratelimit-remaining";
const ADDRESS_KINDS = { tree: "tree", blob: "blob" } as const;

/** An address of GitHub that names a repository, one of its folders or one of its files. */
export interface GitHubAddress {
  owner: string;
  repo: string;
  kind: "repository" | "tree" | "blob";
  /** What follows `tree/` or `blob/`: the branch, tag or commit, then the path under it. */
  segments: string[];
}

export interface GitHubSourcesOptions {
  fetch: typeof fetch;
  env: NodeJS.ProcessEnv;
}

/** The files an address names, and what the person should know about how they were read. */
export interface RemoteFiles {
  files: SourceFile[];
  notices: string[];
}

interface ListedFile {
  path: string;
  size?: number;
}

interface Listing {
  files: ListedFile[];
  /** GitHub left files out: the repository is too large for one listing. */
  truncated: boolean;
}

/** A place in a repository: the branch, tag or commit and the path under it. */
interface Place {
  ref: string;
  path: string;
  listing: Listing;
}

/** The segments of the path of an address; none when one of them is not well formed. */
function segmentsOf(pathname: string): string[] {
  try {
    return pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch (error) {
    if (error instanceof URIError) return [];
    throw error;
  }
}

/** The repository address a text names; nothing for any other text or page. */
export function parseGitHubAddress(written: string): GitHubAddress | undefined {
  if (!URL.canParse(written)) return undefined;
  const { hostname, pathname } = new URL(written);
  if (!GITHUB_HOSTS.has(hostname.toLowerCase())) return undefined;
  const [owner, repository, kind, ...segments] = segmentsOf(pathname);
  if (!owner || !repository) return undefined;
  const repo = repository.replace(/\.git$/, "");
  if (kind === undefined) return { owner, repo, kind: "repository", segments: [] };
  if (kind !== ADDRESS_KINDS.tree && kind !== ADDRESS_KINDS.blob) return undefined;
  return segments.length > 0 ? { owner, repo, kind, segments } : undefined;
}

function encoded(pathWithSlashes: string): string {
  return pathWithSlashes.split("/").map(encodeURIComponent).join("/");
}

function isListedFile(entry: unknown): entry is ListedFile & { type: string } {
  return typeof entry === "object" && entry !== null && "path" in entry && typeof entry.path === "string" && "type" in entry && entry.type === "blob";
}

function readListing(answer: unknown): Listing {
  const tree = typeof answer === "object" && answer !== null && "tree" in answer && Array.isArray(answer.tree) ? answer.tree : [];
  const truncated = typeof answer === "object" && answer !== null && "truncated" in answer && answer.truncated === true;
  return { files: tree.filter(isListedFile).map(({ path, size }) => ({ path, size })), truncated };
}

/**
 * Reads repositories of GitHub the way a person browses them: one listing per
 * repository and branch, then each file when a page needs it. Nothing is
 * cloned and nothing is written.
 */
export class GitHubSources {
  private readonly listings = new Map<string, Promise<Listing | undefined>>();

  constructor(private readonly options: GitHubSourcesOptions) {}

  /** The source files an address names: a whole repository, a folder of it or one file. */
  async sources(address: GitHubAddress): Promise<RemoteFiles> {
    const { owner, repo } = address;
    const place = await this.find(address);
    const notices = place.listing.truncated
      ? [`GitHub listed only part of ${owner}/${repo}: the repository is too large for one listing. Name its folders one by one to read all of them.`]
      : [];
    return { files: this.filesAt(address, place), notices };
  }

  private filesAt(address: GitHubAddress, { ref, path, listing }: Place): SourceFile[] {
    const { owner, repo } = address;
    const source = (file: ListedFile): SourceFile => ({
      name: `${owner}/${repo}/${file.path}`,
      size: file.size,
      read: () => this.text(`${RAW_ROOT}/${owner}/${repo}/${encoded(ref)}/${encoded(file.path)}`),
    });
    if (address.kind === ADDRESS_KINDS.blob) {
      const named = listing.files.find((file) => file.path === path);
      if (!named) throw new UsageError(`"${path}" was not found in ${owner}/${repo} (${ref}).`);
      // A file named on purpose is read whatever its extension, unless it holds credentials.
      if (isSecretFile(path)) throw new UsageError(`"${path}" of ${owner}/${repo} holds credentials: it is never sent to a model.`);
      return [source(named)];
    }
    const inFolder = path === "" ? listing.files : listing.files.filter((file) => file.path.startsWith(`${path}/`));
    if (inFolder.length === 0 && path !== "") throw new UsageError(`"${path}" was not found in ${owner}/${repo} (${ref}).`);
    return inFolder.filter((file) => isSourceFile(file.path, file.size)).map(source);
  }

  /** Tells the branch from the path in an address, by asking GitHub which leading segments name something it has. */
  private async find(address: GitHubAddress): Promise<Place> {
    const { owner, repo, segments } = address;
    if (address.kind === "repository") {
      const listing = await this.listing(address, DEFAULT_REF);
      if (listing) return { ref: DEFAULT_REF, path: "", listing };
    }
    for (let count = 1; count <= Math.min(segments.length, MOST_REF_SEGMENTS); count += 1) {
      const ref = segments.slice(0, count).join("/");
      const listing = await this.listing(address, ref);
      if (listing) return { ref, path: segments.slice(count).join("/"), listing };
    }
    throw new UsageError(`${owner}/${repo} was not found on GitHub, or it is private: set ${TOKEN_VARIABLES[0]} to read a private repository.`);
  }

  /** Every file of a repository at a branch, tag or commit; nothing when GitHub has no such thing. Asked once per run. */
  private listing({ owner, repo }: GitHubAddress, ref: string): Promise<Listing | undefined> {
    const address = `${API_ROOT}/repos/${owner}/${repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`;
    const known = this.listings.get(address);
    if (known) return known;
    const asked = this.request(address, "application/vnd.github+json").then(async (response) => {
      if (response.status === NOT_FOUND) return undefined;
      if (!response.ok) throw new UsageError(`GitHub answered ${response.status} to the listing of ${owner}/${repo}.`);
      return readListing(await response.json());
    });
    this.listings.set(address, asked);
    return asked;
  }

  private async text(address: string): Promise<string> {
    const response = await this.request(address, "text/plain");
    if (!response.ok) throw new UsageError(`GitHub answered ${response.status} to ${address}.`);
    return response.text();
  }

  private async request(address: string, accept: string): Promise<Response> {
    const token = TOKEN_VARIABLES.map((name) => this.options.env[name]?.trim()).find(Boolean);
    const headers: Record<string, string> = { Accept: accept };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await this.options.fetch(address, sourceRequest(headers));
    if (LIMIT_STATUSES.has(response.status) && response.headers.get(REMAINING_HEADER) === "0") {
      throw new UsageError(`GitHub refused the request: the limit of requests of this hour was reached. Set ${TOKEN_VARIABLES[0]} for a higher limit, or try again later.`);
    }
    return response;
  }
}
