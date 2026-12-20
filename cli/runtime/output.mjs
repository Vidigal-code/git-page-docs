import { existsSync } from "node:fs";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  parseDocFileToKey,
  parseHtmlFileToKey,
  extractLanguageFromPath,
  withVersionBadge,
  normalizeToOutputPath,
} from "./doc-path-resolver.mjs";
import { DOC_FOLDERS } from "../contracts/doc-folders.mjs";
import { layoutsArtifactPaths } from "../contracts/layouts-paths.mjs";
import { languageArtifactPaths } from "../contracts/langs-paths.mjs";
import { SUPPORTED_LANGUAGES } from "../contracts/languages.mjs";
import { PDF_GUIDE_FILENAME } from "../data/path-mappings.mjs";
import { PAGINATION_ASSETS } from "../data/paginated-pages.mjs";
import { compactSiteIcons, factorRouteDefaults } from "@gitpagedocs/tools/config-format";

export const DEFAULT_ICON_SVG = `<?xml version="1.0" encoding="utf-8"?>
<svg width="800px" height="800px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path opacity="0.1" fill-rule="evenodd" clip-rule="evenodd" d="M12 3C4.5885 3 3 4.5885 3 12C3 19.4115 4.5885 21 12 21C19.4115 21 21 19.4115 21 12C21 4.5885 19.4115 3 12 3ZM14.2695 9.03471C15.1872 8.34452 15.7204 8.25293 15.9299 8.25017C16.1326 8.86788 16.1588 9.54654 16.0042 10.1835C15.9945 10.2234 15.9842 10.263 15.9731 10.3025C15.941 10.4168 15.9647 10.5393 16.0366 10.6333L16.0377 10.6347C16.0521 10.6537 16.0664 10.6728 16.0805 10.6922C16.5194 11.2949 16.7603 12.0687 16.7497 12.8714L16.7496 12.8747C16.7496 14.5738 16.3076 15.5644 15.6994 16.1583C15.0859 16.7572 14.2627 16.9938 13.4137 17.0968L13.3898 17.0997L13.3777 17.1014C12.443 17.2601 11.5456 17.2688 10.6078 17.1286L10.604 17.1281L10.5687 17.1233C9.72415 17.0085 8.90483 16.7616 8.29455 16.1566C7.68912 15.5564 7.25036 14.5643 7.25038 12.8747L7.25034 12.8714C7.23972 12.0687 7.48056 11.2949 7.91949 10.6922C7.93482 10.6711 7.9504 10.6503 7.96621 10.6297C8.03648 10.538 8.05962 10.4184 8.02812 10.3068L8.02599 10.2993C8.01523 10.2608 8.00513 10.2222 7.99569 10.1834C7.84087 9.54684 7.86561 8.86863 8.0659 8.25016C8.27679 8.2528 8.81228 8.34432 9.73045 9.03473C9.76619 9.0616 9.80249 9.08937 9.83937 9.11807C9.93139 9.19 10.0529 9.21205 10.1644 9.17703L10.1657 9.17661C10.2268 9.15768 10.2882 9.13972 10.3496 9.12272C11.4349 8.82255 12.5651 8.82255 13.6504 9.12272C13.7088 9.13888 13.7671 9.15592 13.8253 9.17382L13.8277 9.17457C13.9431 9.21015 14.0704 9.18836 14.1678 9.11252C14.2022 9.08578 14.2361 9.05985 14.2695 9.03471Z" fill="#323232"/>
<path d="M13.717 8.88177C12.5881 8.56954 11.4119 8.56954 10.283 8.88177C10.2637 8.8871 10.2444 8.89254 10.2252 8.89808C10.1067 8.93218 9.97923 8.909 9.8807 8.83491V8.83491C8.69311 7.94193 8.07278 7.98181 7.91927 8.01161V8.01161C7.8946 8.0164 7.87585 8.03481 7.86732 8.05844C7.86516 8.06441 7.86303 8.07038 7.8609 8.07636C7.61639 8.76505 7.57904 9.52813 7.75277 10.2425C7.76289 10.2841 7.77371 10.3255 7.78525 10.3667C7.78601 10.3694 7.78677 10.3721 7.78753 10.3748C7.79754 10.4102 7.7902 10.4483 7.7678 10.4776V10.4776C7.75074 10.4998 7.73394 10.5223 7.71741 10.545C7.24479 11.1939 6.98907 12.0213 7.00036 12.8747C7.00036 16.3399 8.80396 17.1358 10.535 17.3711L10.5708 17.3758C11.5347 17.5199 12.4587 17.511 13.4195 17.3479L13.4438 17.345C15.1832 17.1339 16.9996 16.3587 16.9996 12.8747C17.0109 12.0213 16.7552 11.1939 16.2826 10.545C16.2674 10.5242 16.252 10.5035 16.2364 10.483C16.236 10.4825 16.2356 10.482 16.2352 10.4815C16.211 10.4498 16.203 10.4085 16.2138 10.3701V10.3701C16.2257 10.3277 16.2368 10.2852 16.2471 10.2425C16.421 9.52611 16.3815 8.76076 16.1329 8.07176C16.1313 8.06753 16.1298 8.06331 16.1283 8.05909C16.1195 8.03503 16.1004 8.01628 16.0752 8.01142V8.01142C15.921 7.98164 15.3041 7.94381 14.1193 8.83491V8.83491C14.0208 8.90896 13.8933 8.93197 13.7748 8.89804C13.7556 8.89252 13.7363 8.8871 13.717 8.88177Z" stroke="#323232" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M3 12C3 4.5885 4.5885 3 12 3C19.4115 3 21 4.5885 21 12C21 19.4115 19.4115 21 12 21C4.5885 21 3 19.4115 3 12Z" stroke="#323232" stroke-width="2"/>
</svg>
`;

