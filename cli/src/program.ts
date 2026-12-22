import { Command, Option } from "commander";
import { type DocumentScope, runAi, runDocument } from "./commands/ai";
import { runChat } from "./commands/chat";
import { clearConfig, configPath, getKey, setKey, showConfig, showKeys } from "./commands/config";
import { runContext } from "./commands/context";
import { LANGUAGE_USAGE, type LanguageChange, changeLanguage, isLanguageAction, listLanguages } from "./commands/config-languages";
import { runConfig } from "./commands/config-menu";
import { runDocs } from "./commands/docs";
import { runDoctor } from "./commands/doctor";
import { type GenerateOptions, runGenerate } from "./commands/generate";
import { runHome } from "./commands/home";
import { runInfo } from "./commands/info";
import { runDeploy, runPagesActions } from "./commands/pages";
import { runPassword } from "./commands/password";
import { runModels, runProvider } from "./commands/providers";
import { runSetupCommand } from "./commands/setup";
import { runUpdate } from "./commands/update";
import type { CliContext } from "./context";
import { UsageError } from "./errors";

export const BIN_NAME = "gitpagedocs";
const HELP_HINT = `Run "${BIN_NAME} help" to see the commands and options.`;
const SEARCH_VALUES = ["true", "false"] as const;
const PARSER_ERROR_PREFIX = /^error:/;
const ERROR_PREFIX = "Error:";

/** What the command line says before or after any command. */
export interface GlobalOptions extends GenerateOptions {
  home?: boolean;
  search?: (typeof SEARCH_VALUES)[number];
}

/** The line `version`, `-v` and `--version` print. */
export function versionLine(context: CliContext): string {
  return `${BIN_NAME} ${context.version} (node ${process.version})`;
}

/** A word that is no command: commander would call it one argument too many. */
function refuseUnknownWord(command: Command, kind: string): void {
  const [word] = command.args;
  if (word !== undefined) throw new UsageError(`Unknown ${kind} "${word}". ${HELP_HINT}`);
}

/**
 * Lets a command that also runs alone receive a word that is none of its
 * commands, so its action can name the word instead of counting arguments.
 * Called after its commands are added: they would inherit the setting.
 */
function acceptUnknownWords(command: Command): void {
  command.allowExcessArguments();
}

/**
 * What `config language` was given: `[name] <action> [file]`. The name and the
 * action are read in either order ("pt off", "off pt"); of two actions, the
 * first is the name. The name is asked for when it is left out.
 */
function readLanguageChange(words: readonly string[]): LanguageChange {
  const [first, second, third] = words;
  if (words.length === 1 && isLanguageAction(first)) return { action: first };
  if (words.length <= 3 && isLanguageAction(second)) return { name: first, action: second, file: third };
  if (words.length <= 3 && isLanguageAction(first)) return { name: second, action: first, file: third };
  throw new UsageError(`Usage: ${LANGUAGE_USAGE}`);
}

function addGlobalOptions(program: Command): void {
  program
    .option("--owner <owner>", "GitHub owner of the repository the site is published from")
    .option("--repo <repo>", "GitHub repository the site is published from")
    .option("--path <folder>", 'folder of the site the documentation is published under, as in "docs"')
    .option("--push", "commit and push the documentation, and set GitHub Pages up")
    .option("--output <folder>", "documentation folder inside the project (default: gitpagedocs)")
    .option("--layoutconfig", "generate the layouts in the project instead of using the official ones")
    .option("--layouts-dir <folder>", "layouts folder inside the project (default: gitpagelayouts)")
    .option("--provider <name>", "AI provider of this run, by name or id")
    .option("--model <name>", "model of this run")
    .option("--project-name <name>", "entry of the configuration to use (default: the name of the folder)")
    .option("--home", "build the site itself as static files (in a checkout of the Git Page Docs repository)")
    .addOption(new Option("--search <true|false>", "with --home: its home is the search of repositories (true) or the documentation (false)").choices(SEARCH_VALUES))
    .option("-i, --interactive", "ask for what the command line leaves out, whatever the configuration says")
    .option("--no-interactive", "never ask: use the options, the configuration and the defaults")
    .option("-y, --yes", "same as --no-interactive");
}

