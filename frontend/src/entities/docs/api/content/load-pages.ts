import { STANDARD_PROJECT_FOLDERS, resolveProjectPath, type ProjectFolders } from "@gitpagedocs/tools/config-format";
import type {
  AudioRouteConfig,
  ContentType,
  ContentTypeRouteConfig,
  LanguageCode,
  LoadedAudioContent,
  LoadedHtmlContent,
  LoadedMdContent,
  LoadedMmdContent,
  LoadedCodeContent,
  LoadedDownloadsContent,
  LoadedLinksContent,
  LoadedHomeContent,
  LoadedPage,
  LoadedPdfContent,
  LoadedSourceViewerContent,
  LoadedVideoContent,
  PathToPageEntry,
  PageCompositionConfig,
  RouteConfig,
  VideoRouteConfig,
} from "@/entities/docs/model/types";
import { readLocalText } from "../io/file-reader";
import { readRemoteText } from "../io/remote-fetcher";
import { markdownToHtml } from "../utils/markdown";
import { hasPath, hasVideo, hasAudio } from "../utils/route-utils";
import { FULLSCREEN_BY_DEFAULT } from "../../lib/config/fullscreen-default";
import { documentPages, linkDocuments, type DocumentPages } from "../../lib/markdown/document-links";
import { resolveDocumentUrl } from "../../lib/media/resolve-document-url";
import { resolveMediaPaths } from "../../lib/media/resolve-media-paths";
import { isPdfRoute } from "../../lib/pdf/validate-pdf-route";
import { loadCodeDocument } from "../../lib/code/load-code-document";
import { isCodeRoute, type CodeContentRoute } from "../../lib/code/validate-code-route";
import { loadDownloadsDocument } from "../../lib/downloads/load-downloads-document";
import { isDownloadsRoute, type DownloadsContentRoute } from "../../lib/downloads/validate-downloads-route";
import { loadLinksDocument } from "../../lib/links/load-links-document";
import { isLinksRoute, type LinksContentRoute } from "../../lib/links/validate-links-route";
import { resolveHomeEmbedUrl } from "../../lib/home/home-embed-url";
import { loadHomeDocument } from "../../lib/home/load-home-document";
import { isHomeRoute, type HomeContentRoute } from "../../lib/home/validate-home-route";
import { loadMermaidDocument } from "../../lib/mermaid/load-mermaid-document";
import { isMmdRoute, type MmdContentRoute } from "../../lib/mermaid/validate-mmd-route";
import { composePages } from "../../model/compose-pages";

interface PageLoadContext {
  languages: LanguageCode[];
  source: "local" | "remote";
  owner?: string;
  repo?: string;
  /** Folders of the remote repository; the standard ones when omitted. */
  folders?: ProjectFolders;
  /** The pages the links of a text to other files lead to. */
  documents: DocumentPages;
}

/** Where the page being assembled lands in `pathToPageMap`. */
interface PageIndex {
  pathToPageMap: Record<string, PathToPageEntry>;
  pageIndex: number;
}

type SourceKind = "remote" | "local";
type TextRenderer = (text: string | null, kind: SourceKind) => string;

type MdRoute = ContentTypeRouteConfig & { path: Record<LanguageCode, string> };
type VideoRoute = ContentTypeRouteConfig & { video: VideoRouteConfig };
type AudioRoute = ContentTypeRouteConfig & { audio: AudioRouteConfig };

const MD_MISSING_PATH = "<p>Missing language file path in config.</p>";
const MD_UNAVAILABLE: Record<SourceKind, string> = {
  remote: "<p>Unable to load remote markdown file.</p>",
  local: "<p>Unable to load local markdown file.</p>",
};
const HTML_MISSING_PATH = "<p>Missing HTML path.</p>";
const HTML_UNAVAILABLE: Record<SourceKind, string> = {
  remote: "<p>Unable to load remote HTML.</p>",
  local: "<p>Unable to load local HTML file.</p>",
};

