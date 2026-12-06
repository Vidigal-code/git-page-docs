import { describe, it, expect, beforeEach, afterEach } from "vitest";
import os from "node:os";
import path from "node:path";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { AiConfigFileRepository } from "../ai/infrastructure/ai-config-file";
import { AI_CLI_CONFIG_FILENAME, LEGACY_KEY_VAULT_FILENAME, type AiCliConfig } from "../ai/core/models/ai-cli-config";

const VALID_CONFIG: AiCliConfig = {
  version: 1,
  ai: {
    provider: "openai",
    model: "gpt-4o-mini",
    paths: ["src"],
    languages: ["en", "pt"],
    outputDir: "gitpagedocs/docs",
    filePrefix: "ai",
    contextPrompt: "Describe the code.",
  },
};

describe("AiConfigFileRepository", () => {
  let cwd: string;
  let configDir: string;

  beforeEach(() => {
    cwd = mkdtempSync(path.join(os.tmpdir(), "gpd-ai-cwd-"));
    configDir = path.join(mkdtempSync(path.join(os.tmpdir(), "gpd-ai-cfg-")), "gitpagedocs");
  });

  afterEach(() => {
    rmSync(cwd, { recursive: true, force: true });
    rmSync(path.dirname(configDir), { recursive: true, force: true });
  });

  it("returns null when no config exists anywhere", async () => {
    const repo = new AiConfigFileRepository({ configDir });
    expect(await repo.read()).toBeNull();
  });

  it("writes to the user config directory and round-trips through read", async () => {
    const repo = new AiConfigFileRepository({ configDir });
    await repo.write(VALID_CONFIG);

    expect(repo.getConfigPath()).toBe(path.join(configDir, AI_CLI_CONFIG_FILENAME));
    expect(existsSync(repo.getConfigPath())).toBe(true);
    expect(await repo.read()).toEqual(VALID_CONFIG);
  });

  it("restricts file permissions to the owner on POSIX", async (context) => {
    context.skip(process.platform === "win32", "File modes are not enforced on Windows.");
    const repo = new AiConfigFileRepository({ configDir });
    await repo.write(VALID_CONFIG);
    expect(statSync(repo.getConfigPath()).mode & 0o777).toBe(0o600);
  });

  it("ignores a .gitpagedocsconfig left in the working directory", async () => {
    writeFileSync(path.join(cwd, AI_CLI_CONFIG_FILENAME), JSON.stringify(VALID_CONFIG), "utf-8");
    const repo = new AiConfigFileRepository({ configDir });

    expect(await repo.read()).toBeNull();
    expect(existsSync(repo.getConfigPath())).toBe(false);
  });

  it("never writes an API key, even when the caller passes one", async () => {
    const repo = new AiConfigFileRepository({ configDir });
    const withKey = { ...VALID_CONFIG, ai: { ...VALID_CONFIG.ai, apiKey: "sk-must-not-be-saved" } };

    await repo.write(withKey);

    expect(readFileSync(repo.getConfigPath(), "utf-8")).not.toContain("sk-must-not-be-saved");
    expect(await repo.read()).toEqual(VALID_CONFIG);
  });

  it("refuses to write a configuration without a supported provider", async () => {
    const repo = new AiConfigFileRepository({ configDir });
    const unsupported = { ...VALID_CONFIG, ai: { ...VALID_CONFIG.ai, provider: "other" } } as unknown as AiCliConfig;
    await expect(repo.write(unsupported)).rejects.toThrow("supported provider");
  });

  it("clear removes the stored config and a legacy key vault", async () => {
    const repo = new AiConfigFileRepository({ configDir });
    await repo.write(VALID_CONFIG);
    const vaultPath = path.join(configDir, LEGACY_KEY_VAULT_FILENAME);
    writeFileSync(vaultPath, "{}", "utf-8");

    const removed = await repo.clear();

    expect(removed).toEqual([path.resolve(repo.getConfigPath()), path.resolve(vaultPath)]);
    expect(existsSync(vaultPath)).toBe(false);
    expect(existsSync(repo.getConfigPath())).toBe(false);
    expect(await repo.read()).toBeNull();
  });

  it("clear returns an empty list when nothing is stored", async () => {
    const repo = new AiConfigFileRepository({ configDir });
    expect(await repo.clear()).toEqual([]);
  });

  describe("purgeStoredSecrets", () => {
    function writeRawConfig(raw: unknown): string {
      mkdirSync(configDir, { recursive: true });
      const configPath = path.join(configDir, AI_CLI_CONFIG_FILENAME);
      writeFileSync(configPath, JSON.stringify(raw), "utf-8");
      return configPath;
    }

    it("strips a plaintext key from the config file and keeps the settings", async () => {
      const configPath = writeRawConfig({ ...VALID_CONFIG, ai: { ...VALID_CONFIG.ai, apiKey: "sk-legacy-plain" } });
      const repo = new AiConfigFileRepository({ configDir });

      expect(await repo.purgeStoredSecrets()).toEqual([configPath]);

      expect(readFileSync(configPath, "utf-8")).not.toContain("sk-legacy-plain");
      expect(await repo.read()).toEqual(VALID_CONFIG);
    });

    it("drops the encrypted-key flag and deletes the legacy vault file", async () => {
      const configPath = writeRawConfig({ ...VALID_CONFIG, ai: { ...VALID_CONFIG.ai, apiKeyEncrypted: true } });
      const vaultPath = path.join(configDir, LEGACY_KEY_VAULT_FILENAME);
      writeFileSync(vaultPath, "{\"version\":1}", "utf-8");
      const repo = new AiConfigFileRepository({ configDir });

      expect(await repo.purgeStoredSecrets()).toEqual([configPath, vaultPath]);

      expect(existsSync(vaultPath)).toBe(false);
      expect(readFileSync(configPath, "utf-8")).not.toContain("apiKeyEncrypted");
    });

    it("deletes a config that holds a key but cannot be parsed into settings", async () => {
      const configPath = writeRawConfig({ version: 1, ai: { provider: "other", apiKey: "sk-orphan" } });
      const repo = new AiConfigFileRepository({ configDir });

      expect(await repo.purgeStoredSecrets()).toEqual([configPath]);
      expect(existsSync(configPath)).toBe(false);
    });

    it("touches nothing when no key was ever stored", async () => {
      const repo = new AiConfigFileRepository({ configDir });
      await repo.write(VALID_CONFIG);
      const before = readFileSync(repo.getConfigPath(), "utf-8");

      expect(await repo.purgeStoredSecrets()).toEqual([]);
      expect(readFileSync(repo.getConfigPath(), "utf-8")).toBe(before);
    });

    it("returns an empty list when there is no config directory", async () => {
      expect(await new AiConfigFileRepository({ configDir }).purgeStoredSecrets()).toEqual([]);
    });
  });

});
