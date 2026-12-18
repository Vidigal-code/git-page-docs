/** Build version config (routes, menus) for each doc version */

import { versionDocPath } from "../contracts/doc-folders.mjs";
import {
  ROUTE_PATHS,
  VIDEO_IDS,
  AUDIO_IDS,
  PAGE2_AUDIO,
  PDF_GUIDE_FILENAME,
  HTML_DOOM_FILENAME,
} from "../data/path-mappings.mjs";
import {
  ROUTE_META_ID1,
  ROUTE_META_ID2,
  ROUTE_META_ID3,
  ROUTE_META_ID4,
  ROUTE_META_ID5,
  ROUTE_META_ID6,
  REFERENCE_ROUTE_METAS,
  VIDEO_META_ID1,
  VIDEO_META_ID2,
  VIDEO_META_ID3,
  VIDEO_META_ID4,
  AUDIO_META_ID12,
  PDF_GUIDE_META,
  MERMAID_ROUTE_METAS,
  CODE_ROUTE_METAS,
  DOWNLOADS_ROUTE_METAS,
  LINKS_ROUTE_METAS,
  HOME_ROUTE_METAS,
  HTML_DOOM_META,
  HTML_PAGE_META,
  SOURCE_VIEWER_META,
  DEFAULT_HIERARCHY,
  VIDEO_FIRST_HIERARCHY,
} from "../data/route-metas.mjs";
import { buildAudioRoute, buildCodeRoute, buildDownloadsRoute, buildHomeRoute, buildLinksRoute, buildMdRoute, buildMmdRoute, buildPdfRoute, buildSourceViewerRoute, buildVideoRoute } from "./route-builders.mjs";
import { MERMAID_CONFIG_FILENAMES, MERMAID_DIAGRAM_FILENAME } from "../content/mermaid-examples.mjs";
import { codeConfigFileName } from "../content/code-examples.mjs";
import { downloadsConfigFileName } from "../content/downloads-examples.mjs";
import { linksConfigFileName } from "../content/links-examples.mjs";
import { HOME_CONFIG_FILE } from "../content/home-examples.mjs";
import { DEFAULT_RENDERING_URL, resolveSourceViewerPath } from "./project-links.mjs";
import { MARKDOWN_MENU_SECTIONS } from "../data/menu-sections.mjs";
import { SUPPORTED_LANGUAGES } from "../contracts/languages.mjs";
import { COMPOSED_PAGES } from "../data/composed-pages.mjs";
import { buildPaginatedRoutes, PAGINATED_PAGE } from "../data/paginated-pages.mjs";

/** Demo route protections showcasing the "Authorized Routes" feature. They are
 * applied only to the official (non-parameterized) scaffold — user sites
 * generated with --owner/--repo stay public, since visitors of those sites
 * have no discoverable unlock recipe. */
const EXTERNAL_AUTH_PROVIDERS = ["authjs", "clerk", "firebase", "jwt"];
const DOCS_ACCESS_KEY_ID = "docsKey";
const MAINTAINER_ROLE = "maintainer";
const VIDEO_ROUTE_AUTHORIZATION = {
  requireExternalAuth: true,
  allowedProviders: EXTERNAL_AUTH_PROVIDERS,
};
/** Video route left open so the scaffold always shows a playable video (GitHub's introduction to Git). */
const PUBLIC_VIDEO_ROUTE_ID = 11;
/** Video routes follow the six markdown pages and the source viewer (ids 8-11). */
const VIDEO_ROUTE_ID_OFFSET = 7;
/** Markdown page that also shows the public video, in a video container above its text. */
const VIDEO_PAGE_ROUTE_ID = 5;
/** VIDEO_IDS / VIDEO_METAS entry of the public video (GitHub's introduction to Git). */
const PUBLIC_VIDEO_INDEX = PUBLIC_VIDEO_ROUTE_ID - VIDEO_ROUTE_ID_OFFSET;

const ROUTE_METAS = {
  1: ROUTE_META_ID1,
  2: ROUTE_META_ID2,
  3: ROUTE_META_ID3,
  4: ROUTE_META_ID4,
  5: ROUTE_META_ID5,
  6: ROUTE_META_ID6,
  ...REFERENCE_ROUTE_METAS,
};
const MARKDOWN_ROUTE_IDS = Object.keys(ROUTE_PATHS).map(Number);
const VIDEO_METAS = { 1: VIDEO_META_ID1, 2: VIDEO_META_ID2, 3: VIDEO_META_ID3, 4: VIDEO_META_ID4 };

