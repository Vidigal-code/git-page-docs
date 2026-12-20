import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { beforeEach, describe, expect, it } from "vitest";
import { defaultConfig } from "../../src/config/model";
import { ConfigStore } from "../../src/config/store";
import { tempFolder } from "../support/temp-folder";

const FILE_NAME = ".gitpagedocsconfig";

describe("ConfigStore", () => {
  let homeDir: string;

  beforeEach(async () => {
    homeDir = await tempFolder();
  });

  const storeAt = () => new ConfigStore({ homeDir, env: {} });

  it("keeps the configuration at <home>/.gitpagedocs/.gitpagedocsconfig", async () => {
    expect(await storeAt().filePath()).toBe(path.join(homeDir, ".gitpagedocs", ".gitpagedocsconfig"));
  });

  it("answers the defaults while no file exists", async () => {
    const store = storeAt();

    expect(await store.exists()).toBe(false);
    expect(await store.load()).toEqual(defaultConfig());
  });

  it("writes the three sections and reads them back", async () => {
    const store = storeAt();
    const config = defaultConfig();
    config.global.provider = "Anthropic (Claude)";
    config.projects.push({ project: "my-api-project", provider: "OpenAI", paths: ["src", "tests"], languages: ["pt", "en"], outputDir: "docs/api/config.json" });
    config.config.overwrite = true;

    const writtenTo = await store.save(config);

    const onDisk = JSON.parse(await readFile(writtenTo, "utf-8")) as Record<string, unknown>;
    expect(Object.keys(onDisk)).toEqual(["global", "projects", "config"]);
    expect(await storeAt().load()).toEqual(config);
  });

  it("moves the file to the folder the user names and keeps finding it there", async () => {
    const store = storeAt();
    const config = defaultConfig();
    config.global.contextPrompt = "Document the public API.";
    await store.save(config);
    const documents = path.join(homeDir, "Documents", "gitpagedocs");

    const movedTo = await store.moveTo(documents);

    expect(movedTo).toBe(path.join(documents, ".gitpagedocsconfig"));
    expect(await storeAt().filePath()).toBe(movedTo);
    expect(await storeAt().load()).toEqual(config);
    await expect(readFile(path.join(homeDir, ".gitpagedocs", ".gitpagedocsconfig"), "utf-8")).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("takes ~ for the home folder, which no shell expands in an answer", async () => {
    const store = storeAt();

    expect(await store.moveTo("~/Documents/gitpagedocs")).toBe(path.join(homeDir, "Documents", "gitpagedocs", FILE_NAME));
    expect(await store.moveTo("~")).toBe(path.join(homeDir, FILE_NAME));
  });

  it("starts a relative folder in the folder of the command", async () => {
    const store = storeAt();
    const project = await tempFolder();

    expect(await store.moveTo("settings", project)).toBe(path.join(project, "settings", FILE_NAME));
    expect(await store.moveTo("~notes", project)).toBe(path.join(project, "~notes", FILE_NAME));
  });

  it("leaves the file alone when it is already there", async () => {
    const store = storeAt();
    const saved = await store.save(defaultConfig());

    expect(await store.moveTo(path.dirname(saved))).toBe(saved);
    expect(await store.exists()).toBe(true);
  });

  it("uses the file the folder already holds, and keeps the earlier one where it was", async () => {
    const store = storeAt();
    const earlier = await store.save(defaultConfig());
    const shared = path.join(homeDir, "shared");
    await mkdir(shared, { recursive: true });
    await writeFile(path.join(shared, FILE_NAME), JSON.stringify({ global: { contextPrompt: "Document the public API." } }), "utf-8");

    await store.moveTo(shared);

    expect((await store.load()).global.contextPrompt).toBe("Document the public API.");
    expect(JSON.parse(await readFile(earlier, "utf-8"))).toEqual(defaultConfig());
  });

  it("refuses a file with a key it does not know, naming the key", async () => {
    const folder = path.join(homeDir, ".gitpagedocs");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, ".gitpagedocsconfig"), JSON.stringify({ global: { filePrefix: "ai-generated" } }), "utf-8");

    await expect(storeAt().load()).rejects.toThrow(/global\.filePrefix/);
  });

  it("leaves nothing behind of a configuration that could not be saved", async () => {
    const folder = path.join(homeDir, ".gitpagedocs");
    // A folder in the place of the file: the draft is written and cannot take its place.
    await mkdir(path.join(folder, FILE_NAME, "inside"), { recursive: true });

    await expect(storeAt().save(defaultConfig())).rejects.toThrow();

    expect(await readdir(folder)).toEqual([FILE_NAME]);
  });

  it.each(["{ broken", '"text"', '{ "configFile": 3 }'])("names the note of where the file is when it cannot be read: %s", async (written) => {
    const note = path.join(homeDir, ".gitpagedocs", "location.json");
    await mkdir(path.dirname(note), { recursive: true });
    await writeFile(note, written, "utf-8");

    const place = storeAt().filePath();

    await expect(place).rejects.toThrow(ConfigurationError);
    await expect(place).rejects.toThrow(`${note} does not say where the configuration is. Delete it to use the default place`);
  });
});