const renderMarkdown: TextRenderer = (text, kind) => (text ? markdownToHtml(text) : MD_UNAVAILABLE[kind]);
const renderHtml: TextRenderer = (text, kind) => text ?? HTML_UNAVAILABLE[kind];

function registerPaths(index: PageIndex, contentType: ContentType, keys: (string | undefined)[]): void {
  for (const key of keys) {
    if (key) {
      index.pathToPageMap[key] = { pageIndex: index.pageIndex, contentType };
    }
  }
}

/** Reads one localized file as is: its text (null when unreadable) and where it came from. */
async function readLocalizedRaw(
  context: PageLoadContext,
  languagePath: string,
): Promise<{ text: string | null; kind: SourceKind }> {
  if (context.source === "remote" && context.owner && context.repo) {
    const repositoryPath = resolveProjectPath(languagePath, context.folders ?? STANDARD_PROJECT_FOLDERS);
    return { text: await readRemoteText(context.owner, context.repo, repositoryPath), kind: "remote" };
  }
  try {
    return { text: await readLocalText(languagePath), kind: "local" };
  } catch {
    return { text: null, kind: "local" };
  }
}

/** Reads one localized file, rendering the "unavailable" message when it cannot be read. */
async function readLocalizedText(context: PageLoadContext, languagePath: string, render: TextRenderer): Promise<string> {
  const { text, kind } = await readLocalizedRaw(context, languagePath);
  return render(text, kind);
}

async function loadTextByLanguage(
  context: PageLoadContext,
  pathByLanguage: Record<LanguageCode, string>,
  render: TextRenderer,
  missingPathMessage: string,
): Promise<Record<LanguageCode, string>> {
  const textByLanguage: Record<LanguageCode, string> = {};
  await Promise.all(
    context.languages.map(async (language) => {
      const languagePath = pathByLanguage[language];
      textByLanguage[language] = languagePath ? await readLocalizedText(context, languagePath, render) : missingPathMessage;
    }),
  );
  return textByLanguage;
}

/** Per-language value with an `en` fallback, then the given default. */
function localizeRecord(record: Record<LanguageCode, string>, languages: LanguageCode[], fallback: string): Record<LanguageCode, string> {
  const localized: Record<LanguageCode, string> = {};
  languages.forEach((language) => {
    localized[language] = record[language] ?? record.en ?? fallback;
  });
  return localized;
}

function findMdRoute(routes: (ContentTypeRouteConfig | RouteConfig)[], id: number): MdRoute | undefined {
  const route = routes.find((r) => r.id === id);
  return route && hasPath(route) ? route : undefined;
}

function findSourceViewerRoute(routes: ContentTypeRouteConfig[], id: number): ContentTypeRouteConfig | undefined {
  return routes.find((r) => r.id === id && r.sourceViewer === true);
}

function findHtmlRoute(routes: ContentTypeRouteConfig[], id: number): ContentTypeRouteConfig | undefined {
  return routes.find((r) => r.id === id && (r.path || r.url));
}

function findVideoRoute(routes: ContentTypeRouteConfig[], id: number): VideoRoute | undefined {
  return routes.find((r): r is VideoRoute => r.id === id && hasVideo(r));
}

function findAudioRoute(routes: ContentTypeRouteConfig[], id: number): AudioRoute | undefined {
  return routes.find((r): r is AudioRoute => r.id === id && hasAudio(r));
}

async function loadMdContent(route: MdRoute, context: PageLoadContext, index: PageIndex): Promise<LoadedMdContent> {
  // Each file is read once: the HTML is rendered for display and the original
  // text is kept for the "copy" / "download .md" actions.
  const markdownByLanguage: Record<LanguageCode, string> = {};
  const sourceByLanguage: Record<LanguageCode, string> = {};
  await Promise.all(
    context.languages.map(async (language) => {
      const languagePath = route.path[language];
      if (!languagePath) {
        markdownByLanguage[language] = MD_MISSING_PATH;
        return;
      }
      const { text, kind } = await readLocalizedRaw(context, languagePath);
      markdownByLanguage[language] = linkDocuments(renderMarkdown(text, kind), { path: languagePath, language, pages: context.documents });
      if (text) sourceByLanguage[language] = text;
    }),
  );
  registerPaths(index, "md", context.languages.map((language) => route.path[language]));
  return { routeId: route.id, config: route, markdownByLanguage, sourceByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.md };
}