function buildVersionMdRoutes(versionId, includeDemoAuthorization) {
  return MARKDOWN_ROUTE_IDS.map((id) => {
    const paths = ROUTE_PATHS[id];
    const meta = ROUTE_METAS[id];
    const pathByLang = Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [
      language, versionDocPath(versionId, language, "md", paths[language]),
    ]));
    const routeOptions = {
      ...(id === 2 ? { audio: PAGE2_AUDIO } : {}),
      ...(id === VIDEO_PAGE_ROUTE_ID ? { hierarchyPage: VIDEO_FIRST_HIERARCHY } : {}),
      ...(includeDemoAuthorization && id === 3
        ? { authorization: { requiredRoles: [MAINTAINER_ROLE] } }
        : {}),
      ...(includeDemoAuthorization && id === 6
        ? {
            authorization: {
              accessKeyId: DOCS_ACCESS_KEY_ID,
              requiredRoles: [MAINTAINER_ROLE],
              requireExternalAuth: true,
              allowedProviders: EXTERNAL_AUTH_PROVIDERS,
            },
          }
        : {}),
    };
    return buildMdRoute(versionId, id, pathByLang, meta.titles, meta.descriptions, routeOptions);
  });
}

/** Video container shown on the markdown page VIDEO_PAGE_ROUTE_ID (no menu entry of its own). */
function buildPageVideoRoute(versionId) {
  return buildVideoRoute(
    versionId,
    VIDEO_PAGE_ROUTE_ID,
    "youtube",
    VIDEO_IDS[PUBLIC_VIDEO_INDEX - 1],
    VIDEO_METAS[PUBLIC_VIDEO_INDEX].title,
    VIDEO_METAS[PUBLIC_VIDEO_INDEX].description,
  );
}

function buildVersionVideoRoutes(versionId, includeDemoAuthorization) {
  const menuVideoRoutes = [1, 2, 3, 4].map((id) => {
    const routeId = id + VIDEO_ROUTE_ID_OFFSET;
    const isGuarded = includeDemoAuthorization && routeId !== PUBLIC_VIDEO_ROUTE_ID;
    return buildVideoRoute(
      versionId,
      routeId,
      "youtube",
      VIDEO_IDS[id - 1],
      VIDEO_METAS[id].title,
      VIDEO_METAS[id].description,
      isGuarded ? { authorization: VIDEO_ROUTE_AUTHORIZATION } : {},
    );
  });
  return [buildPageVideoRoute(versionId), ...menuVideoRoutes];
}

function buildVersionAudioRoutes(versionId) {
  return [
    buildAudioRoute(
      versionId,
      AUDIO_META_ID12.id,
      "youtube",
      AUDIO_IDS[0],
      AUDIO_META_ID12.title,
      AUDIO_META_ID12.description,
    ),
  ];
}

function buildVersionSourceViewerRoutes(options = {}) {
  return [
    buildSourceViewerRoute(
      SOURCE_VIEWER_META.id,
      resolveSourceViewerPath(options.githubOwner, options.githubRepo),
      SOURCE_VIEWER_META.titles,
      SOURCE_VIEWER_META.descriptions,
    ),
  ];
}

function buildMarkdownMenus(entries, versionId) {
  const pagePath = (language, routeId) => versionDocPath(versionId, language, "md", ROUTE_PATHS[routeId][language]);
  return entries.map((entry) => {
    if (typeof entry === "number") {
      return {
        id: entry,
        pt: { title: ROUTE_METAS[entry].titles.pt, pathClick: pagePath("pt", entry) },
        en: { title: ROUTE_METAS[entry].titles.en, pathClick: pagePath("en", entry) },
        es: { title: ROUTE_METAS[entry].titles.es, pathClick: pagePath("es", entry) },
      };
    }
    const parentPaths = ROUTE_PATHS[entry.routeId];
    const parentLabels = Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [language, {
      title: entry.titles[language],
      ...(parentPaths ? { pathClick: pagePath(language, entry.routeId) } : {}),
      ...(entry.pathClick ? { pathClick: entry.pathClick } : {}),
    }]));
    return {
      id: entry.id,
      ...parentLabels,
      ...(entry.submenus ? { submenus: buildMarkdownMenus(entry.submenus, versionId) } : {}),
    };
  });
}

/** A page that lets itself be framed: the introduction guide of the project. */
const HTML_PAGE_EXAMPLE_URL = `${DEFAULT_RENDERING_URL}introduction-guide/`;

function htmlExamplePaths(versionId) {
  return Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [
    language, versionDocPath(versionId, language, "html", HTML_DOOM_FILENAME),
  ]));
}

