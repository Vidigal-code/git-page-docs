import { CONTENT_TYPE_IDS, MENU_LIST_KEYS, PROJECT_FILE_NAMES, ROUTE_LIST_KEYS, STANDARD_DOCS_DIR } from "@gitpagedocs/tools/config-format";
import { LANGS_DIRNAME, LANGUAGE_BUNDLE_EXTENSIONS } from "@gitpagedocs/tools/i18n";
import { DEFAULT_JSON_CONTEXT_SETTINGS, JSON_CONTEXT_DIRECTORY } from "@gitpagedocs/tools/json-context";
import { CONFIG_FILE_NAME } from "../config/model";
import type { SiteFolders } from "../site/folders";

/** One subject of `gitpagedocs info`, for a person or for a program that needs the same context. */
export interface InfoTopic {
  id: string;
  title: string;
  lines: string[];
}

/** What is true of this machine and this project when the overview is written. */
export interface InfoFacts {
  configFile: string;
  configExists: boolean;
  project: string;
  /** The project has settings of its own in the configuration. */
  hasEntry: boolean;
  folders: SiteFolders;
  /** The file of the project that declares its folders to the site. */
  declaredIn?: string;
  siteWritten: boolean;
  officialSiteUrl: string;
  /** One line for each command, as the help describes them. */
  commands: string[];
  /** One line for each setting. */
  settings: string[];
}

/** Who shows the project: a folder with another name is found only through the file that declares it. */
function renderingLine({ folders, declaredIn, officialSiteUrl }: InfoFacts): string {
  const both = `${officialSiteUrl} shows this repository, and so does its own GitHub Pages`;
  if (declaredIn) return `declared in ${declaredIn} - ${both}`;
  if (folders.docsFolder === STANDARD_DOCS_DIR) return `standard folders - ${both}`;
  return `folders of its own - only the GitHub Pages of this repository shows it; declare them in ${PROJECT_FILE_NAMES[0]} for ${officialSiteUrl} to find them`;
}

function projectLines(facts: InfoFacts): string[] {
  const { folders } = facts;
  return [
    `Configuration : ${facts.configFile}${facts.configExists ? "" : "  - not created yet: the defaults apply"}`,
    `Project       : ${facts.project}  (${facts.hasEntry ? "has settings of its own" : "no settings of its own: the ones of global apply"})`,
    `Docs folder   : ${folders.docsFolder}/  (config.json, ${LANGS_DIRNAME}/, docs/, icon.svg)${facts.siteWritten ? "" : '  - not written yet: run "gitpagedocs"'}`,
    `Layouts folder: ${folders.layoutsFolder}/  (config.json, templates/) when the project ships its own layouts`,
    `Shown by      : ${renderingLine(facts)}`,
  ];
}

