#!/usr/bin/env node

/**
 * Runs when the package is installed. A person who installs the CLI for all
 * projects, and watches the install, is asked the questions of the first run
 * here. npm hides what install scripts print unless it is run with
 * `--foreground-scripts`; without it nobody can answer, so nothing is asked
 * and the first `gitpagedocs` asks instead.
 */

const watched = Boolean(process.stdin.isTTY && process.stdout.isTTY);
const forAllProjects = process.env.npm_config_global === "true";
const automated = process.env.CI === "true";

if (watched && forAllProjects && !automated) {
  try {
    const { register } = await import("tsx/esm/api");
    register();
    const { main } = await import("./src/main.ts");
    await main(["setup", "--first-run"]);
  } catch {
    // An install must not fail for a question that could not be asked: the first run asks again.
  }
}
