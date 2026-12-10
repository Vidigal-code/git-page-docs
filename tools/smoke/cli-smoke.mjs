#!/usr/bin/env node

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { DOC_VERSIONS } from "../../cli/contracts/doc-versions.mjs";
import { languageArtifactPaths } from "../../cli/contracts/langs-paths.mjs";
import { SUPPORTED_LANGUAGES } from "../../cli/contracts/languages.mjs";
import { PDF_GUIDE_FILENAME } from "../../cli/contracts/index.mjs";
import { getEnabledLanguages, parseLanguageBundle, parseLanguageToggles } from "../../tools/src/i18n/language-bundles.ts";

const root = process.cwd();
/** Every shipped bundle carries at least this many langmenu keys (the full UI vocabulary). */
const MIN_LANGMENU_KEYS = 100;
const REQUIRED_TRANSLATION_SECTIONS = ["notFound", "navigation", "footer"];

function ensureExists(relativePath) {
  const absolutePath = path.join(root, relativePath);
  if (!existsSync(absolutePath)) {
    throw new Error(`Missing required artifact: ${relativePath}`);
  }
}

function ensureMissing(relativePath) {
  const absolutePath = path.join(root, relativePath);
  if (existsSync(absolutePath)) {
    throw new Error(`Unexpected legacy artifact: ${relativePath}`);
  }
}

function readJson(relativePath) {
  const absolutePath = path.join(root, relativePath);
  return JSON.parse(readFileSync(absolutePath, "utf-8"));
}

console.log("[smoke:cli] Running config-only generation...");
execSync("node cli/index.mjs", { cwd: root, stdio: "inherit" });

ensureExists(path.join("gitpagedocs", "config.json"));
ensureExists(path.join("gitpagedocs", "icon.svg"));

const rootConfig = readJson(path.join("gitpagedocs", "config.json"));
if (!rootConfig.site || !rootConfig.versionControl) {
  throw new Error("Invalid root config: missing site or versionControl.");
}
if (rootConfig.site.langmenu || rootConfig.translations) {
  throw new Error("Root config must not inline UI strings any more: they belong in gitpagedocs/langs/.");
}
if (rootConfig.site.supportedLanguages) {
  throw new Error("Root config must not inline site.supportedLanguages: languages are toggled in site.languages.");
}

const langs = languageArtifactPaths("gitpagedocs");
const toggles = parseLanguageToggles(rootConfig.site.languages);
const enabledLanguages = getEnabledLanguages(toggles);
if (!toggles || Object.keys(toggles).join(",") !== SUPPORTED_LANGUAGES.join(",") || enabledLanguages.length !== SUPPORTED_LANGUAGES.length) {
  throw new Error(`Invalid site.languages: expected ${SUPPORTED_LANGUAGES.join(",")} all enabled, in that order.`);
}
for (const language of enabledLanguages) {
  ensureExists(langs.bundle(language));
  const bundle = parseLanguageBundle(readJson(langs.bundle(language)));
  const langmenuKeys = Object.keys(bundle?.langmenu ?? {});
  if (langmenuKeys.length < MIN_LANGMENU_KEYS) {
    throw new Error(`Invalid language bundle (${language}): expected at least ${MIN_LANGMENU_KEYS} langmenu keys.`);
  }
  for (const section of REQUIRED_TRANSLATION_SECTIONS) {
    if (!bundle?.translations?.[section]) {
      throw new Error(`Invalid language bundle (${language}): translations.${section} is missing.`);
    }
  }
}

for (const version of DOC_VERSIONS) {
  const versionConfigPath = path.join("gitpagedocs", "docs", "versions", version, "config.json");
  ensureExists(versionConfigPath);
  const versionConfig = readJson(versionConfigPath);
  if (!Array.isArray(versionConfig.routesMd)) {
    throw new Error(`Invalid version config (${version}): routesMd is missing.`);
  }
  if (!Array.isArray(versionConfig.routesHtml)) {
    throw new Error(`Invalid version config (${version}): routesHtml is missing.`);
  }
  if (!Array.isArray(versionConfig.routesPdf) || versionConfig.routesPdf.length === 0) {
    throw new Error(`Invalid version config (${version}): routesPdf is missing.`);
  }
  const pdfPath = path.join(root, "gitpagedocs", "docs", "versions", version, "en", "pdfs", PDF_GUIDE_FILENAME);
  if (readFileSync(pdfPath).subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new Error(`Invalid generated PDF (${version}): expected a PDF header.`);
  }
  for (const language of SUPPORTED_LANGUAGES) {
    ensureExists(path.join("gitpagedocs", "docs", "versions", version, language, "md", "pdf.md"));
  }
  ensureMissing(path.join("gitpagedocs", "docs", "versions", version, "en", "html", "source-viewer"));
  ensureMissing(path.join("gitpagedocs", "docs", "versions", version, "en", "html", "source-viewer.html"));
}

console.log("[smoke:cli] OK - core artifacts and schemas validated.");
