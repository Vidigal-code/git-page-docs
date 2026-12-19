import { CONTENT_TYPE_IDS, LANGS_DIRNAME, MENU_LIST_KEYS, PROJECT_FILE_NAMES, ROUTE_LIST_KEYS, STANDARD_DOCS_DIR } from "@gitpagedocs/tools";
import type { ProjectFileName } from "@gitpagedocs/tools";
import { PROJECT_SETTINGS_FILENAME, type ProjectSettings } from "./project-settings";
import { SETTING_DESCRIPTIONS, SETTING_KEYS } from "./setting-keys";

export interface InfoTopic {
  id: string;
  title: string;
  lines: string[];
}

export interface InfoContext {
  settings: ProjectSettings;
  /** Path of the settings file in use; null when the defaults apply. */
  settingsPath: string | null;
  /** File that declares the folders to the site; null when the project has none. */
  projectFile: ProjectFileName | null;
  /** Whether the site configuration of the project exists. */
  siteConfigured: boolean;
  officialSiteUrl: string;
}

/** Who renders the project: a folder with another name is found only through the file that declares it. */
function renderingLine({ settings, projectFile, officialSiteUrl }: InfoContext): string {
  if (projectFile) return `declared in ${projectFile} - ${officialSiteUrl} renders this repository, and so does its own GitHub Pages deploy`;
  if (settings.structure.docsDir === STANDARD_DOCS_DIR) {
    return `standard structure - ${officialSiteUrl} renders this repository, and so does its own GitHub Pages deploy`;
  }
  return `custom structure - only the GitHub Pages deploy of this repository renders it; declare the folders in ${PROJECT_FILE_NAMES[0]} for ${officialSiteUrl} to find them`;
}

function structureLines(context: InfoContext): string[] {
  const { settings, settingsPath, siteConfigured } = context;
  const { docsDir, layoutsDir } = settings.structure;
  return [
    `Settings file : ${settingsPath ?? NO_SETTINGS_FILE}`,
    `Docs folder   : ${docsDir}/  (config.json, ${LANGS_DIRNAME}/, docs/, icon.svg)${siteConfigured ? "" : "  - not generated yet, run `gitpagedocs`"}`,
    `Layouts folder: ${layoutsDir}/  (config.json, templates/) when the project ships its own layouts`,
    `Rendering     : ${renderingLine(context)}`,
  ];
}

/** Everything the CLI and the site do, in the order a person meets it. */
const NO_SETTINGS_FILE = `none yet (defaults apply; \`gitpagedocs config\` creates ${PROJECT_SETTINGS_FILENAME})`;

export function buildInfoTopics(context: InfoContext): InfoTopic[] {
  const { docsDir } = context.settings.structure;
  return [
    {
      id: "project",
      title: "This project",
      lines: structureLines(context),
    },
    {
      id: "structure",
      title: "Folder structure",
      lines: [
        `${PROJECT_SETTINGS_FILENAME} holds the folder names and the AI options; it never holds an API key.`,
        `${docsDir}/config.json is the global site configuration; it registers the languages and the versions.`,
        `${docsDir}/${LANGS_DIRNAME}/<language>.json holds the UI strings of one language (or any path set in site.languages).`,
        `${docsDir}/docs/versions/<version>/config.json lists the routes and menus of one version.`,
        `${docsDir}/docs/versions/<version>/<language>/ holds the pages of that version in one language.`,
        "Folder names are free: set them with `gitpagedocs config` or with --output and --layouts-dir.",
        `Folders with other names are declared to the site in one file at the root: ${PROJECT_FILE_NAMES.join(", ")}.`,
        '  { "gitpagedocs": "docs", "gitpagelayouts": "layouts" }',
      ],
    },
    {
      id: "content",
      title: "Content types",
      lines: [
        `Types: ${CONTENT_TYPE_IDS.join(", ")}.`,
        `Route lists in a version config: ${ROUTE_LIST_KEYS.join(", ")}.`,
        `Menu lists in a version config: ${MENU_LIST_KEYS.join(", ")}.`,
        "md: Markdown pages with Mermaid blocks, source view, focus mode, copy and download.",
        "html: a static page shown inside the documentation, with its own shareable link.",
        "mmd: a Mermaid diagram with zoom and pan; a scenario file (.json, .js, .ts) adds play, pause, speed and success or failure paths.",
        "code: a program (Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go, C) with its input and output; a configuration (.json, .xml, .txt, .ini, .config.js, .config.ts) adds the expected output and the steps of a debugger with breakpoints, variables and call stack.",
        "video, audio, pdf and sourceViewer: media players, a PDF viewer and a repository file browser.",
        "hierarchyPage and hierarchyMenu order the types on a page and in the menu.",
      ],
    },
    {
      id: "languages",
      title: "Languages",
      lines: [
        "site.languages registers each language by any name (en, pt-BR, Portuguese):",
        '  "languages": { "en": { "enabled": true, "path": "gitpagedocs/langs/en.json" }, "pt": false }',
        "A flag alone reads the file from the langs folder; `path` points to any .json, .js, .mjs or .ts file in the repository.",
        "Every language file names every registered language, for the language selector.",
        "Manage them with `gitpagedocs config languages` and `gitpagedocs config language <name> ...`.",
        "versionControl.updateDateFormat sets how the update date of a version is written in each language.",
      ],
    },
    {
      id: "commands",
      title: "Commands",
      lines: [
        "gitpagedocs                    Generate or refresh the documentation structure",
        "gitpagedocs config             Edit every setting step by step (folders, languages, AI)",
        "gitpagedocs config show        Print the settings and the site configuration",
        "gitpagedocs config get <key>   Print one setting",
        "gitpagedocs config set <key> <value> [--user]   Change one setting",
        "gitpagedocs config languages   List the registered languages",
        "gitpagedocs config language <name> on|off|path <file>|add [file]|remove",
        "gitpagedocs config path        Print where the settings file is",
        "gitpagedocs config clear       Delete the settings files",
        "gitpagedocs info [topic] [--json]   This overview, one topic of it, or all of it as JSON",
        "gitpagedocs ai | document | chat    Write documentation with an AI provider, or talk to one",
        "gitpagedocs provider | models       List the AI providers and their models",
        "gitpagedocs docs               Refresh the managed sections of README, CONTRIBUTING and SECURITY",
        "gitpagedocs deploy | pages deploy | pages actions   Publish to GitHub Pages",
        "gitpagedocs password           Protect the documentation with an access key",
        "gitpagedocs doctor | version | update | mcp       Diagnostics, version, update and the MCP server",
      ],
    },
    {
      id: "settings",
      title: "Settings keys",
      lines: SETTING_KEYS.map((key) => `${key.padEnd(22)} ${SETTING_DESCRIPTIONS[key]}`),
    },
    {
      id: "ai",
      title: "AI commands",
      lines: [
        "The AI commands read the same settings file: provider, model, folders to read, languages and output folder.",
        "Any model name the provider accepts can be used: `gitpagedocs config set ai.model <name>`.",
        "An API key is asked for each run or read from the environment; it is never written to a file.",
        "Generated pages go to the AI output folder and are linked into the newest version config.",
      ],
    },
  ];
}

export function findInfoTopic(topics: readonly InfoTopic[], id: string): InfoTopic | undefined {
  return topics.find((topic) => topic.id === id.toLowerCase());
}

export function formatInfoTopics(topics: readonly InfoTopic[]): string {
  return topics.map((topic) => [`  ${topic.title}`, ...topic.lines.map((line) => `    ${line}`)].join("\n")).join("\n\n");
}
