import type { HomeAction, HomeAudio, HomeCard, HomeMediaProvider, HomeDocument, HomeImage, HomeNavigation, HomeSection, HomeVideo } from "../../model/types/home";
import { WEB_ADDRESS, readConfigFile, resolveConfigRelativePath, type ConfigTextReader, type ConfigUrlResolver } from "../config/read-config-file";
import { HOME_NAVIGATION_LINKS, type ParsedHomeAction, type ParsedHomeImage, type ParsedHomeMedia, type ParsedHomeNavigation, type ParsedHomeSource, type ParsedHomeVideo } from "./home-config-reader";
import { homeConfigFromXml } from "./home-config-xml";
import { detectHomeMediaProvider } from "./home-media-provider";
import type { ParsedHomeCard, ParsedHomeSection } from "./home-section-reader";
import { DEFAULT_HOME_LAYOUT, readHomeConfig } from "./parse-home-config";

/** Gives the address of the player of a platform for the address of one of its videos or audios. */
export type HomeEmbedResolver = (provider: HomeMediaProvider, url: string) => string;

interface SourceContext {
  configPath: string;
  resolveUrl: ConfigUrlResolver;
  resolveEmbed: HomeEmbedResolver;
  /** How the configuration names an entry, such as `sections[0].images[1]`. */
  nameOf: (entry: object) => string;
  issues: string[];
}

/** Whether the web address under `name` is one a reader may be sent to; a problem when it is not. */
function isWebAddress(url: string, name: string, issues: string[]): boolean {
  if (WEB_ADDRESS.test(url)) return true;
  issues.push(`"${name}" must be an http or https address`);
  return false;
}

/** The address of what a configuration names: a web address, or a file in the folder of the configuration. Empty, with a problem, for anything else. */
function sourceUrl(source: string, name: string, context: SourceContext): string {
  const path = WEB_ADDRESS.test(source) ? source : resolveConfigRelativePath(context.configPath, source);
  const url = path ? context.resolveUrl(path) : "";
  if (!url) context.issues.push(`"${name}" must name a file in the folder of the configuration or a web address`);
  return url;
}

/** The address of a file named as `file` or as `url`; empty, with a problem, when the viewer may not open it. */
function fileUrl(source: ParsedHomeSource, name: string, context: SourceContext): string {
  if (source.url) return isWebAddress(source.url, `${name}.url`, context.issues) ? sourceUrl(source.url, `${name}.url`, context) : "";
  return sourceUrl(source.file ?? "", `${name}.file`, context);
}

function actionsOf(parsed: ParsedHomeAction[], context: SourceContext): HomeAction[] {
  return parsed.filter((action) => !action.url || isWebAddress(action.url, `${context.nameOf(action)}.url`, context.issues));
}

/** The navigation with the links a reader may be sent to; nothing when none is left. */
function navigationOf(parsed: ParsedHomeNavigation | undefined, context: SourceContext): HomeNavigation | undefined {
  if (!parsed) return undefined;
  const { previous, next, ...navigation } = parsed;
  const links = { previous, next };
  const kept: HomeNavigation = navigation;
  for (const link of HOME_NAVIGATION_LINKS) {
    const [action] = actionsOf(links[link] ? [links[link]] : [], context);
    if (action) kept[link] = action;
  }
  return kept.previous || kept.next ? kept : undefined;
}

const SECURE_ADDRESS = /^https:\/\//i;

/**
 * What plays a media: its file, or the player of the platform its address belongs
 * to. A cover may name the platform; otherwise the address tells it. Nothing, with
 * a problem, when the viewer may not open it.
 */
function mediaOf(parsed: ParsedHomeMedia, name: string, context: SourceContext): HomeAudio | undefined {
  const provider = parsed.provider ?? detectHomeMediaProvider(parsed.url ?? "");
  const title = parsed.title ? { title: parsed.title } : {};
  if (!provider || !parsed.url) {
    const url = fileUrl(parsed, name, context);
    return url ? { url, ...title } : undefined;
  }
  const url = provider === "iframe" ? parsed.url : context.resolveEmbed(provider, parsed.url);
  if (SECURE_ADDRESS.test(url)) return { url, provider, ...title };
  context.issues.push(`"${name}.url" must be an https address to be played by a platform`);
  return undefined;
}

