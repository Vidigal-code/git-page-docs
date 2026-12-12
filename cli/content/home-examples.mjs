/**
 * Cover of the generated documentation: the introduction of the project, its
 * calls to action, its video and its highlights. One cover per language of the site.
 */
import { DEFAULT_PROJECT_LINK, DEFAULT_RENDERING_URL } from "../builders/project-links.mjs";

/** Folder of the published site that holds the introduction video of each language and its captions. */
const VIDEO_FOLDER_URL = `${DEFAULT_RENDERING_URL}videos/`;
/** Page of the documentation the first action opens: the first steps. */
const FIRST_STEPS_ROUTE_ID = 1;
/** Page of the documentation the second action opens: the overview of the project. */
const OVERVIEW_ROUTE_ID = 2;
const INSTALL_COMMAND = "npx @gitpagedocs/cli";

const TEXT = {
  en: {
    routeTitle: "Cover",
    routeDescription: "The cover of this documentation: an introduction, a video and the way into the pages.",
    eyebrow: "Documentation in your repository",
    title: "GitPageDocs",
    subtitle: "Turn the files of a repository into a documentation site.",
    introduction: "Write your pages in Markdown, HTML, video, audio, PDF, diagrams and code, keep them in your repository and publish them with GitHub Pages. One command creates the site, with versions, languages, themes and a search over everything.",
    start: "Open the documentation",
    overview: "Project overview",
    repository: "See it on GitHub",
    video: "Introduction to GitPageDocs",
    features: [
      { title: "One command", description: "The command line creates the folder, the configuration and the first pages.", icon: "FiTerminal" },
      { title: "Every kind of content", description: "Markdown, HTML, video, audio, PDF, diagrams, code and files to download.", icon: "FiLayers" },
      { title: "Versions and languages", description: "Each version keeps its own pages, in every language of the site.", icon: "FiGlobe" },
      { title: "Themes", description: "Layouts with a light and a dark mode, chosen by the reader.", icon: "FiDroplet" },
    ],
  },
  pt: {
    routeTitle: "Capa",
    routeDescription: "A capa desta documentação: uma introdução, um vídeo e a entrada para as páginas.",
    eyebrow: "Documentação no seu repositório",
    title: "GitPageDocs",
    subtitle: "Transforme os arquivos de um repositório em um site de documentação.",
    introduction: "Escreva suas páginas em Markdown, HTML, vídeo, áudio, PDF, diagramas e código, guarde tudo no seu repositório e publique com o GitHub Pages. Um comando cria o site, com versões, idiomas, temas e busca em todo o conteúdo.",
    start: "Abrir a documentação",
    overview: "Visão geral do projeto",
    repository: "Ver no GitHub",
    video: "Introdução ao GitPageDocs",
    features: [
      { title: "Um comando", description: "A linha de comando cria a pasta, a configuração e as primeiras páginas.", icon: "FiTerminal" },
      { title: "Todo tipo de conteúdo", description: "Markdown, HTML, vídeo, áudio, PDF, diagramas, código e arquivos para baixar.", icon: "FiLayers" },
      { title: "Versões e idiomas", description: "Cada versão guarda as suas páginas, em todos os idiomas do site.", icon: "FiGlobe" },
      { title: "Temas", description: "Layouts com modo claro e escuro, escolhidos pelo leitor.", icon: "FiDroplet" },
    ],
  },
  es: {
    routeTitle: "Portada",
    routeDescription: "La portada de esta documentación: una introducción, un video y la entrada a las páginas.",
    eyebrow: "Documentación en tu repositorio",
    title: "GitPageDocs",
    subtitle: "Convierte los archivos de un repositorio en un sitio de documentación.",
    introduction: "Escribe tus páginas en Markdown, HTML, video, audio, PDF, diagramas y código, guárdalas en tu repositorio y publícalas con GitHub Pages. Un comando crea el sitio, con versiones, idiomas, temas y búsqueda en todo el contenido.",
    start: "Abrir la documentación",
    overview: "Visión general del proyecto",
    repository: "Ver en GitHub",
    video: "Introducción a GitPageDocs",
    features: [
      { title: "Un comando", description: "La línea de comandos crea la carpeta, la configuración y las primeras páginas.", icon: "FiTerminal" },
      { title: "Todo tipo de contenido", description: "Markdown, HTML, video, audio, PDF, diagramas, código y archivos para descargar.", icon: "FiLayers" },
      { title: "Versiones e idiomas", description: "Cada versión guarda sus páginas, en todos los idiomas del sitio.", icon: "FiGlobe" },
      { title: "Temas", description: "Layouts con modo claro y oscuro, elegidos por el lector.", icon: "FiDroplet" },
    ],
  },
};

/** Language of the narration each site language hears; the captions are always in the site language. */
const NARRATION_LANGUAGE = { en: "en", pt: "pt", es: "en" };

/** Name of the introduction video a site language watches, without its extension. */
export function introductionVideoName(siteLanguage) {
  return `introduction-${NARRATION_LANGUAGE[siteLanguage]}`;
}

/** Name of the captions of the introduction in one site language, without its extension. */
export function introductionCaptionsName(siteLanguage) {
  return `introduction-${siteLanguage}`;
}

function buildConfig(siteLanguage) {
  const text = TEXT[siteLanguage];
  const videoUrl = `${VIDEO_FOLDER_URL}${introductionVideoName(siteLanguage)}`;
  return {
    eyebrow: text.eyebrow,
    title: text.title,
    subtitle: text.subtitle,
    introduction: text.introduction,
    command: INSTALL_COMMAND,
    motion: true,
    actions: [
      { label: text.start, route: FIRST_STEPS_ROUTE_ID, style: "primary", icon: "FiBookOpen" },
      { label: text.overview, route: OVERVIEW_ROUTE_ID, style: "secondary", icon: "FiCompass" },
      { label: text.repository, url: DEFAULT_PROJECT_LINK, style: "secondary", icon: "FiGithub", newTab: true },
    ],
    video: { url: `${videoUrl}.mp4`, title: text.video, poster: `${videoUrl}.jpg`, captions: `${VIDEO_FOLDER_URL}${introductionCaptionsName(siteLanguage)}.vtt` },
    features: text.features,
  };
}

/** Name of the configuration of the cover, in the `home` folder of each language. */
export const HOME_CONFIG_FILE = "home.json";

/** Title and description of the cover route, in one language of the site. */
export function homeExampleText(siteLanguage) {
  const { routeTitle, routeDescription } = TEXT[siteLanguage];
  return { title: routeTitle, description: routeDescription };
}

/** The cover per language of the site: `{ en: { "home.json": "..." } }`. */
export const HOME_EXAMPLES = Object.fromEntries(
  Object.keys(TEXT).map((siteLanguage) => [siteLanguage, { [HOME_CONFIG_FILE]: `${JSON.stringify(buildConfig(siteLanguage), null, 2)}
` }]),
);
