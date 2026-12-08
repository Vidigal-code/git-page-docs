import { UsageError } from "./usage-error";

/** Options that are on or off. */
export const FLAG_OPTIONS: ReadonlySet<string> = new Set([
  "--build",
  "--serve",
  "--layoutconfig",
  "--full",
  "--push",
  "--home",
  "--interactive",
  "-i",
  "--no-interactive",
  "--yes",
  "-y",
  "--ai",
  "--pages-actions",
]);

/** Options that are followed by a value, as `--name value` or `--name=value`. */
export const VALUE_OPTIONS: readonly string[] = ["--owner", "--repo", "--path", "--output", "--layouts-dir", "--search"];

/** The base path is the one value that may be empty: it stands for the root of the site. */
const MAY_BE_EMPTY: ReadonlySet<string> = new Set(["--path"]);
/** Commands that generate: the others are answered before the options are read. */
const GENERATING_COMMANDS: ReadonlySet<string> = new Set(["init", "deploy", "pages"]);
const SEARCH_VALUES: ReadonlySet<string> = new Set(["true", "false"]);
const HELP_HINT = 'Run "gitpagedocs help" to see the commands and options.';

function fail(message: string): never {
  throw new UsageError(`${message} ${HELP_HINT}`);
}

/** The documentation generator reads its own arguments. */
function belongsToGenerator(args: readonly string[]): boolean {
  const command = args[0] ?? "";
  return command === "ai" || command === "document" || command.startsWith("document:") || args.includes("--ai");
}

interface ReadOption {
  name: string;
  /** Undefined when the option was written without a value. */
  value: string | undefined;
}

/** The value option written at `index`, or undefined when that argument is something else. */
function valueOptionAt(args: readonly string[], index: number): ReadOption | undefined {
  const arg = args[index];
  const name = VALUE_OPTIONS.find((option) => arg === option || arg.startsWith(`${option}=`));
  if (!name) return undefined;
  if (arg !== name) return { name, value: arg.slice(name.length + 1) };
  const next = args[index + 1];
  return { name, value: next === undefined || next.startsWith("--") ? undefined : next };
}

function checkValue({ name, value }: ReadOption): void {
  const missing = value === undefined || (value.trim() === "" && !MAY_BE_EMPTY.has(name));
  if (missing) fail(`${name} needs a value, as in "${name} <value>".`);
  if (name === "--search" && !SEARCH_VALUES.has(value.trim())) fail(`--search takes "true" or "false" (got "${value}").`);
}

/**
 * Refuses a command line that cannot mean what was typed: a command or an
 * option that does not exist, or an option without its value. Without this, a
 * mistyped word generated the documentation with the defaults and said nothing.
 */
export function assertUsage(args: readonly string[]): void {
  if (belongsToGenerator(args)) return;

  const command = args[0];
  if (command !== undefined && !command.startsWith("-") && !GENERATING_COMMANDS.has(command)) {
    fail(`Unknown command "${command}".`);
  }

  const unknown: string[] = [];
  let named = false;
  for (const [index, arg] of args.entries()) {
    if (!arg.startsWith("-") || FLAG_OPTIONS.has(arg)) continue;
    const option = valueOptionAt(args, index);
    if (!option) {
      unknown.push(arg);
      continue;
    }
    checkValue(option);
    named ||= option.name === "--owner" || option.name === "--repo";
  }

  // The earlier spelling of owner and repository, `--<owner> --<repo>`, is the one use of two words that are no option.
  const ownerAndRepo = unknown.length === 2 && !named && unknown.every((arg) => arg.startsWith("--") && !arg.includes("="));
  if (unknown.length > 0 && !ownerAndRepo) {
    fail(`Unknown option "${unknown[0]}". The owner and the repository are given as "--owner <owner> --repo <repo>".`);
  }
}