function resolveSourceViewerPath(rawPath: ContentTypeRouteConfig["sourceViewerPath"], preferredLanguage: LanguageCode): string {
  if (typeof rawPath === "string") {
    return rawPath;
  }
  return rawPath?.[preferredLanguage] ?? rawPath?.en ?? Object.values(rawPath ?? {})[0] ?? "";
}

function buildSourceViewerContent(route: ContentTypeRouteConfig, context: PageLoadContext, index: PageIndex): LoadedSourceViewerContent {
  const sourceViewerPath = resolveSourceViewerPath(route.sourceViewerPath, context.languages[0]);
  registerPaths(index, "source-viewer", [`page:${route.id}`, sourceViewerPath ? `source-viewer:${sourceViewerPath}` : undefined]);
  return { routeId: route.id, config: route, sourceViewerPath, fullscreenEnabled: route.fullscreenEnabled ?? false };
}

async function loadHtmlContent(route: ContentTypeRouteConfig, context: PageLoadContext, index: PageIndex): Promise<LoadedHtmlContent> {
  let htmlByLanguage: Record<LanguageCode, string> = {};
  if (route.path) {
    const pathByLanguage = route.path;
    htmlByLanguage = await loadTextByLanguage(context, pathByLanguage, renderHtml, HTML_MISSING_PATH);
    registerPaths(index, "html", context.languages.map((language) => pathByLanguage[language]));
  } else if (route.url) {
    context.languages.forEach((language) => {
      htmlByLanguage[language] = "";
    });
    registerPaths(index, "html", [`url:${route.url.en ?? Object.values(route.url)[0]}`]);
  }
  return { routeId: route.id, config: route, htmlByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.html };
}

function buildVideoContent(route: VideoRoute, context: PageLoadContext, index: PageIndex): LoadedVideoContent {
  const videoTypeByLanguage = localizeRecord(route.video.videoType, context.languages, "youtube");
  const paths = localizeRecord(route.video.pathVideo, context.languages, "");
  const pathVideoByLanguage = resolveMediaPaths(paths, videoTypeByLanguage, context);
  registerPaths(index, "video", [`page:${route.id}`, ...Object.values(paths), ...Object.values(pathVideoByLanguage)]);
  return { routeId: route.id, config: route, videoTypeByLanguage, pathVideoByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.video };
}

function buildAudioContent(route: AudioRoute, context: PageLoadContext, index: PageIndex): LoadedAudioContent {
  const audioTypeByLanguage = localizeRecord(route.audio.audioType, context.languages, "youtube");
  const paths = localizeRecord(route.audio.pathAudio, context.languages, "");
  const pathAudioByLanguage = resolveMediaPaths(paths, audioTypeByLanguage, context);
  registerPaths(index, "audio", [`page:${route.id}`, ...Object.values(paths), ...Object.values(pathAudioByLanguage)]);
  return { routeId: route.id, config: route, audioTypeByLanguage, pathAudioByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.audio };
}

function buildPdfContent(route: ContentTypeRouteConfig, context: PageLoadContext, index: PageIndex): LoadedPdfContent {
  const pathPdfByLanguage = Object.fromEntries(context.languages.map((language) => [language, resolveDocumentUrl(route.pdf?.pathPdf[language], context)]));
  registerPaths(index, "pdf", [`page:${route.id}`, ...Object.values(route.pdf?.pathPdf ?? {}), ...Object.values(pathPdfByLanguage)]);
  return { routeId: route.id, config: route, pathPdfByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.pdf };
}

