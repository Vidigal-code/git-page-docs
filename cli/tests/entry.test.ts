import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { isOlderThan, minimumNodeVersion } from "../runtime/node-version.mjs";
import { tempFolder } from "./support/temp-folder";

const ENTRY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../index.mjs");

/** Runs the installed command as a shell would, in an empty project with a home of its own. */
async function gitpagedocs(...args: string[]): Promise<{ status: number | null; stdout: string; stderr: string }> {
  const cwd = await tempFolder();
  const env = { ...process.env, GITPAGEDOCS_CONFIG_DIR: await tempFolder(), CI: "true" };
  const { status, stdout, stderr } = spawnSync(process.execPath, [ENTRY, ...args], { cwd, env, encoding: "utf-8" });
  return { status, stdout, stderr };
}

describe("the gitpagedocs command, as it is installed", { timeout: 60_000 }, () => {
  it("prints its version and ends with 0", async () => {
    const { status, stdout, stderr } = await gitpagedocs("version");

    expect(stdout).toMatch(/^gitpagedocs \d+\.\d+\.\d+ \(node v\d+\.\d+\.\d+\)\n$/);
    expect(stderr).toBe("");
    expect(status).toBe(0);
  });

  it("answers an unknown command on the error output and ends with 1", async () => {
    const { status, stdout, stderr } = await gitpagedocs("nope");

    expect(stderr).toBe('Error: Unknown command "nope". Run "gitpagedocs help" to see the commands and options.\n');
    expect(stdout).toBe("");
    expect(status).toBe(1);
  });

  it("gives a program the context of a project as JSON, with nothing else on the standard output", async () => {
    const { status, stdout } = await gitpagedocs("info", "project", "--json");

    expect(JSON.parse(stdout).topics.map((topic: { id: string }) => topic.id)).toEqual(["project"]);
    expect(status).toBe(0);
  });
});

describe("the version of Node.js the command needs", () => {
  it("is the one the package declares", () => {
    expect(minimumNodeVersion()).toMatch(/^\d+\.\d+\.\d+$/);
    expect(isOlderThan(process.versions.node, minimumNodeVersion())).toBe(false);
  });

  it.each([
    ["20.11.1", "22.12.0", true],
    ["22.11.9", "22.12.0", true],
    ["22.12.0", "22.12.0", false],
    ["22.20.0", "22.12.0", false],
    ["24.0.0", "22.12.0", false],
    ["22.12", "22.12.0", false],
  ])("%s is older than %s: %s", (running, minimum, older) => {
    expect(isOlderThan(running, minimum)).toBe(older);
  });
});