function addDocumentCommands(program: Command, context: CliContext, options: () => GlobalOptions): void {
  program
    .command("ai")
    .description("set up the AI documentation of this project, then write it")
    .action(() => runAi(context, options()));

  program
    .command("document [scope] [path]")
    .description("write the documentation with AI from the saved settings; scope: repo, file or folder")
    .action((scope: string | undefined, target: string | undefined) => runDocument(context, options(), readScope(scope, target)));

  program
    .command("context")
    .description("write the JSON context again: the whole documentation of each language in one file, to hand to a model")
    .action(() => runContext(context, options()));

  program
    .command("chat [question...]")
    .description("talk to a model: one answer with a question (or piped text), a conversation without")
    .option("--system <instructions>", "what the model is told before the conversation")
    .option("--project", "answer from the files of this project")
    .action((question: string[], own: { system?: string; project?: boolean }) => runChat(context, question, { ...options(), ...own }));

  const scoped: [DocumentScope["kind"], string][] = [
    ["repo", "write the documentation of the whole project with AI"],
    ["file", "write the documentation of one file with AI"],
    ["folder", "write the documentation of one folder with AI"],
  ];
  for (const [kind, description] of scoped) {
    const command = program.command(kind === "repo" ? "document:repo" : `document:${kind} [path]`).description(description);
    command.action((target: string | undefined) => runDocument(context, options(), kind === "repo" ? { kind } : { kind, target }));
  }
}

const SCOPES: readonly DocumentScope["kind"][] = ["repo", "file", "folder"];

function readScope(scope: string | undefined, target: string | undefined): DocumentScope | undefined {
  if (scope === undefined) return undefined;
  const kind = SCOPES.find((known) => known === scope);
  if (!kind) throw new UsageError(`Unknown scope "${scope}": use ${SCOPES.join(", ")}. ${HELP_HINT}`);
  return kind === "repo" ? { kind } : { kind, target };
}

function addPublishCommands(program: Command, context: CliContext, options: () => GlobalOptions): void {
  program
    .command("deploy")
    .description("publish the documentation of this project with GitHub Pages")
    .action(() => runDeploy(context, options()));

  const pages = program.command("pages").description("GitHub Pages of this project; alone, it publishes like deploy");
  pages
    .command("deploy", { isDefault: true })
    .description("publish the documentation of this project with GitHub Pages")
    .action(() => runDeploy(context, options()));
  pages
    .command("actions")
    .description("set GitHub Pages of the repository to be built by GitHub Actions")
    .action(() => runPagesActions(context, options()));
}

function addConfigCommands(program: Command, context: CliContext, options: () => GlobalOptions): void {
  const config = program
    .command("config")
    .description("change every setting step by step; prints the configuration where nobody can answer")
    .action(async () => {
      refuseUnknownWord(config, "config command");
      await runConfig(context, options());
    });
  config
    .command("show")
    .description("print the configuration and what a run in this folder uses")
    .option("--json", "print it as JSON")
    .action((own: { json?: boolean }) => showConfig(context, { ...options(), ...own }));
  config
    .command("path [folder]")
    .description("print where .gitpagedocsconfig is; with a folder, keep it there from now on")
    .action((folder: string | undefined) => configPath(context, folder));
  config
    .command("keys")
    .description("list every setting with what it holds")
    .action(() => showKeys(context));
  config
    .command("get <key>")
    .description("print one setting")
    .action((key: string) => getKey(context, key, options()));
  config
    .command("set <key> <value>")
    .description('change one setting; an empty value ("") removes a setting of global or of a project')
    .action((key: string, text: string) => setKey(context, { key, text }, options()));
  config
    .command("languages")
    .description("list the languages the site registers")
    .action(() => listLanguages(context, options()));
  config
    .command("language <words...>")
    .description("change one language of the site: [name] <on|off|path|add|remove> [file]")
    .action((words: string[]) => changeLanguage(context, readLanguageChange(words), options()));
  config
    .command("clear")
    .description("remove the configuration file")
    .action(() => clearConfig(context, options()));
  acceptUnknownWords(config);

  program
    .command("password")
    .description("make the site ask for a password before it shows the documentation")
    .action(() => runPassword(context, options()));

  program
    .command("setup")
    .description("ask the questions of the first run again: where the configuration is kept and the defaults")
    .addOption(new Option("--first-run", "ask only when there is no configuration yet").hideHelp())
    .action((own: { firstRun?: boolean }) => runSetupCommand(context, own));
}

const ROOT_COMMAND_LINE: [string, string] = [BIN_NAME, "write the site in this folder, asking for what it needs"];
const HELP_COMMAND = "help";
/** The command that tells about new versions itself. */
export const UPDATE_COMMAND = "update";