type TextReader = (path: string) => Promise<string | null>;

/** The document of a one-file-per-language route in every language of the site; a language without its own file gets the English one. */
async function loadDocumentsByLanguage<T>(
  route: MmdContentRoute,
  context: PageLoadContext,
  load: (path: string, readText: TextReader) => Promise<T>,
): Promise<Record<LanguageCode, T>> {
  const readText: TextReader = async (path) => (await readLocalizedRaw(context, path)).text;
  const documents = await Promise.all(context.languages.map(async (language) => {
    const languagePath = route.path[language] ?? route.path.en ?? Object.values(route.path)[0];
    return [language, await load(languagePath, readText)] as const;
  }));
  return Object.fromEntries(documents);
}

async function loadMmdContent(route: MmdContentRoute, context: PageLoadContext, index: PageIndex): Promise<LoadedMmdContent> {
  const documentByLanguage = await loadDocumentsByLanguage(route, context, loadMermaidDocument);
  registerPaths(index, "mmd", [`page:${route.id}`, ...Object.values(route.path)]);
  return { routeId: route.id, config: route, documentByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.mmd };
}

async function loadCodeContent(route: CodeContentRoute, context: PageLoadContext, index: PageIndex): Promise<LoadedCodeContent> {
  const documentByLanguage = await loadDocumentsByLanguage(route, context, loadCodeDocument);
  registerPaths(index, "code", [`page:${route.id}`, ...Object.values(route.path)]);
  return { routeId: route.id, config: route, documentByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.code };
}

async function loadDownloadsContent(route: DownloadsContentRoute, context: PageLoadContext, index: PageIndex): Promise<LoadedDownloadsContent> {
  const documentByLanguage = await loadDocumentsByLanguage(route, context, (path, readText) => loadDownloadsDocument(path, readText, (file) => resolveDocumentUrl(file, context)));
  registerPaths(index, "downloads", [`page:${route.id}`, ...Object.values(route.path)]);
  return { routeId: route.id, config: route, documentByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.downloads };
}

async function loadHomeContent(route: HomeContentRoute, context: PageLoadContext, index: PageIndex): Promise<LoadedHomeContent> {
  const documentByLanguage = await loadDocumentsByLanguage(route, context, (path, readText) => loadHomeDocument(path, readText, (file) => resolveDocumentUrl(file, context), resolveHomeEmbedUrl));
  registerPaths(index, "home", [`page:${route.id}`, ...Object.values(route.path)]);
  return { routeId: route.id, config: route, documentByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.home };
}

async function loadLinksContent(route: LinksContentRoute, context: PageLoadContext, index: PageIndex): Promise<LoadedLinksContent> {
  const documentByLanguage = await loadDocumentsByLanguage(route, context, loadLinksDocument);
  registerPaths(index, "links", [`page:${route.id}`, ...Object.values(route.path)]);
  return { routeId: route.id, config: route, documentByLanguage, fullscreenEnabled: route.fullscreenEnabled ?? FULLSCREEN_BY_DEFAULT.links };
}

/** Loads the contents of a page that are one file per language: its diagram, its program, its downloads, its cover and its links. */
async function loadFileContents(
  page: LoadedPage,
  routes: { routesMmd?: ContentTypeRouteConfig[]; routesCode?: ContentTypeRouteConfig[]; routesDownloads?: ContentTypeRouteConfig[]; routesHome?: ContentTypeRouteConfig[]; routesLinks?: ContentTypeRouteConfig[] },
  context: PageLoadContext,
  index: PageIndex,
): Promise<void> {
  const mmdRoute = routes.routesMmd?.find((route): route is MmdContentRoute => isMmdRoute(route) && route.id === page.id);
  if (mmdRoute) page.mmd = await loadMmdContent(mmdRoute, context, index);
  const codeRoute = routes.routesCode?.find((route): route is CodeContentRoute => isCodeRoute(route) && route.id === page.id);
  if (codeRoute) page.code = await loadCodeContent(codeRoute, context, index);
  const downloadsRoute = routes.routesDownloads?.find((route): route is DownloadsContentRoute => isDownloadsRoute(route) && route.id === page.id);
  if (downloadsRoute) page.downloads = await loadDownloadsContent(downloadsRoute, context, index);
  const homeRoute = routes.routesHome?.find((route): route is HomeContentRoute => isHomeRoute(route) && route.id === page.id);
  if (homeRoute) page.home = await loadHomeContent(homeRoute, context, index);
  const linksRoute = routes.routesLinks?.find((route): route is LinksContentRoute => isLinksRoute(route) && route.id === page.id);
  if (linksRoute) page.links = await loadLinksContent(linksRoute, context, index);
}

