import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { FileService } from "../src/filesystem/file-service";
import { isProtectedPath } from "../src/filesystem/protected-paths";
import { ValidationError } from "../src/errors/app-error";

describe("isProtectedPath", () => {
  it.each([
    ".env", ".env.local", "apps/web/.env.production", ".ENV", ".npmrc", ".netrc", ".pypirc",
    "keys/server.pem", "certs/site.KEY", "store.p12", "store.pfx", "home/id_rsa", "home/id_ed25519",
    ".git/config", ".GIT/hooks/pre-commit", ".git", ".env.", ".env::$DATA", ".git./config",
    ".git\\config", "apps\\web\\.env", "keys\\server.pem",
    "credentials.json", "config/secrets.yml", "Secret.TOML", "service-account.json", "keys/service_account_key.json",
  ])("denies reading %s", (candidate) => {
    expect(isProtectedPath(candidate, "read")).toBe(true);
    expect(isProtectedPath(candidate, "write")).toBe(true);
  });

  it.each([
    ".env.example", ".env.sample", ".env.template", "docs/environment.md", "src/keyboard.ts",
    ".gitignore", ".github/workflows/ci.yml", "README.md", "docs/.gitkeep", "monkey.md",
    "src/secrets.ts", "docs/credentials.md", "secrets-guide.json",
  ])("allows reading %s", (candidate) => {
    expect(isProtectedPath(candidate, "read")).toBe(false);
  });

  it("denies writing workflow definitions while leaving the rest of .github writable", () => {
    expect(isProtectedPath(".github/workflows/ci.yml", "write")).toBe(true);
    expect(isProtectedPath(".GitHub/Workflows/ci.yml", "write")).toBe(true);
    expect(isProtectedPath(".github/ISSUE_TEMPLATE.md", "write")).toBe(false);
    expect(isProtectedPath(".gitignore", "write")).toBe(false);
  });
});

describe("FileService protected paths", () => {
  let dir: string;
  let files: FileService;

  beforeEach(() => {
    dir = mkdtempSync(path.join(os.tmpdir(), "gpd-protected-"));
    mkdirSync(path.join(dir, ".git", "hooks"), { recursive: true });
    mkdirSync(path.join(dir, "docs"));
    writeFileSync(path.join(dir, ".env"), "API_KEY=fixture-secret\n", "utf8");
    writeFileSync(path.join(dir, ".git", "config"), "[core]\n", "utf8");
    writeFileSync(path.join(dir, "docs", "guide.md"), "fixture-secret is mentioned here\n", "utf8");
    files = new FileService(dir);
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("refuses to read secret files and repository internals", async () => {
    await expect(files.read(".env")).rejects.toThrow(ValidationError);
    await expect(files.read(".git/config")).rejects.toThrow(/protected path/);
    await expect(files.list(".git")).rejects.toThrow(ValidationError);
  });

  it("refuses to write secret files, repository internals and workflow definitions", async () => {
    await expect(files.write(".env", "X=1\n")).rejects.toThrow(ValidationError);
    await expect(files.write(".git/hooks/pre-commit", "#!/bin/sh\n")).rejects.toThrow(ValidationError);
    await expect(files.write(".github/workflows/ci.yml", "on: push\n")).rejects.toThrow(ValidationError);
    expect(existsSync(path.join(dir, ".git", "hooks", "pre-commit"))).toBe(false);
    expect(existsSync(path.join(dir, ".github"))).toBe(false);
  });

  it("leaves secret files out of search results", async () => {
    const matches = await files.search("fixture-secret");
    expect(matches.map((match) => match.file)).toEqual(["docs/guide.md"]);
    expect(await files.search("fixture-secret", { extension: ".env" })).toEqual([]);
  });

  it("refuses a link that resolves to a protected file", async () => {
    try {
      symlinkSync(path.join(dir, ".env"), path.join(dir, "docs", "settings.md"), "file");
    } catch {
      return; // Creating file links needs a privilege this machine does not grant.
    }
    await expect(files.read("docs/settings.md")).rejects.toThrow(ValidationError);
  });

  it("reads the text files of the project without the protected, binary or oversized ones", async () => {
    writeFileSync(path.join(dir, "big.md"), "x".repeat(5_000), "utf8");
    writeFileSync(path.join(dir, "logo.png"), "not text", "utf8");

    const texts = await files.readTextFiles(".", { maxFileBytes: 1_000 });
    const paths = texts.map((file) => file.path);

    expect(paths.length).toBeGreaterThan(0);
    expect(texts.every((file) => typeof file.content === "string")).toBe(true);
    expect(paths).not.toContain("big.md");
    expect(paths).not.toContain("logo.png");
    expect(paths.some((file) => file === ".env" || file.startsWith(".git/"))).toBe(false);
    expect(await files.readTextFiles(".", { maxFiles: 1 })).toHaveLength(1);
  });

  it("reports a directory given where a file is expected", async () => {
    await expect(files.read("docs")).rejects.toThrow(ValidationError);
  });
});
