import { CLI_COMMANDS } from "@gitpagedocs/tools";
import type { CommandContext } from "./run-command";

/** Every option of the generating commands, as it is written and what it does. */
export const OPTION_DOCS: readonly { usage: string; summary: string }[] = [
  { usage: "--owner <owner>", summary: "GitHub owner of the repository the site is published from" },
  { usage: "--repo <repo>", summary: "GitHub repository the site is published from" },
  { usage: "--output <folder>", summary: "folder of the project the documentation is written to (default: gitpagedocs)" },
  { usage: "--layoutconfig", summary: "generate the layouts in the project instead of using the official ones" },
  { usage: "--layouts-dir <folder>", summary: "folder of the project the layouts are written to (default: gitpagelayouts)" },
  { usage: "--home", summary: "build the repository search home instead of the documentation files" },
  { usage: "--search <true|false>", summary: "with --home: turn the repository search on or off" },
  { usage: "--path <base>", summary: "with --home: base path the site is served from (empty for the root)" },
  { usage: "--build", summary: "build the site after generating" },
  { usage: "--serve", summary: "serve the built site locally" },
  { usage: "--full", summary: "generate, build and prepare the site in one run" },
  { usage: "--push", summary: "commit and push what was generated (needs the owner and the repository)" },
  { usage: "--pages-actions", summary: "switch GitHub Pages of the repository to GitHub Actions" },
  { usage: "--ai", summary: "start the documentation generator" },
  { usage: "--no-interactive, --yes, -y", summary: "never ask: use the options and the defaults" },
  { usage: "--interactive, -i", summary: "ask for what the options leave out (the default in a terminal)" },
  { usage: "--help, -h", summary: "show this help" },
  { usage: "--version, -v", summary: "print the version" },
];

function table(rows: readonly { left: string; right: string }[]): string[] {
  const width = Math.max(...rows.map((row) => row.left.length));
  return rows.map((row) => `  ${row.left.padEnd(width)}  ${row.right}`);
}

/** The help text: how the command is written, every command and every option. */
export function helpText(): string {
  return [
    "Usage: gitpagedocs [command] [options]",
    "",
    "With no command, the documentation files are generated in the current folder.",
    "",
    "Commands:",
    ...table(CLI_COMMANDS.map((command) => ({ left: command.name, right: command.summary.replaceAll("`", "") }))),
    "",
    "Options:",
    ...table(OPTION_DOCS.map((option) => ({ left: option.usage, right: option.summary }))),
    "",
    "Folders are written inside the project: give their names relative to it.",
  ].join("\n");
}

/** `gitpagedocs help`, `--help` and `-h`: print the help and change nothing. */
export async function runHelp(_ctx: CommandContext): Promise<void> {
  // eslint-disable-next-line no-console
  console.log(helpText());
}
