/**
 * The section of a container guide about a configuration written as lines of
 * text and about one kept in several files, in every language of the site.
 * Each container has the same configuration written in the three ways, so the
 * guide shows files that give the same result.
 */

const FENCE = "```";
/** The language a fenced example is highlighted as, by the extension of its file. */
const FENCE_LANGUAGE = { txt: "txt", ini: "ini", json: "json" };
/** The page of the guide that holds the rules of `extends`, beside the guide of each container. */
const CONFIGURATION_PAGE = "configuration.md";

const json = (value) => JSON.stringify(value, null, 2);
const lines = (...rows) => `${rows.join("\n")}\n`;

const LINKS = [
  { title: "Repository", url: "https://github.com/me/project" },
  { title: "Site", url: "https://example.com" },
];
const DOWNLOADS = [
  { title: "Guide", file: "guide.pdf" },
  { title: "Source", url: "https://example.com/project.zip" },
];
const ACTIONS = [{ label: "Open the guide", route: 1 }];
/** What the example program reads and what it prints. */
const PROGRAM_INPUT = "3\n";
const PROGRAM_OUTPUT = "6\n";
/** The two as a line of text writes them: a JSON value, which keeps the line break in one line. */
const PROGRAM_LINES = [`input = ${JSON.stringify(PROGRAM_INPUT)}`, `output = ${JSON.stringify(PROGRAM_OUTPUT)}`];
const STEPS = [
  { line: 1, note: "Reads n." },
  { line: 3, variables: { n: 3 }, output: PROGRAM_OUTPUT },
];
const SCENARIOS = [{ id: "publish", title: "Publish", outcome: "success", steps: [{ nodes: ["build"], edges: ["write->build"] }, { nodes: ["publish"], edges: ["build->publish"], status: "success" }] }];

/**
 * The same configuration of each container in three ways: `text` as lines of
 * `key = value`, `sections` with the sections of an `.ini` file, and `joined`
 * as the files `extends` puts together. The first file of each one is the
 * configuration a route names.
 */
export const CONTAINER_CONFIG_PARTS = Object.freeze({
  links: {
    text: { "links.txt": lines("# Where the links open, and the label of their button.", "title = Useful links", "target = newTab", "button.label = Open", `items = ${JSON.stringify(LINKS)}`) },
    sections: { "links.ini": lines("title = Useful links", "target = newTab", `items = ${JSON.stringify(LINKS)}`, "", "[button]", "label = Open") },
    joined: {
      "links.json": `${json({ extends: ["shared/button.ini", "shared/project.json"], title: "Useful links", items: [LINKS[1]] })}\n`,
      "shared/button.ini": lines("target = newTab", "", "[button]", "label = Open"),
      "shared/project.json": `${json({ items: [LINKS[0]] })}\n`,
    },
  },
  downloads: {
    text: { "downloads.txt": lines("# The columns and the label of every button.", "title = Files", "columns = 2", "button.label = Download", `items = ${JSON.stringify(DOWNLOADS)}`) },
    sections: { "downloads.ini": lines("title = Files", "columns = 2", `items = ${JSON.stringify(DOWNLOADS)}`, "", "[button]", "label = Download") },
    joined: {
      "downloads.json": `${json({ extends: ["shared/button.ini", "shared/guide.json"], title: "Files", items: [DOWNLOADS[1]] })}\n`,
      "shared/button.ini": lines("columns = 2", "", "[button]", "label = Download"),
      "shared/guide.json": `${json({ items: [DOWNLOADS[0]] })}\n`,
    },
  },
  home: {
    text: {
      "home.txt": lines("# The texts of the cover and the room at its sides.", "title = My project", "subtitle = What it does", "command = npm install my-project", "sideMargin.min = 24", "sideMargin.max = 112", "sideMargin.fluid = 6", `actions = ${JSON.stringify(ACTIONS)}`),
    },
    sections: {
      "home.ini": lines("title = My project", "subtitle = What it does", "command = npm install my-project", `actions = ${JSON.stringify(ACTIONS)}`, "", "[sideMargin]", "min = 24", "max = 112", "fluid = 6"),
    },
    joined: {
      "home.json": `${json({ extends: "shared/look.ini", title: "My project", subtitle: "What it does", command: "npm install my-project", actions: ACTIONS })}\n`,
      "shared/look.ini": lines("[sideMargin]", "min = 24", "max = 112", "fluid = 6"),
    },
  },
  code: {
    text: {
      "code.txt": lines("# The program, what it reads and the steps of the debugger.", "title = Sum", "file = sum.py", ...PROGRAM_LINES, "debug.stepDurationMs = 800", "debug.breakpoints = [3]", `debug.steps = ${JSON.stringify(STEPS)}`),
    },
    sections: {
      "code.ini": lines("title = Sum", "file = sum.py", ...PROGRAM_LINES, "", "[debug]", "stepDurationMs = 800", "breakpoints = [3]", `steps = ${JSON.stringify(STEPS)}`),
    },
    joined: {
      "code.json": `${json({ extends: "debug/steps.ini", title: "Sum", file: "sum.py", input: PROGRAM_INPUT, output: PROGRAM_OUTPUT })}\n`,
      "debug/steps.ini": lines("[debug]", "stepDurationMs = 800", "breakpoints = [3]", `steps = ${JSON.stringify(STEPS)}`),
    },
  },
  mermaid: {
    text: {
      "mermaid-config.txt": lines("# The diagram and the scenarios that walk through it.", "title = Publishing flow", "diagram = flow.mmd", "playback.stepDurationMs = 900", `scenarios = ${JSON.stringify(SCENARIOS)}`),
    },
    sections: {
      "mermaid-config.ini": lines("title = Publishing flow", "diagram = flow.mmd", `scenarios = ${JSON.stringify(SCENARIOS)}`, "", "[playback]", "stepDurationMs = 900"),
    },
    joined: {
      "mermaid-config.json": `${json({ extends: ["shared/playback.ini", "scenarios/publish.json"], title: "Publishing flow", diagram: "flow.mmd" })}\n`,
      "shared/playback.ini": lines("[playback]", "stepDurationMs = 900"),
      "scenarios/publish.json": `${json({ scenarios: SCENARIOS })}\n`,
    },
  },
});

