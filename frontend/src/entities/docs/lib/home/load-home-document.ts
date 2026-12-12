import type { HomeAction, HomeDocument, HomeVideo } from "../../model/types/home";
import { WEB_ADDRESS, readConfigFile, resolveConfigRelativePath, type ConfigTextReader, type ConfigUrlResolver } from "../config/read-config-file";
import { homeConfigFromXml } from "./home-config-xml";
import { parseHomeConfig, type ParsedHomeAction, type ParsedHomeVideo } from "./parse-home-config";

interface SourceContext {
  configPath: string;
  resolveUrl: ConfigUrlResolver;
  issues: string[];
}

/** The address of what a configuration names: a web address, or a file in the folder of the configuration. Empty, with a problem, for anything else. */
function sourceUrl(source: string, name: string, context: SourceContext): string {
  const path = WEB_ADDRESS.test(source) ? source : resolveConfigRelativePath(context.configPath, source);
  const url = path ? context.resolveUrl(path) : "";
  if (!url) context.issues.push(`"${name}" must name a file in the folder of the configuration or a web address`);
  return url;
}

function actionOf(parsed: ParsedHomeAction, name: string, issues: string[]): HomeAction | undefined {
  if (parsed.url && !WEB_ADDRESS.test(parsed.url)) {
    issues.push(`"${name}.url" must be an http or https address`);
    return undefined;
  }
  return parsed;
}

function videoOf(parsed: ParsedHomeVideo | undefined, context: SourceContext): HomeVideo | undefined {
  if (!parsed) return undefined;
  if (parsed.url && !WEB_ADDRESS.test(parsed.url)) {
    context.issues.push('"video.url" must be an http or https address');
    return undefined;
  }
  const url = sourceUrl(parsed.url ?? parsed.file ?? "", parsed.url ? "video.url" : "video.file", context);
  if (!url) return undefined;
  const video: HomeVideo = { url };
  if (parsed.title) video.title = parsed.title;
  const poster = parsed.poster && sourceUrl(parsed.poster, "video.poster", context);
  const captions = parsed.captions && sourceUrl(parsed.captions, "video.captions", context);
  if (poster) video.poster = poster;
  if (captions) video.captions = captions;
  return video;
}

function failed(issue: string): HomeDocument {
  return { motion: true, actions: [], features: [], issues: [issue] };
}

/** Loads a cover route: a configuration with the texts, the calls to action, the video and the highlights of the cover. */
export async function loadHomeDocument(path: string, readText: ConfigTextReader, resolveUrl: ConfigUrlResolver): Promise<HomeDocument> {
  const file = await readConfigFile(path, readText, homeConfigFromXml);
  if ("issue" in file) return failed(file.issue);
  const { video: parsedVideo, actions: parsedActions, issues: parsedIssues, ...cover } = parseHomeConfig(file.raw);
  const issues = [...parsedIssues];
  const actions = parsedActions.flatMap((action, index) => actionOf(action, `actions[${index}]`, issues) ?? []);
  const video = videoOf(parsedVideo, { configPath: path, resolveUrl, issues });
  const document: HomeDocument = { ...cover, actions, issues: issues.map((issue) => `${file.name}: ${issue}`) };
  if (video) document.video = video;
  return document;
}