function buildVersionHtmlRoutes(versionId) {
  return [{
    id: HTML_DOOM_META.id,
    title: HTML_DOOM_META.titles,
    description: HTML_DOOM_META.descriptions,
    titleIsVisible: true,
    descriptionIsVisible: true,
    path: htmlExamplePaths(versionId),
    fullscreenEnabled: true,
    blockLink: true,
  }, {
    id: HTML_PAGE_META.id,
    title: HTML_PAGE_META.titles,
    description: HTML_PAGE_META.descriptions,
    titleIsVisible: true,
    descriptionIsVisible: true,
    url: Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [language, HTML_PAGE_EXAMPLE_URL])),
    fullscreenEnabled: true,
  }];
}

function mermaidExamplePaths(versionId, file) {
  const fileName = MERMAID_CONFIG_FILENAMES[file] ?? MERMAID_DIAGRAM_FILENAME;
  return Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [
    language, versionDocPath(versionId, language, "mmd", fileName),
  ]));
}

function buildVersionMmdRoutes(versionId) {
  return MERMAID_ROUTE_METAS.map((meta) => buildMmdRoute(meta, mermaidExamplePaths(versionId, meta.file), { editable: true }));
}

/** One code route per programming language of the examples: the reader runs, changes and follows each program. */
function buildVersionCodeRoutes(versionId) {
  return CODE_ROUTE_METAS.map((meta) => {
    const paths = Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [
      language, versionDocPath(versionId, language, "code", codeConfigFileName(meta.language)),
    ]));
    return buildCodeRoute(meta, paths, { editable: true });
  });
}

/** One links route per format a configuration can be written in: the same links in each. */
function buildVersionLinksRoutes(versionId) {
  return LINKS_ROUTE_METAS.map((meta) => {
    const paths = Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [
      language, versionDocPath(versionId, language, "links", linksConfigFileName(meta.format)),
    ]));
    return buildLinksRoute(meta, paths);
  });
}

/** One downloads route per format a configuration can be written in: the same files in each. */
function buildVersionDownloadsRoutes(versionId) {
  return DOWNLOADS_ROUTE_METAS.map((meta) => {
    const paths = Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [
      language, versionDocPath(versionId, language, "downloads", downloadsConfigFileName(meta.format)),
    ]));
    return buildDownloadsRoute(meta, paths);
  });
}

/** The cover route, with the configuration of each language. */
function buildVersionHomeRoutes(versionId) {
  return HOME_ROUTE_METAS.map((meta) => {
    const paths = Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [
      language, versionDocPath(versionId, language, "home", HOME_CONFIG_FILE),
    ]));
    return buildHomeRoute(meta, paths);
  });
}

/** Menu entries that open the page of each route. */
function pageMenus(metas) {
  return metas.map((meta) => ({
    id: meta.id,
    ...Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [language, {
      title: meta.titles[language], pathClick: `page:${meta.id}`,
    }])),
  }));
}

function buildVersionMenus(versionId) {
  const menuMd = buildMarkdownMenus(MARKDOWN_MENU_SECTIONS, versionId);
  const menuVideo = [1, 2, 3, 4].map((id) => {
    const routeId = id + VIDEO_ROUTE_ID_OFFSET;
    return {
      id: routeId,
      pt: { title: `${VIDEO_METAS[id].title.pt.slice(0, 40)}...`, pathClick: `page:${routeId}` },
      en: { title: `${VIDEO_METAS[id].title.en.slice(0, 40)}...`, pathClick: `page:${routeId}` },
      es: { title: `${VIDEO_METAS[id].title.es.slice(0, 40)}...`, pathClick: `page:${routeId}` },
    };
  });
  const menuAudio = [
    {
      id: AUDIO_META_ID12.id,
      pt: { title: AUDIO_META_ID12.title.pt, pathClick: `page:${AUDIO_META_ID12.id}` },
      en: { title: AUDIO_META_ID12.title.en, pathClick: `page:${AUDIO_META_ID12.id}` },
      es: { title: AUDIO_META_ID12.title.es, pathClick: `page:${AUDIO_META_ID12.id}` },
    },
  ];
  const menuSourceViewer = [
    {
      id: SOURCE_VIEWER_META.id,
      pt: { title: SOURCE_VIEWER_META.titles.pt, pathClick: `page:${SOURCE_VIEWER_META.id}` },
      en: { title: SOURCE_VIEWER_META.titles.en, pathClick: `page:${SOURCE_VIEWER_META.id}` },
      es: { title: SOURCE_VIEWER_META.titles.es, pathClick: `page:${SOURCE_VIEWER_META.id}` },
    },
  ];
  const menuPdf = [{
    id: PDF_GUIDE_META.id,
    pt: { title: PDF_GUIDE_META.titles.pt, pathClick: `page:${PDF_GUIDE_META.id}` },
    en: { title: PDF_GUIDE_META.titles.en, pathClick: `page:${PDF_GUIDE_META.id}` },
    es: { title: PDF_GUIDE_META.titles.es, pathClick: `page:${PDF_GUIDE_META.id}` },
  }];
  const menuMmd = pageMenus(MERMAID_ROUTE_METAS);
  const menuCode = pageMenus(CODE_ROUTE_METAS);
  const menuDownloads = pageMenus(DOWNLOADS_ROUTE_METAS);
  const menuHome = pageMenus(HOME_ROUTE_METAS);
  const menuLinks = pageMenus(LINKS_ROUTE_METAS);
  const htmlPaths = htmlExamplePaths(versionId);
  const menuHtml = [{
    id: HTML_DOOM_META.id,
    ...Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [language, {
      title: HTML_DOOM_META.titles[language], pathClick: htmlPaths[language],
    }])),
  }, {
    id: HTML_PAGE_META.id,
    ...Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [language, {
      title: HTML_PAGE_META.titles[language], pathClick: `url:${HTML_PAGE_EXAMPLE_URL}`,
    }])),
  }];
  return { md: menuMd, sourceViewer: menuSourceViewer, html: menuHtml, video: menuVideo, audio: menuAudio, pdf: menuPdf, mmd: menuMmd, code: menuCode, downloads: menuDownloads, home: menuHome, links: menuLinks };
}