/** Everything the CLI and the site do, in the order a person meets it. */
export function buildInfoTopics(facts: InfoFacts): InfoTopic[] {
  const { docsFolder } = facts.folders;
  return [
    { id: "project", title: "This project", lines: projectLines(facts) },
    {
      id: "structure",
      title: "Files and folders",
      lines: [
        `${CONFIG_FILE_NAME} holds every setting of the CLI: the defaults of all projects (global), one entry for each project (projects) and how the CLI behaves (config).`,
        'It is kept in the folder of the CLI in your home; "gitpagedocs config path <folder>" keeps it anywhere else. It never holds the key of a provider.',
        `${docsFolder}/config.json is the configuration of the site; it registers the languages and the versions.`,
        `${docsFolder}/${LANGS_DIRNAME}/<language>.json holds the texts of the site in one language (or any file set in site.languages).`,
        `${docsFolder}/docs/versions/<version>/config.json lists the pages and menus of one version.`,
        `${docsFolder}/docs/versions/<version>/<language>/ holds the pages of that version in one language.`,
        `${docsFolder}/docs/versions/<version>/<language>/${JSON_CONTEXT_DIRECTORY}/${DEFAULT_JSON_CONTEXT_SETTINGS.fileName} is the JSON context: the whole documentation of that language in one file, to hand to a model.`,
        'The JSON context carries the menus, the pages with what they say, the addresses they name, the settings and the layouts; "site.jsonContext" sets its name and what it carries.',
        `${docsFolder}/icon.svg is the icon of the site.`,
        'The folders can have other names: set "outputDir" and "layoutsDir", or pass --output and --layouts-dir.',
        `Folders with other names are declared to the site in one file at the root of the project: ${PROJECT_FILE_NAMES.join(", ")}.`,
        '  { "gitpagedocs": "docs", "gitpagelayouts": "layouts" }',
      ],
    },
    {
      id: "content",
      title: "Content types",
      lines: [
        `Types: ${CONTENT_TYPE_IDS.join(", ")}.`,
        `Route lists in the configuration of a version: ${ROUTE_LIST_KEYS.join(", ")}.`,
        `Menu lists in the configuration of a version: ${MENU_LIST_KEYS.join(", ")}.`,
        "md: Markdown pages with Mermaid blocks, source view, focus mode, copy and download.",
        "html: a static page shown inside the documentation, with its own shareable link.",
        "mmd: a Mermaid diagram with zoom and pan; a scenario file (.json, .js, .mjs, .ts, .txt, .ini) adds play, pause, speed and success or failure paths.",
        "code: a program (Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go, C) with its input and output; a configuration (.json, .xml, .txt, .ini, .config.js, .config.ts) adds the expected output and the steps of a debugger with breakpoints, variables and call stack.",
        "video, audio, pdf and sourceViewer: media players, a PDF viewer and a browser of the files of a repository.",
        "hierarchyPage and hierarchyMenu order the types on a page and in the menu.",
      ],
    },
    {
      id: "languages",
      title: "Languages",
      lines: [
        "site.languages registers each language by any name (en, pt-BR, Portuguese):",
        `  "languages": { "en": { "enabled": true, "path": "${STANDARD_DOCS_DIR}/${LANGS_DIRNAME}/en.json" }, "pt": false }`,
        `A switch alone reads the file from ${LANGS_DIRNAME}/; "path" points to any file of the repository that ends in one of ${LANGUAGE_BUNDLE_EXTENSIONS.join(", ")}.`,
        "Every language file names every registered language, for the language selector.",
        'Change them with "gitpagedocs config languages" and "gitpagedocs config language <name> on|off|path <file>|add [file]|remove".',
        "versionControl.updateDateFormat sets how the date of a version is written in each language.",
        'The languages the AI writes the documentation in are a setting of their own: "languages" (pt, en, es).',
      ],
    },
    { id: "commands", title: "Commands", lines: facts.commands },
    {
      id: "settings",
      title: `Settings of ${CONFIG_FILE_NAME}`,
      lines: ["global.* holds for every project, project.* for this one, config.* for the CLI itself.", ...facts.settings],
    },
    {
      id: "ai",
      title: "Documentation written by AI",
      lines: [
        '"gitpagedocs ai" asks what to document and how, saves the answers as the settings of the project and writes the documentation.',
        '"gitpagedocs document" writes it again from what is saved; "document:repo", "document:file" and "document:folder" name what to read for one run.',
        'The setting "paths" takes folders and files of the project, the folder of a GitHub repository (https://github.com/<owner>/<repo>/tree/<branch>/<folder>) and web pages.',
        'Any model the provider accepts can be used: gitpagedocs config set project.model <name>.',
        "The key of a provider is asked at each run, or read from its environment variable; it is never written to a file.",
        "What is written is one version of the site: its pages in each language, its menus and its configuration.",
        'Writing the site also writes its JSON context, from the files as they are; "gitpagedocs context" writes it again after a change made by hand.',
      ],
    },
  ];
}

export function formatInfoTopics(topics: readonly InfoTopic[]): string {
  return topics.map((topic) => [`  ${topic.title}`, ...topic.lines.map((line) => `    ${line}`)].join("\n")).join("\n\n");
}
