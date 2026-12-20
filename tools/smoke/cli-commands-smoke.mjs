#!/usr/bin/env node
/**
 * Command smoke of the `gitpagedocs` command: runs every command that neither
 * asks, publishes nor reaches the network, as a real process, and checks what
 * it prints. The commands that ask or publish (ai, chat, password, deploy,
 * pages, update, mcp) and the ones that change a site (docs, config languages)
 * are covered by the test suite of the CLI.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { checklist, isolatedCli } from "./_cli-process.mjs";

const root = process.cwd();
const cli = isolatedCli();
const configFile = path.join(cli.home, ".gitpagedocsconfig");
const { check, finish } = checklist("smoke:commands");

/** Runs a command that has to succeed and checks what it printed. */
function expectOutput(label, args, marker, options) {
  const { status, stdout, output } = cli.run(args, options);
  const found = marker instanceof RegExp ? marker.test(stdout) : stdout.includes(marker);
  check(label, status === 0 && found, `status ${status}, expected ${marker}\n${output}`);
}

try {
  console.log("[smoke:commands] what the CLI is and knows");
  expectOutput("version prints the version of the package", ["version"], /^gitpagedocs \d+\.\d+\.\d+ \(node v/);
  expectOutput("doctor passes in this repository", ["doctor"], "All required checks passed.", { cwd: root });
  expectOutput("provider lists the catalog", ["provider"], "AI providers (14):");
  expectOutput("provider <id> says the key is never saved", ["provider", "anthropic"], "never saved");
  expectOutput("models <provider> lists the models", ["models", "openai"], "gpt-");
  expectOutput("info lists the commands", ["info", "commands"], "gitpagedocs config set <key> <value>");
  expectOutput("info --json is JSON a program can read", ["info", "project", "--json"], /^\{\s+"topics": \[/);

  console.log("[smoke:commands] the configuration file");
  expectOutput("config prints the defaults while there is no file", ["config"], "(not created yet: the defaults are shown)");
  expectOutput("config path prints where the file is", ["config", "path"], configFile);
  expectOutput("config keys lists every setting", ["config", "keys"], "config.ai.timeout");
  expectOutput("config set saves one setting", ["config", "set", "global.languages", "pt,en"], "global.languages = pt, en");
  check("config set created the file", existsSync(configFile));
  expectOutput("config get reads it back", ["config", "get", "global.languages"], /^pt, en\n$/);
  expectOutput("config show --json holds the saved value", ["config", "show", "--json"], /"languages": \[\s+"pt",\s+"en"\s+\]/);
  expectOutput("config clear removes the file", ["config", "clear"], "Configuration removed:");
  check("config clear left no file behind", !existsSync(configFile));
  expectOutput("config clear says when there is nothing to clear", ["config", "clear"], "nothing to clear");

  console.log("[smoke:commands] what is refused where nobody can answer");
  const chat = cli.run(["chat"]);
  check("chat without a question says how to give one", chat.status === 1 && chat.stderr.includes("Give the question"), chat.output);
  const password = cli.run(["password"]);
  check("password is refused away from a terminal", password.status === 1 && password.stdout === "", password.output);
} finally {
  cli.dispose();
}

finish("the commands of the CLI answer as documented.");
