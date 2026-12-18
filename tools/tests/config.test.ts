import { describe, it, expect, beforeEach, afterEach } from "vitest";
import os from "node:os";
import path from "node:path";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { GitPageDocsConfigLoader } from "../src/config/config-loader";
import { ConfigurationError } from "../src/errors/app-error";

describe("GitPageDocsConfigLoader", () => {
  let dir: string;
  const loader = new GitPageDocsConfigLoader();
  beforeEach(() => {
    dir = mkdtempSync(path.join(os.tmpdir(), "gpd-config-"));
    mkdirSync(path.join(dir, "gitpagedocs"), { recursive: true });
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("resolves and loads a JSON config", async () => {
    writeFileSync(path.join(dir, "gitpagedocs", "config.json"), JSON.stringify({ site: { name: "X" } }), "utf8");
    const resolved = await loader.resolveConfigPath(dir);
    expect(resolved).toContain("config.json");
    const { config, extension } = await loader.loadGitPageDocsConfig<{ site: { name: string } }>(dir);
    expect(extension).toBe(".json");
    expect(config.site.name).toBe("X");
  });

  it("returns undefined when no config exists and throws on load", async () => {
    expect(await loader.resolveConfigPath(dir)).toBeUndefined();
    await expect(loader.loadGitPageDocsConfig(dir)).rejects.toBeInstanceOf(ConfigurationError);
  });

  it("preserves UTF-8 site names through the CLI and MCP configuration loader", async () => {
    const expected = { site: { name: "Documentação — España & 日本語 🚀" } };
    writeFileSync(path.join(dir, "gitpagedocs", "config.json"), `\uFEFF${JSON.stringify(expected)}`, "utf8");
    const { config } = await loader.loadGitPageDocsConfig(dir);
    expect(config).toEqual(expected);
  });

  it("joins the files the configuration names in extends", async () => {
    mkdirSync(path.join(dir, "gitpagedocs", "config"), { recursive: true });
    writeFileSync(path.join(dir, "gitpagedocs", "config.json"), JSON.stringify({ extends: ["config/site.json", "config/names.txt"], site: { docsVersion: "1.0" } }), "utf8");
    writeFileSync(path.join(dir, "gitpagedocs", "config", "site.json"), JSON.stringify({ site: { name: "Split", docsVersion: "0.9" } }), "utf8");
    writeFileSync(path.join(dir, "gitpagedocs", "config", "names.txt"), "site.headerName = Ações\n", "utf8");

    const { config, sourcePath } = await loader.loadGitPageDocsConfig(dir);

    expect(config).toEqual({ site: { name: "Split", headerName: "Ações", docsVersion: "1.0" } });
    expect(sourcePath).toBe(path.join(dir, "gitpagedocs", "config.json"));
  });

  it("says which file named in extends cannot be used", async () => {
    writeFileSync(path.join(dir, "gitpagedocs", "config.json"), JSON.stringify({ extends: "config/site.json" }), "utf8");

    const loading = loader.loadGitPageDocsConfig(dir);

    await expect(loading).rejects.toBeInstanceOf(ConfigurationError);
    await expect(loading).rejects.toThrow('"gitpagedocs/config/site.json", named in "extends" of gitpagedocs/config.json, could not be read');
  });
});