/**
 * Build version config for a single doc version.
 * @param {string} versionId - e.g. "1.1.54"
 * @param {object} [options] - { githubOwner, githubRepo } for the source-viewer link
 * @returns {object} Version config with routes, menus, and hierarchy
 */
export function buildVersionConfig(versionId, options = {}) {
  const includeDemoAuthorization = !options.githubOwner && !options.githubRepo;
  const menus = buildVersionMenus(versionId);
  const paginated = buildPaginatedRoutes(versionId);

  return {
    auth: {
      accessKeys: {
        [DOCS_ACCESS_KEY_ID]: "open-gitpagedocs-docs",
      },
      rolesStorageKey: "git-page-docs:route-auth:roles",
      providers: [
        { type: "authjs", enabled: true, sessionEndpoint: "/api/auth/session", rolesClaimPath: "user.roles" },
        { type: "clerk", enabled: true, rolesClaimPath: "claims.publicMetadata.roles" },
        { type: "firebase", enabled: true, tokenStorageKey: "git-page-docs:firebase-token", rolesClaimPath: "roles" },
        { type: "jwt", enabled: true, tokenStorageKey: "git-page-docs:jwt-token", rolesClaimPath: "roles" },
      ],
    },
    routesMd: [...buildVersionMdRoutes(versionId, includeDemoAuthorization), ...paginated.routesMd],
    routesSourceViewer: buildVersionSourceViewerRoutes(options),
    routesHtml: [...buildVersionHtmlRoutes(versionId), ...paginated.routesHtml],
    routesVideo: [...buildVersionVideoRoutes(versionId, includeDemoAuthorization), ...paginated.routesVideo],
    routesAudio: [...buildVersionAudioRoutes(versionId), ...paginated.routesAudio],
    routesPdf: [buildPdfRoute(PDF_GUIDE_META, versionDocPath(versionId, "en", "pdf", PDF_GUIDE_FILENAME)), ...paginated.routesPdf],
    routesMmd: buildVersionMmdRoutes(versionId),
    routesCode: buildVersionCodeRoutes(versionId),
    routesDownloads: buildVersionDownloadsRoutes(versionId),
    routesHome: buildVersionHomeRoutes(versionId),
    routesLinks: buildVersionLinksRoutes(versionId),
    pages: structuredClone([...COMPOSED_PAGES, PAGINATED_PAGE]),
    menusHeaderMd: menus.md,
    menusHeaderSourceViewer: menus.sourceViewer,
    menusHeaderHtml: menus.html,
    menusHeaderVideo: menus.video,
    menusHeaderAudio: menus.audio,
    menusHeaderPdf: menus.pdf,
    menusHeaderMmd: menus.mmd,
    menusHeaderCode: menus.code,
    menusHeaderDownloads: menus.downloads,
    menusHeaderHome: menus.home,
    menusHeaderLinks: menus.links,
    hierarchyPage: DEFAULT_HIERARCHY,
    hierarchyMenu: DEFAULT_HIERARCHY,
  };
}
