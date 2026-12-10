import { versionDocPath } from "../contracts/doc-folders.mjs";
import { PACKAGE_VERSION } from "../contracts/doc-versions.mjs";

const docsDirectory = `gitpagedocs/docs/versions/${PACKAGE_VERSION}`;
const LANGUAGES = ["en", "pt", "es"];
/** Path of a file of the examples, in the folder of its kind. */
const docPath = (language, kind, file) => versionDocPath(PACKAGE_VERSION, language, kind, file);
const localizedPath = (kind, file) => Object.fromEntries(LANGUAGES.map((language) => [language, docPath(language, kind, file)]));

const menuLabels = (titles, file) => Object.fromEntries(LANGUAGES.map((language) => [language, {
  title: titles[language], "pathClick": docPath(language, "md", file),
}]));

export const PARENT_MENU_JSON = JSON.stringify({
  id: 1000,
  ...menuLabels({ en: "Guides", pt: "Guias", es: "Guías" }, "guides.md"),
  submenus: [{
    id: 1001,
    ...menuLabels({ en: "Configure your site", pt: "Configure seu site", es: "Configura tu sitio" }, "configure-your-site.md"),
    submenus: [{ id: 13, ...menuLabels({ en: "Configuration", pt: "Configuração", es: "Configuración" }, "configuration.md") }],
  }],
}, null, 2);

export const HTML_ROUTE_JSON = JSON.stringify({
  id: 29,
  title: { en: "DOOM: HTML example", pt: "DOOM: exemplo HTML", es: "DOOM: ejemplo HTML" },
  description: { en: "An interactive HTML container", pt: "Um container HTML interativo", es: "Un contenedor HTML interactivo" },
  titleIsVisible: true,
  descriptionIsVisible: true,
  path: localizedPath("html", "doom.html"),
  container: "full",
  fullscreenEnabled: true,
  blockLink: true,
}, null, 2);

export const RECIPE_ROOT_JSON = JSON.stringify({
  site: {
    name: "Documentação • Guía • Documentation",
    docsVersion: PACKAGE_VERSION,
    languages: { en: true, pt: true, es: true },
    nestedMenusEnabled: true,
    activeNavigation: true,
    routeGuide: true,
    focusMode: { enabled: true },
    focusMode: { copyEnabled: true, downloadEnabled: true, sectionNavigationEnabled: true, documentNavigationEnabled: true },
    icons: {
      defaults: { reactIcon: true, size: "22px", colorDark: "currentColor", colorLight: "currentColor" },
      languageSelector: { tag: "SiGoogletranslate" },
      themeSelector: { tag: "LuPencil" },
      versionSelector: { tag: "LuGitBranch" },
      focusMode: { tag: "LuScanEye" },
      quickNavigation: { tag: "LuSearch" },
      pdfDownload: { tag: "LuDownload" },
      pdfOpenInNewTab: { tag: "LuExternalLink" },
      documentPrevious: { tag: "LuChevronLeft" },
      documentNext: { tag: "LuChevronRight" },
    },
    pdf: { enabled: true, previewEnabled: true, downloadEnabled: true, openInNewTabEnabled: true },
  },
  versionControl: { versions: [{ id: PACKAGE_VERSION, path: `${docsDirectory}/config.json` }] },
}, null, 2);

export const RECIPE_VERSION_JSON = JSON.stringify({
  routeDefaults: { routeGuide: true },
  "routesMd": [
    { id: 101, title: { en: "Start", pt: "Início", es: "Inicio" }, path: localizedPath("md", "start.md") },
    { id: 102, title: { en: "Next steps", pt: "Próximos passos", es: "Próximos pasos" }, path: localizedPath("md", "next-steps.md") },
  ],
  "menusHeaderMd": [{
    id: 3100,
    en: { title: "Guides" }, pt: { title: "Guias" }, es: { title: "Guías" },
    submenus: [{
      id: 3101,
      en: { title: "Getting started" }, pt: { title: "Primeiros passos" }, es: { title: "Primeros pasos" },
      submenus: [
        { id: 101, en: { title: "Start", "pathClick": docPath("en", "md", "start.md") }, pt: { title: "Início", "pathClick": docPath("pt", "md", "start.md") }, es: { title: "Inicio", "pathClick": docPath("es", "md", "start.md") } },
        { id: 102, en: { title: "Next steps", "pathClick": docPath("en", "md", "next-steps.md") }, pt: { title: "Próximos passos", "pathClick": docPath("pt", "md", "next-steps.md") }, es: { title: "Próximos pasos", "pathClick": docPath("es", "md", "next-steps.md") } },
      ],
    }],
  }],
}, null, 2);
