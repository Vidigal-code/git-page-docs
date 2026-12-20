#!/usr/bin/env node
/**
 * Option contract of the `gitpagedocs` command: every option and command a
 * person relies on is known to the installed entry, and what was removed is
 * refused by name instead of being read as something else.
 *
 * Only the help and refusals are run: no file is written, no program is
 * started and the network is not used.
 */
import { checklist, isolatedCli } from "./_cli-process.mjs";

const OPTIONS = [
  "--owner <owner>",
  "--repo <repo>",
  "--path <folder>",
  "--push",
  "--output <folder>",
  "--layoutconfig",
  "--layouts-dir <folder>",
  "--provider <name>",
  "--model <name>",
  "--project-name <name>",
  "--home",
  "--search <true|false>",
  "-i, --interactive",
  "--no-interactive",
  "-y, --yes",
  "-v, --version",
  "-h, --help",
];

/** Each command, with the ones it holds. */
const COMMANDS = {
  ai: [],
  document: [],
  "document:repo": [],
  "document:file": [],
  "document:folder": [],
  chat: [],
  deploy: [],
  pages: ["deploy", "actions"],
  config: ["show", "path", "keys", "get", "set", "languages", "language", "clear"],
  password: [],
  setup: [],
  provider: [],
  models: [],
  info: [],
  doctor: [],
  docs: [],
  mcp: ["start"],
  version: [],
  update: [],
  help: [],
};

/** What earlier versions accepted and this one refuses, with the words of the refusal. */
const REMOVED = [
  [["--build"], "unknown option '--build'"],
  [["--serve"], "unknown option '--serve'"],
  [["--full"], "unknown option '--full'"],
  [["--ai"], "unknown option '--ai'"],
  [["--pages-actions"], "unknown option '--pages-actions'"],
  [["--user"], "unknown option '--user'"],
  [["init"], 'Unknown command "init".'],
  [["providers"], 'Unknown command "providers".'],
];

const INVALID = [
  [["--search", "true"], "--search belongs to --home."],
  [["--home", "--search", "maybe"], "Allowed choices are true, false."],
  [["doctor", "everything"], "too many arguments for 'doctor'"],
  [["config", "get"], "missing required argument 'key'"],
];

/** A command of the help: its name at the start of a line of the list. */
function lists(help, name) {
  return new RegExp(`^  ${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}( |$)`, "m").test(help);
}

const cli = isolatedCli();
const { check, finish } = checklist("smoke:flags");

try {
  console.log("[smoke:flags] options and commands of the help");
  const help = cli.run(["--help"]);
  check("--help ends with 0", help.status === 0, help.output);
  for (const option of OPTIONS) check(`option ${option}`, help.stdout.includes(`  ${option}`), help.stdout);
  for (const [command, held] of Object.entries(COMMANDS)) {
    check(`command ${command}`, lists(help.stdout, command), help.stdout);
    if (held.length === 0) continue;
    const own = cli.run([command, "--help"]);
    for (const name of held) check(`command ${command} ${name}`, lists(own.stdout, name), own.output);
  }

  console.log("[smoke:flags] what was removed is refused by name");
  for (const [args, refusal] of [...REMOVED, ...INVALID]) {
    const { status, stdout, stderr } = cli.run(args);
    check(`gitpagedocs ${args.join(" ")} -> ${refusal}`, status === 1 && stderr.includes(refusal) && stdout === "", `status ${status}\n${stdout}${stderr}`);
  }
} finally {
  cli.dispose();
}

finish("the option and command contract is intact.");