export async function loadPages(options: {
  pageCompositions?: PageCompositionConfig[];
  sortedIds: number[];
  routesMd: (ContentTypeRouteConfig | RouteConfig)[];
  routesSourceViewer: ContentTypeRouteConfig[];
  routesHtml: ContentTypeRouteConfig[];
  routesVideo: ContentTypeRouteConfig[];
  routesAudio: ContentTypeRouteConfig[];
  routesPdf?: ContentTypeRouteConfig[];
  routesMmd?: ContentTypeRouteConfig[];
  routesCode?: ContentTypeRouteConfig[];
  routesDownloads?: ContentTypeRouteConfig[];
  routesLinks?: ContentTypeRouteConfig[];
  routesHome?: ContentTypeRouteConfig[];
  languages: LanguageCode[];
  source: "local" | "remote";
  owner?: string;
  repo?: string;
  /** Folders of the remote repository; the standard ones when omitted. */
  folders?: ProjectFolders;
}): Promise<{ pages: LoadedPage[]; pathToPageMap: Record<string, PathToPageEntry> }> {
  const pathToPageMap: Record<string, PathToPageEntry> = {};
  const pages: LoadedPage[] = [];
  const { sortedIds, routesMd, routesSourceViewer, routesHtml, routesVideo, routesAudio, languages, source, owner, repo, folders } = options;
  const documents = documentPages([
    ...routesMd, ...routesHtml, ...options.routesMmd ?? [], ...options.routesCode ?? [], ...options.routesDownloads ?? [], ...options.routesHome ?? [], ...options.routesLinks ?? [],
    ...options.routesPdf ?? [], ...routesVideo, ...routesAudio,
  ]);
  const context: PageLoadContext = { languages, source, owner, repo, folders, documents };

  for (let pageIndex = 0; pageIndex < sortedIds.length; pageIndex++) {
    const id = sortedIds[pageIndex];
    const page: LoadedPage = { id };
    const index: PageIndex = { pathToPageMap, pageIndex };

    const mdRoute = findMdRoute(routesMd, id);
    if (mdRoute) page.md = await loadMdContent(mdRoute, context, index);

    const sourceViewerRoute = findSourceViewerRoute(routesSourceViewer, id);
    if (sourceViewerRoute) page.sourceViewer = buildSourceViewerContent(sourceViewerRoute, context, index);

    const htmlRoute = findHtmlRoute(routesHtml, id);
    if (htmlRoute) page.html = await loadHtmlContent(htmlRoute, context, index);

    const videoRoute = findVideoRoute(routesVideo, id);
    if (videoRoute) page.video = buildVideoContent(videoRoute, context, index);

    const audioRoute = findAudioRoute(routesAudio, id);
    if (audioRoute) page.audio = buildAudioContent(audioRoute, context, index);

    const pdfRoute = options.routesPdf?.find((route) => isPdfRoute(route) && route.id === id);
    if (pdfRoute) page.pdf = buildPdfContent(pdfRoute, context, index);

    await loadFileContents(page, options, context, index);

    pages.push(page);
  }

  return composePages({ pages, pathToPageMap, definitions: options.pageCompositions });
}
