import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const ENTRY = path.join(process.cwd(), "cli", "index.mjs");

/**
 * Runs the `gitpagedocs` command as it is installed, away from the settings
 * of the person running the checks: the configuration lives in a folder of
 * its own, removed by `dispose`.
 */
export function isolatedCli() {
  const home = mkdtempSync(path.join(os.tmpdir(), "gitpagedocs-smoke-home-"));
  const project = mkdtempSync(path.join(os.tmpdir(), "gitpagedocs-smoke-project-"));
  const env = { ...process.env, GITPAGEDOCS_CONFIG_DIR: home, CI: "true" };

  /**
   * @param {string[]} args
   * @param {{ cwd?: string }} [options] The folder the command runs in; a project of its own when left out.
   * @returns {{ status: number | null, stdout: string, stderr: string, output: string }}
   */
  function run(args, { cwd = project } = {}) {
    const { status, stdout, stderr } = spawnSync(process.execPath, [ENTRY, ...args], { cwd, env, encoding: "utf-8" });
    return { status, stdout, stderr, output: `${stdout}${stderr}` };
  }

  function dispose() {
    rmSync(home, { recursive: true, force: true });
    rmSync(project, { recursive: true, force: true });
  }

  return { run, dispose, home, project };
}

/** Counts what a smoke script checked, printing one line for each check. */
export function checklist(name) {
  let failures = 0;
  return {
    check(label, passed, detail = "") {
      if (passed) {
        console.log(`  ok   ${label}`);
        return;
      }
      failures += 1;
      console.error(`  FAIL ${label}${detail ? `\n${detail}` : ""}`);
    },
    finish(summary) {
      if (failures > 0) {
        console.error(`\n[${name}] FAILED: ${failures} check(s).`);
        process.exit(1);
      }
      console.log(`\n[${name}] OK - ${summary}`);
    },
  };
}