/** The words after its name a command takes, and the options of its own a person uses. */
function termOf(command: Command): string {
  const taken = command.registeredArguments.map((argument) => {
    const name = `${argument.name()}${argument.variadic ? "..." : ""}`;
    return argument.required ? `<${name}>` : `[${name}]`;
  });
  const options = command.options.filter((option) => !option.hidden).map((option) => `[${option.flags}]`);
  return [command.name(), ...taken, ...options].join(" ");
}

/** One line for each command, with the words the help describes it by. */
export function commandLines(program: Command): string[] {
  const rows: [string, string][] = [ROOT_COMMAND_LINE];
  const visit = (parent: Command, prefix: string): void => {
    for (const command of parent.commands) {
      if (command.name() === HELP_COMMAND) continue;
      const line = `${prefix} ${termOf(command)}`;
      rows.push([line, command.description()]);
      visit(command, `${prefix} ${command.name()}`);
    }
  };
  visit(program, BIN_NAME);
  const width = Math.max(...rows.map(([line]) => line.length));
  return rows.map(([line, description]) => `${line.padEnd(width)}  ${description}`);
}

function addInspectCommands(program: Command, context: CliContext, options: () => GlobalOptions): void {
  program
    .command("provider [id]")
    .description("list the AI providers, or show what one of them offers")
    .action((id: string | undefined) => runProvider(context, id));
  program
    .command("models [provider]")
    .description("list the models of one provider, or of all of them")
    .action((provider: string | undefined) => runModels(context, provider));
  program
    .command("info [topic]")
    .description("what the CLI does and how this project is set up; topics: project, structure, content, languages, commands, settings, ai")
    .option("--json", "print it as JSON")
    .action((topic: string | undefined, own: { json?: boolean }) => runInfo(context, { topic, commands: commandLines(program) }, { ...options(), ...own }));
  program
    .command("doctor")
    .description("check what the CLI needs on this machine and in this project")
    .action(() => runDoctor(context, options()));
  program
    .command("docs")
    .description("write the managed sections of README, CONTRIBUTING and SECURITY again")
    .action(() => runDocs(context));
  const mcp = program.command("mcp").description("the MCP server of this project; alone, it starts it");
  mcp
    .command("start", { isDefault: true })
    .description("start the MCP server of this project over stdio")
    .action(async () => {
      // The standard output is the channel of the protocol: nothing else is written to it.
      context.out.warn("[gitpagedocs] Starting the MCP server over stdio (Ctrl+C stops it).");
      await context.mcp.start(context.cwd);
    });
  program
    .command("version")
    .description("print the version")
    .action(() => context.out.line(versionLine(context)));
  program
    .command(UPDATE_COMMAND)
    .description("tell whether a newer version was published and how to install it")
    .action(() => runUpdate(context));
}

/**
 * The command line of the CLI: every command and option, with the action each
 * one runs. A command receives the context, so a test runs the same program
 * with a scripted person, project and network.
 */
export function buildProgram(context: CliContext): Command {
  const program = new Command(BIN_NAME);
  const options = (): GlobalOptions => program.opts<GlobalOptions>();
  program
    .description("Writes the documentation site of a project, documents it with AI and publishes it with GitHub Pages.\nWith no command, it writes the site in the current folder and asks for what it needs.")
    .version(versionLine(context), "-v, --version", "print the version")
    .helpOption("-h, --help", "show the commands and options")
    .exitOverride()
    .configureOutput({
      writeOut: (text) => context.out.write(text),
      writeErr: (text) => context.out.error(text.trimEnd()),
      // The parser starts its refusals with "error:"; every other refusal of the CLI starts with "Error:".
      outputError: (text, write) => write(text.replace(PARSER_ERROR_PREFIX, ERROR_PREFIX)),
    })
    .showHelpAfterError(`(${HELP_HINT})`)
    .helpCommand("help [command]", "show the commands and options, or the ones of one command")
    .action(async () => {
      refuseUnknownWord(program, "command");
      const { home, search } = options();
      if (search !== undefined && !home) throw new UsageError(`--search belongs to --home. ${HELP_HINT}`);
      await (home ? runHome(context, options()) : runGenerate(context, options()));
    });
  addGlobalOptions(program);
  addDocumentCommands(program, context, options);
  addPublishCommands(program, context, options);
  addConfigCommands(program, context, options);
  addInspectCommands(program, context, options);
  acceptUnknownWords(program);
  return program;
}
