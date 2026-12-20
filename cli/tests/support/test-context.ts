import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AIProvider } from "@gitpagedocs/tools/ports";
import { buildRootConfig } from "../../generator.mjs";
import { ConfigStore } from "../../src/config/store";
import type { CliContext } from "../../src/context";
import { RunLog, SecretRegistry } from "../../src/logging/file-logger";
import { buildProgram } from "../../src/program";
import { type ExistingSite, showsDocumentation } from "../../src/site/existing-site";
import type { SiteTarget } from "../../src/site/template-site";
import { FakeWeb } from "./fake-web";
import { MemoryOutput } from "./memory-output";
import { RecordedPrograms } from "./recorded-programs";
import { ScriptedInput } from "./scripted-input";
import { ScriptedPrompter, type Script } from "./scripted-prompter";
import { ScriptedProvider } from "./scripted-provider";
import { tempFolder, writeFiles } from "./temp-folder";

const PACKAGE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TEST_VERSION = "9.9.9";
const TEST_DAY = "2026-12-19T12:00:00.000Z";

/** What surrounds a command in a test. Everything left out is empty: no answers, no files, no network. */
export interface Scene {
  /** A person is at the terminal. On by default, as the commands are meant to be used. */
  terminal?: boolean;
  /** What the person answers to each question, by the start of its text. */
  answers?: Script;
  /** Files of the project, by path. */
  files?: Record<string, string>;
  /** The configuration file, as it is written; none when left out. */
  config?: unknown;
  env?: NodeJS.ProcessEnv;
  programs?: RecordedPrograms;
  web?: FakeWeb;
  provider?: AIProvider;
  /** What is piped in and the lines typed in a conversation. */
  input?: ScriptedInput;
}

/** A context whose every part can be read after the command ran. */
export interface TestContext extends CliContext {
  out: MemoryOutput;
  prompter: ScriptedPrompter;
  programs: RecordedPrograms;
  web: FakeWeb;
  /** The scripted provider; an empty one when the scene brought a provider of its own. */
  provider: ScriptedProvider;
  /** Every label the progress display showed. */
  steps: string[];
  /** Where the starting site was written, once for each time it was. */
  startingSites: SiteTarget[];
  /** What the folder held each of those times. */
  replacedSites: (ExistingSite | undefined)[];
  /** The projects the MCP server was started for. */
  mcpStarts: string[];
}

/** Git as a folder that is no repository answers: there is no origin to read. */
export function noRepository(): RecordedPrograms {
  return new RecordedPrograms({ "git remote get-url origin": new Error("not a git repository") });
}

/**
 * Stands for the generator of the starting site, which writes thousands of
 * files: it writes the configuration with the newest bundled version, and the
 * configuration of the layouts when they are generated in the project. As the
 * real one, it leaves a documentation the site can show in its place.
 */
async function writeSmallTemplate(target: SiteTarget, existing: ExistingSite | undefined): Promise<void> {
  const { docsFolder, layoutsFolder } = target.folders;
  if (target.localLayouts) await writeFiles(target.projectDir, { [`${layoutsFolder}/config.json`]: "{}" });
  if (showsDocumentation(existing)) return;
  const root = buildRootConfig({ githubOwner: target.repository?.owner, githubRepo: target.repository?.repo, useLocalLayoutConfig: target.localLayouts, layoutsDir: layoutsFolder });
  const [newest] = root.versionControl.versions;
  // The icons are written in their short form by the real generator; here they are left out.
  const site = Object.fromEntries(Object.entries(root.site).filter(([key]) => !/^[A-Z]/.test(key)));
  await writeFiles(target.projectDir, {
    [`${docsFolder}/config.json`]: JSON.stringify({ site, versionControl: { ...root.versionControl, versions: [newest] } }),
    [`${docsFolder}/docs/versions/${newest.id}/config.json`]: "{}",
  });
}

/** A project in a new folder, with a home folder of its own for the CLI, so a test never touches the real one. */
export async function testContext(scene: Scene = {}): Promise<TestContext> {
  const cwd = path.join(await tempFolder(), "my-project");
  const homeDir = path.join(await tempFolder(), ".gitpagedocs");
  await writeFiles(cwd, { ".keep": "", ...scene.files });
  if (scene.config !== undefined) await writeFiles(homeDir, { ".gitpagedocsconfig": JSON.stringify(scene.config) });
  const env = { GITPAGEDOCS_CONFIG_DIR: homeDir, ...scene.env };
  const provider = scene.provider instanceof ScriptedProvider ? scene.provider : new ScriptedProvider();
  const answering = scene.provider ?? provider;
  const web = scene.web ?? new FakeWeb({});
  const steps: string[] = [];
  const startingSites: SiteTarget[] = [];
  const replacedSites: (ExistingSite | undefined)[] = [];
  const mcpStarts: string[] = [];
  const out = new MemoryOutput();
  const secrets = new SecretRegistry();
  const now = (): Date => new Date(TEST_DAY);
  return {
    cwd,
    env,
    packageDir: PACKAGE_DIR,
    version: TEST_VERSION,
    homeDir,
    out,
    prompter: new ScriptedPrompter(scene.answers),
    terminal: scene.terminal ?? true,
    store: new ConfigStore({ env }),
    secrets,
    log: new RunLog({ homeDir, secrets, now, onFailure: (reason) => out.warn(reason) }),
    programs: scene.programs ?? noRepository(),
    fetch: web.fetch,
    now,
    progress: { start: (label) => void steps.push(label), stop: () => undefined },
    input: scene.input ?? new ScriptedInput(),
    providers: { create: () => answering },
    generator: {
      writeTemplate: async (target, existing) => {
        startingSites.push(target);
        replacedSites.push(existing);
        await writeSmallTemplate(target, existing);
      },
    },
    mcp: { start: async (projectDir) => void mcpStarts.push(projectDir) },
    web,
    provider,
    steps,
    startingSites,
    replacedSites,
    mcpStarts,
  };
}

/** Runs the CLI with the arguments a person would type after `gitpagedocs`. */
export async function run(context: CliContext, ...args: string[]): Promise<void> {
  await buildProgram(context).parseAsync(args, { from: "user" });
}