const TEXTS = {
  en: {
    heading: "## Text files and several files",
    text: "A `.txt` file has one `key = value` on each line. A dot in the name puts a key inside another, `#` and `;` start a comment, and a list or an object is a JSON value written on one line:",
    sections: "An `.ini` file is the same with sections: the keys after a `[name]` line go inside `name`.",
    joined: "Any of these files can name others in `extends`, to keep in one place what several configurations repeat. The files are joined in the order they are named, lists one after the other, and the keys of the configuration itself are applied last. A path written inside a joined file starts at the folder of the configuration the route names.",
    same: "The files below give the same result as the ones above:",
    rules: (page) => `The formats a named file can have, the limits and what happens when a file cannot be used are in [A configuration in several files](${page}).`,
  },
  pt: {
    heading: "## Arquivos de texto e vários arquivos",
    text: "Um arquivo `.txt` tem um `chave = valor` em cada linha. Um ponto no nome coloca uma chave dentro de outra, `#` e `;` começam um comentário, e uma lista ou um objeto é um valor JSON escrito em uma linha:",
    sections: "Um arquivo `.ini` é igual, com seções: as chaves depois de uma linha `[nome]` ficam dentro de `nome`.",
    joined: "Qualquer um desses arquivos pode indicar outros em `extends`, para manter em um só lugar o que várias configurações repetem. Os arquivos são unidos na ordem em que são indicados, as listas uma depois da outra, e as chaves da própria configuração são aplicadas por último. Um caminho escrito dentro de um arquivo unido começa na pasta da configuração que a rota indica.",
    same: "Os arquivos abaixo dão o mesmo resultado que os de cima:",
    rules: (page) => `Os formatos que um arquivo indicado pode ter, os limites e o que acontece quando um arquivo não pode ser usado estão em [Uma configuração em vários arquivos](${page}).`,
  },
  es: {
    heading: "## Archivos de texto y varios archivos",
    text: "Un archivo `.txt` tiene un `clave = valor` en cada línea. Un punto en el nombre pone una clave dentro de otra, `#` y `;` empiezan un comentario, y una lista o un objeto es un valor JSON escrito en una línea:",
    sections: "Un archivo `.ini` es igual, con secciones: las claves después de una línea `[nombre]` quedan dentro de `nombre`.",
    joined: "Cualquiera de estos archivos puede indicar otros en `extends`, para mantener en un solo lugar lo que varias configuraciones repiten. Los archivos se unen en el orden en que se indican, las listas una después de la otra, y las claves de la propia configuración se aplican al final. Una ruta escrita dentro de un archivo unido empieza en la carpeta de la configuración que la ruta indica.",
    same: "Los archivos de abajo dan el mismo resultado que los de arriba:",
    rules: (page) => `Los formatos que puede tener un archivo indicado, los límites y lo que ocurre cuando un archivo no se puede usar están en [Una configuración en varios archivos](${page}).`,
  },
};

/** One file of an example, under its name. */
function fenced([name, content]) {
  const language = FENCE_LANGUAGE[name.slice(name.lastIndexOf(".") + 1)];
  return [`\`${name}\``, "", `${FENCE}${language}`, content.trimEnd(), FENCE].join("\n");
}

const fencedFiles = (files) => Object.entries(files).map(fenced).join("\n\n");

/**
 * The section of the guide of `container`, in `language`.
 * @param {keyof typeof CONTAINER_CONFIG_PARTS} container
 * @param {keyof typeof TEXTS} language
 */
export function containerConfigPartsSection(container, language) {
  const { text, sections, joined } = CONTAINER_CONFIG_PARTS[container];
  const texts = TEXTS[language];
  return [
    texts.heading,
    texts.text,
    fencedFiles(text),
    texts.sections,
    fencedFiles(sections),
    `${texts.joined} ${texts.same}`,
    fencedFiles(joined),
    texts.rules(CONFIGURATION_PAGE),
  ].join("\n\n");
}