function audioOf(parsed: ParsedHomeMedia | undefined, context: SourceContext): HomeAudio | undefined {
  return parsed && mediaOf(parsed, context.nameOf(parsed), context);
}

function videoOf(parsed: ParsedHomeVideo | undefined, context: SourceContext): HomeVideo | undefined {
  if (!parsed) return undefined;
  const name = context.nameOf(parsed);
  const video: HomeVideo | undefined = mediaOf(parsed, name, context);
  // A platform shows its own poster and captions.
  if (!video || video.provider) return video;
  const poster = parsed.poster && sourceUrl(parsed.poster, `${name}.poster`, context);
  const captions = parsed.captions && sourceUrl(parsed.captions, `${name}.captions`, context);
  if (poster) video.poster = poster;
  if (captions) video.captions = captions;
  return video;
}

function imageOf(parsed: ParsedHomeImage | undefined, context: SourceContext): HomeImage | undefined {
  const url = parsed && fileUrl(parsed, context.nameOf(parsed), context);
  if (!parsed || !url) return undefined;
  const image: HomeImage = { url, alt: parsed.alt };
  if (parsed.caption) image.caption = parsed.caption;
  return image;
}

/** A card with the address of its image; without the image when the viewer may not open it, and nothing when it goes nowhere a reader may be sent. */
function cardOf(parsed: ParsedHomeCard, context: SourceContext): HomeCard | undefined {
  const name = context.nameOf(parsed);
  if (parsed.url && !isWebAddress(parsed.url, `${name}.url`, context.issues)) return undefined;
  const { image: source, alt, ...card } = parsed;
  const image = source && sourceUrl(source, `${name}.image`, context);
  return image ? { ...card, image, ...(alt ? { alt } : {}) } : card;
}

/** The entries of a section the viewer may show; nothing when none is left, so a section is never empty. */
function kept<T>(entries: T[]): T[] | undefined {
  return entries.length > 0 ? entries : undefined;
}

function sectionOf(parsed: ParsedHomeSection, context: SourceContext): HomeSection | undefined {
  switch (parsed.type) {
    case "text":
      return parsed;
    case "images": {
      const images = kept(parsed.images.flatMap((image) => imageOf(image, context) ?? []));
      return images && { ...parsed, images };
    }
    case "video": {
      const video = videoOf(parsed.video, context);
      return video && { ...parsed, video };
    }
    case "audio": {
      const audio = audioOf(parsed.audio, context);
      return audio && { ...parsed, audio };
    }
    case "links": {
      const links = kept(actionsOf(parsed.links, context));
      return links && { ...parsed, links };
    }
    case "cards": {
      const cards = kept(parsed.cards.flatMap((card) => cardOf(card, context) ?? []));
      return cards && { ...parsed, cards };
    }
  }
}

function failed(issue: string): HomeDocument {
  return { ...DEFAULT_HOME_LAYOUT, actions: [], features: [], sections: [], issues: [issue] };
}

/** Loads a cover route: a configuration with the texts, the calls to action, the media, the highlights and the sections of the cover. */
export async function loadHomeDocument(path: string, readText: ConfigTextReader, resolveUrl: ConfigUrlResolver, resolveEmbed: HomeEmbedResolver): Promise<HomeDocument> {
  const file = await readConfigFile(path, readText, homeConfigFromXml);
  if ("issue" in file) return failed(file.issue);
  const { config, nameOf } = readHomeConfig(file.raw);
  const { video: parsedVideo, audio: parsedAudio, image: parsedImage, actions: parsedActions, sections: parsedSections, navigation: parsedNavigation, issues: parsedIssues, ...cover } = config;
  const context: SourceContext = { configPath: path, resolveUrl, resolveEmbed, nameOf, issues: [...parsedIssues] };
  const actions = actionsOf(parsedActions, context);
  const video = videoOf(parsedVideo, context);
  const image = imageOf(parsedImage, context);
  const sections = parsedSections.flatMap((section) => sectionOf(section, context) ?? []);
  const document: HomeDocument = { ...cover, actions, sections, issues: [] };
  const audio = audioOf(parsedAudio, context);
  if (video) document.video = video;
  if (audio) document.audio = audio;
  const navigation = navigationOf(parsedNavigation, context);
  if (image) document.image = image;
  if (navigation) document.navigation = navigation;
  document.issues = context.issues.map((issue) => `${file.name}: ${issue}`);
  return document;
}
