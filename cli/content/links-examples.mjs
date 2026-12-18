/**
 * Example links of the generated documentation: four links, two that open in a
 * new tab and two that open in place of the documentation, and the
 * configuration that lists them, written once in every format a configuration
 * can have. One set per language of the site.
 */

import { createConfigWriters, escapeXml, xmlAttributes } from "./config-writers.mjs";

const ADDRESSES = {
  repository: "https://github.com/Vidigal-code/git-page-docs",
  package: "https://www.npmjs.com/package/@gitpagedocs/cli",
  site: "https://vidigal-code.github.io/git-page-docs/",
  guide: "https://vidigal-code.github.io/git-page-docs/introduction-guide/",
};

const TEXT = {
  en: {
    title: "Useful links",
    description: "Four links. Two open in a new tab and two open here, in place of the documentation.",
    repository: { title: "Repository", description: "The source code of Git Page Docs, its issues and its releases." },
    package: { title: "Command line", description: "The package that creates a documentation site.", label: "See the package" },
    site: { title: "Published site", description: "The documentation of the project, read by the viewer.", label: "Go to the site" },
    guide: { title: "Introduction guide", description: "A walk through the site, step by step.", label: "Start the guide" },
  },
  pt: {
    title: "Links úteis",
    description: "Quatro links. Dois abrem em uma nova aba e dois abrem aqui, no lugar da documentação.",
    repository: { title: "Repositório", description: "O código-fonte do Git Page Docs, suas issues e suas versões." },
    package: { title: "Linha de comando", description: "O pacote que cria um site de documentação.", label: "Ver o pacote" },
    site: { title: "Site publicado", description: "A documentação do projeto, lida pelo visualizador.", label: "Ir para o site" },
    guide: { title: "Guia de introdução", description: "Um passeio pelo site, passo a passo.", label: "Começar o guia" },
  },
  es: {
    title: "Enlaces útiles",
    description: "Cuatro enlaces. Dos se abren en una pestaña nueva y dos se abren aquí, en lugar de la documentación.",
    repository: { title: "Repositorio", description: "El código fuente de Git Page Docs, sus issues y sus versiones." },
    package: { title: "Línea de comandos", description: "El paquete que crea un sitio de documentación.", label: "Ver el paquete" },
    site: { title: "Sitio publicado", description: "La documentación del proyecto, leída por el visor.", label: "Ir al sitio" },
    guide: { title: "Guía de introducción", description: "Un recorrido por el sitio, paso a paso.", label: "Empezar la guía" },
  },
};

function buildConfig(siteLanguage) {
  const text = TEXT[siteLanguage];
  const item = (part, extras = {}) => ({ title: text[part].title, description: text[part].description, url: ADDRESSES[part], ...extras });
  return {
    title: text.title,
    description: text.description,
    columns: 2,
    target: "newTab",
    button: { icon: "FiExternalLink", iconVisible: true, width: "full" },
    items: [
      item("repository"),
      item("package", { button: { label: text.package.label, icon: "FiPackage" } }),
      item("site", { target: "sameTab", button: { label: text.site.label, icon: "FiArrowRight" } }),
      item("guide", { target: "sameTab", button: { label: text.guide.label, icon: "FiBookOpen" } }),
    ],
  };
}

function xmlItem(item) {
  return [
    `  <item${xmlAttributes({ url: item.url, ...(item.target ? { target: item.target } : {}) })}>`,
    `    <title>${escapeXml(item.title)}</title>`,
    `    <description>${escapeXml(item.description)}</description>`,
    ...(item.button ? [`    <button${xmlAttributes(item.button)}/>`] : []),
    "  </item>",
  ];
}

/** Writers of a configuration, by the format of its file. */
const CONFIG_WRITERS = createConfigWriters((config) => [
  `<links${xmlAttributes({ columns: config.columns, target: config.target })}>`,
  `  <title>${escapeXml(config.title)}</title>`,
  `  <description>${escapeXml(config.description)}</description>`,
  `  <button${xmlAttributes(config.button)}/>`,
  ...config.items.flatMap(xmlItem),
  "</links>",
]);

/** Formats a links configuration can be written in, in the order of the example routes. */
export const LINKS_CONFIG_FORMATS = Object.keys(CONFIG_WRITERS);

/** Name of the example configuration of one format. */
export function linksConfigFileName(format) {
  return `links.${format}`;
}

/** Title and description of the example, in one language of the site. */
export function linksExampleText(siteLanguage) {
  const { title, description } = TEXT[siteLanguage];
  return { title, description };
}

function buildLanguageFiles(siteLanguage) {
  const config = buildConfig(siteLanguage);
  return Object.fromEntries(LINKS_CONFIG_FORMATS.map((format) => [linksConfigFileName(format), CONFIG_WRITERS[format](config)]));
}

/** Example files per language of the site: `{ en: { "links.json": "...", "links.xml": "..." } }`. */
export const LINKS_EXAMPLES = Object.fromEntries(Object.keys(TEXT).map((siteLanguage) => [siteLanguage, buildLanguageFiles(siteLanguage)]));