function jsonText(data) {
  return `${JSON.stringify(data, null, 2)}\n`;
}

export async function writeText(root, relativePath, data) {
  const absolutePath = path.join(root, relativePath);
  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, data, "utf-8");
}

async function writeJson(root, relativePath, data) {
  await writeText(root, relativePath, jsonText(data));
}

/**
 * Creates a file of the site its author may edit (the texts of a language, the
 * icon, a layout). One that is already there is left as it is.
 */
async function createText(root, relativePath, data) {
  if (existsSync(path.join(root, relativePath))) return;
  await writeText(root, relativePath, data);
}

/**
 * Write the local layout artifacts into the standalone layouts home.
 *
 * Layouts are generated in a project to be edited there, so a folder that
 * already holds them is left as it is, and no layouts folder is ever deleted
 * here. The legacy `<outputDir>/layouts/` folder can hold hand-edited templates
 * and the viewer still reads it, so relocating it is an explicit, confirmed
 * migration rather than a side effect of generating. Switching back to official
 * layouts likewise leaves an existing layouts home in place. The viewer shows
 * the layouts of a project before the official ones, so the folder has to be
 * removed to see the official ones.
 */
async function writeLayoutArtifacts(options) {
  const { root, layoutsDir, useLocalLayoutConfig, layouts, artifacts, createThemeTemplate } = options;

  const paths = layoutsArtifactPaths(layoutsDir);
  if (!useLocalLayoutConfig || existsSync(path.join(root, paths.config))) return;

  for (const layout of layouts) {
    await createText(root, `${paths.root}/${layout.file}`, jsonText(createThemeTemplate(layout)));
  }
  // Written last: the folder counts as holding layouts once all of them are there.
  await writeJson(root, paths.config, artifacts.layoutsConfig);
}

/** Create one UI-strings bundle per shipped language; `site.languages` in config.json switches them. */
async function writeLanguageArtifacts(root, outputDir, artifacts) {
  const paths = languageArtifactPaths(outputDir);
  for (const [language, bundle] of Object.entries(artifacts.languageBundles)) {
    await createText(root, paths.bundle(language), jsonText(bundle));
  }
}

async function writeVersionConfigs(root, outputDir, versionConfigs) {
  for (const [versionId, versionConfig] of Object.entries(versionConfigs)) {
    await writeJson(root, `${outputDir}/docs/versions/${versionId}/config.json`, factorRouteDefaults(versionConfig));
  }
}

async function writeMarkdownDoc(root, outputDir, versionId, docPath, docs) {
  const key = parseDocFileToKey(path.basename(docPath));
  const language = extractLanguageFromPath(docPath);
  const content = key && language ? docs?.[language]?.[key] : undefined;
  if (!content) return;
  const versionedContent = withVersionBadge(content, versionId, language);
  await writeText(root, normalizeToOutputPath(outputDir, docPath), versionedContent);
}

async function writeVersionMarkdownDocs(root, outputDir, versionId, versionConfig, docs) {
  const versionRoutesMd = versionConfig.routesMd ?? versionConfig.routes ?? [];
  for (const route of versionRoutesMd) {
    for (const docPath of Object.values(route.path ?? {})) {
      await writeMarkdownDoc(root, outputDir, versionId, docPath, docs);
    }
  }
}

async function writeHtmlDoc(root, outputDir, docPath, docsHtml) {
  const key = parseHtmlFileToKey(path.basename(docPath));
  const language = extractLanguageFromPath(docPath);
  const content = key && language ? docsHtml[key]?.[language] : undefined;
  if (!content) return;
  const normalizedHtmlPath = normalizeToOutputPath(outputDir, docPath);
  await writeText(root, normalizedHtmlPath, content);
  // Backward-compatible alias for tools or users that still expect ".html".
  if (!path.extname(docPath)) {
    await writeText(root, `${normalizedHtmlPath}.html`, content);
  }
}

