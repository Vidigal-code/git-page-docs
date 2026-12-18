/** Build route objects for md, html, and video content types */
import { DEFAULT_MARKDOWN_GUIDE_TAGS } from "../data/markdown-guide.mjs";

/** Title/description styling every content route starts from (key order is part of the output). */
const ROUTE_TEXT_DEFAULTS = {
  titleCss: "font-size: 1.85rem; font-weight: 700;",
  titleDarkCss: "font-size: 1.85rem; font-weight: 700; color: var(--text);",
  titleLightCss: "font-size: 1.85rem; font-weight: 700; color: var(--text);",
  titlePosition: "center",
  titleIsVisible: true,
  descriptionCss: "font-size: 1.2rem; font-weight: 500;",
  descriptionDarkCss: "font-size: 1.2rem; font-weight: 500; color: var(--text-secondary);",
  descriptionLightCss: "font-size: 1.2rem; font-weight: 500; color: var(--text-secondary);",
  descriptionPosition: "center",
  descriptionIsVisible: true,
};

/** Container frame settings every content route starts from. */
const ROUTE_FRAME_DEFAULTS = {
  fullscreenEnabled: true,
  marginTop: "",
  marginBottom: "",
  blockLink: true,
};

/** Each default key, taking the option value when it is set. */
function withDefaults(defaults, options) {
  return Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [key, options[key] === undefined ? value : options[key]]),
  );
}

/** A single value becomes the same value for every language. */
function perLanguage(value) {
  return typeof value === "string" ? { pt: value, en: value, es: value } : value;
}

/** Copies only the fields that are set. */
function assignDefined(target, fields) {
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) target[key] = value;
  }
  return target;
}

export function buildMdRoute(versionId, routeId, pathByLang, titles, descriptions, options = {}) {
  const {
    container,
    browseAll = false,
    routeGuideBrand = true,
    routeGuideSpecificBrand = [],
    routeGuideTags = [...DEFAULT_MARKDOWN_GUIDE_TAGS],
    routeGuideBrandPosition = "center",
    routeGuideBrandContainerTop = false,
    audio,
    authorization,
    hierarchyPage,
    pagination,
    markdownMarkers,
  } = options;
  const out = {
    id: routeId,
    title: titles ?? { pt: "Documentação", en: "Documentation", es: "Documentación" },
    description: descriptions ?? { pt: "Descrição da página", en: "Page description", es: "Descripción de la página" },
    ...withDefaults(ROUTE_TEXT_DEFAULTS, options),
    path: pathByLang,
    ...withDefaults(ROUTE_FRAME_DEFAULTS, options),
    container,
    browseAll,
    routeGuideBrand,
    routeGuideSpecificBrand,
    routeGuideTags,
    routeGuideBrandPosition,
    routeGuideBrandContainerTop,
  };
  return assignDefined(out, { container, audio, authorization, hierarchyPage, pagination, markdownMarkers });
}

export function buildHtmlRoute(versionId, routeId, pathByLang, titles, descriptions, options = {}) {
  const base = buildMdRoute(versionId, routeId, pathByLang, titles, descriptions, options);
  return { ...base };
}

export function buildVideoRoute(versionId, routeId, videoType, pathVideo, titles, descriptions, options = {}) {
  const { container, browseAll = false, authorization, pagination } = options;
  const obj = {
    id: routeId,
    title: titles ?? { pt: "Vídeo", en: "Video", es: "Vídeo" },
    description: descriptions ?? { pt: "Descrição do vídeo", en: "Video description", es: "Descripción del vídeo" },
    ...withDefaults(ROUTE_TEXT_DEFAULTS, options),
    ...withDefaults(ROUTE_FRAME_DEFAULTS, options),
    browseAll,
    video: { videoType: perLanguage(videoType), pathVideo: perLanguage(pathVideo) },
  };
  return assignDefined(obj, { container, authorization, pagination });
}

export function buildAudioRoute(versionId, routeId, audioType, pathAudio, titles, descriptions, options = {}) {
  const base = buildVideoRoute(versionId, routeId, audioType, pathAudio, titles, descriptions, options);
  const { video, ...rest } = base;
  return {
    ...rest,
    audio: { audioType: perLanguage(audioType), pathAudio: perLanguage(pathAudio) },
  };
}

export function buildPdfRoute(meta, pathPdf, options = {}) {
  const { container, authorization, pdf, pagination } = options;
  const route = {
    id: meta.id,
    title: meta.titles,
    description: meta.descriptions,
    ...withDefaults(ROUTE_TEXT_DEFAULTS, options),
    ...withDefaults(ROUTE_FRAME_DEFAULTS, options),
    pdf: { pathPdf: perLanguage(pathPdf), ...pdf },
  };
  return assignDefined(route, { container, authorization, pagination });
}

/** A route whose content is one file per language, with the options its container takes. */
function buildFileRoute(meta, pathByLang, options, extras) {
  const { container, authorization, pagination } = options;
  const route = {
    id: meta.id,
    title: meta.titles,
    description: meta.descriptions,
    ...withDefaults(ROUTE_TEXT_DEFAULTS, options),
    path: pathByLang,
    ...withDefaults(ROUTE_FRAME_DEFAULTS, options),
  };
  return assignDefined(route, { container, authorization, pagination, ...extras });
}

/** A diagram route: `pathByLang` names a `.mmd` file or a scenario configuration per language. */
export function buildMmdRoute(meta, pathByLang, options = {}) {
  return buildFileRoute(meta, pathByLang, options, { editable: options.editable });
}

/**
 * A code route: `pathByLang` names a source file or a `.json` configuration per
 * language. `runner` says where the program is run: `{ url, timeoutMs }`.
 */
export function buildCodeRoute(meta, pathByLang, options = {}) {
  return buildFileRoute(meta, pathByLang, options, { editable: options.editable, runner: options.runner });
}

/** A downloads route: `pathByLang` names the configuration that lists the files, one per language. */
export function buildDownloadsRoute(meta, pathByLang, options = {}) {
  return buildFileRoute(meta, pathByLang, options, {});
}

/** A links route: `pathByLang` names the configuration that lists the links, one per language. */
export function buildLinksRoute(meta, pathByLang, options = {}) {
  return buildFileRoute(meta, pathByLang, options, {});
}

/** A cover route: `pathByLang` names the configuration of the cover, one per language. The cover has its own title and no fullscreen. */
export function buildHomeRoute(meta, pathByLang, options = {}) {
  return buildFileRoute(meta, pathByLang, { fullscreenEnabled: false, ...options }, {});
}

export function buildSourceViewerRoute(routeId, sourceViewerPath, titles, descriptions, options = {}) {
  const base = buildMdRoute("", routeId, {}, titles, descriptions, {
    ...options,
    fullscreenEnabled: false,
    routeGuideBrand: false,
  });
  delete base.path;
  return {
    ...base,
    sourceViewer: true,
    sourceViewerPath: sourceViewerPath,
  };
}