async function writeVersionHtmlDocs(root, outputDir, versionConfig, docsHtml) {
  const versionRoutesHtml = versionConfig.routesHtml ?? [];
  for (const route of versionRoutesHtml) {
    if (route.url) continue;
    for (const docPath of Object.values(route.path ?? {})) {
      await writeHtmlDoc(root, outputDir, docPath, docsHtml);
    }
  }
}

/** Writes, in each folder the routes of one kind (diagrams, programs) point to, the example files of its language. */
async function writeVersionExampleFiles(root, outputDir, routes, filesByLanguage) {
  const folders = new Set();
  for (const route of routes ?? []) {
    for (const docPath of Object.values(route.path ?? {})) folders.add(path.posix.dirname(docPath));
  }
  for (const folder of folders) {
    const files = filesByLanguage[extractLanguageFromPath(`${folder}/`)] ?? {};
    for (const [fileName, content] of Object.entries(files)) {
      await writeText(root, normalizeToOutputPath(outputDir, `${folder}/${fileName}`), content);
    }
  }
}

/** Ensure version folders always include an index file. */
async function writeVersionFallbackIndexes(root, outputDir, versionId, docs) {
  for (const language of SUPPORTED_LANGUAGES) {
    const fallbackIndex = docs?.[language]?.index;
    if (!fallbackIndex) continue;
    const versionIndexPath = `${outputDir}/docs/versions/${versionId}/${language}/${DOC_FOLDERS.md}/index.md`;
    if (!existsSync(path.join(root, versionIndexPath))) {
      const versionedFallbackIndex = withVersionBadge(fallbackIndex, versionId, language);
      await writeText(root, versionIndexPath, versionedFallbackIndex);
    }
  }
}

async function writeVersionedDocs(root, outputDir, artifacts) {
  const docsHtml = artifacts.docsHtml ?? {};
  for (const [versionId, versionConfig] of Object.entries(artifacts.versionConfigs)) {
    await writeVersionMarkdownDocs(root, outputDir, versionId, versionConfig, artifacts.docs);
    await writeVersionHtmlDocs(root, outputDir, versionConfig, docsHtml);
    await writeVersionExampleFiles(root, outputDir, versionConfig.routesMmd, artifacts.docsMermaid ?? {});
    await writeVersionExampleFiles(root, outputDir, versionConfig.routesCode, artifacts.docsCode ?? {});
    await writeVersionExampleFiles(root, outputDir, versionConfig.routesDownloads, artifacts.docsDownloads ?? {});
    await writeVersionExampleFiles(root, outputDir, versionConfig.routesHome, artifacts.docsHome ?? {});
    await writeVersionExampleFiles(root, outputDir, versionConfig.routesLinks, artifacts.docsLinks ?? {});
    await writeVersionFallbackIndexes(root, outputDir, versionId, artifacts.docs);
  }
}

export async function writeConfigOnlyOutput(options) {
  const {
    root,
    outputDir,
    artifacts,
    useLocalLayoutConfig,
    layoutsDir,
    layouts,
    createThemeTemplate,
  } = options;

  await writeLanguageArtifacts(root, outputDir, artifacts);
  await createText(root, `${outputDir}/icon.svg`, DEFAULT_ICON_SVG);
  await writeLayoutArtifacts({
    root,
    layoutsDir,
    useLocalLayoutConfig,
    layouts,
    artifacts,
    createThemeTemplate,
  });
  await writeVersionConfigs(root, outputDir, artifacts.versionConfigs);
  await writeBundledMediaArtifacts(options);
  await writeVersionedDocs(root, outputDir, artifacts);
  // Written last: a folder counts as a site once everything its configuration lists is there.
  // Stored compact: shared icon values and route settings are written once.
  await writeJson(root, `${outputDir}/config.json`, { ...artifacts.rootConfig, site: compactSiteIcons(artifacts.rootConfig.site) });
}

const BUNDLED_MEDIA = new Set([PDF_GUIDE_FILENAME, ...PAGINATION_ASSETS]);

async function writeBundledMediaArtifacts({ root, pkgRoot, outputDir, artifacts }) {
  for (const [versionId, versionConfig] of Object.entries(artifacts.versionConfigs)) {
    const routes = [...(versionConfig.routesPdf ?? []), ...(versionConfig.routesAudio ?? [])];
    const mediaPaths = new Set(routes.flatMap(route => Object.values(route.pdf?.pathPdf ?? route.audio?.pathAudio ?? {})));
    // Only the files the package ships are copied: a route may also point to media of the site itself.
    for (const bundledPath of mediaPaths) {
      const fileName = path.posix.basename(bundledPath);
      if (!bundledPath.includes(`/versions/${versionId}/`) || !BUNDLED_MEDIA.has(fileName)) continue;
      const source = path.join(pkgRoot, "content", "assets", fileName);
      const destination = path.join(root, normalizeToOutputPath(outputDir, bundledPath));
      await mkdir(path.dirname(destination), { recursive: true });
      await copyFile(source, destination);
    }
  }
}
