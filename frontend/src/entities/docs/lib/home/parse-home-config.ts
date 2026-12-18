import { DEFAULT_HOME_MOTION, DEFAULT_HOME_SIDE_MARGIN, HOME_ALIGNMENTS, HOME_MEDIA_POSITIONS, type HomeAlignment, type HomeFeature, type HomeMediaPosition, type HomeMotion, type HomeSideMargin } from "../../model/types/home";
import { isRecord } from "../config/config-value-reader";
import type { ParsedHomeAction, ParsedHomeAudio, ParsedHomeImage, ParsedHomeNavigation, ParsedHomeVideo } from "./home-config-reader";
import { HomeSectionReader, type ParsedHomeSection } from "./home-section-reader";

export { MAX_HOME_ACTIONS, MAX_HOME_FEATURES } from "./home-config-reader";
export { DEFAULT_HOME_MOTION } from "../../model/types/home";
export type { ParsedHomeAction, ParsedHomeImage, ParsedHomeVideo } from "./home-config-reader";

const TEXT_KEYS = ["eyebrow", "title", "subtitle", "introduction", "command", "css", "darkCss", "lightCss"] as const;
const DEFAULT_ALIGNMENT: HomeAlignment = "auto";
const DEFAULT_MEDIA_POSITION: HomeMediaPosition = "end";

/** How a cover is laid out: every value has a default, so a cover without them looks as it always did. */
export interface HomeLayout {
  motion: HomeMotion;
  align: HomeAlignment;
  mediaPosition: HomeMediaPosition;
  fullHeight: boolean;
}

export interface ParsedHomeConfig extends HomeLayout {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  introduction?: string;
  command?: string;
  css?: string;
  darkCss?: string;
  lightCss?: string;
  actions: ParsedHomeAction[];
  video?: ParsedHomeVideo;
  audio?: ParsedHomeAudio;
  image?: ParsedHomeImage;
  features: HomeFeature[];
  sections: ParsedHomeSection[];
  navigation?: ParsedHomeNavigation;
  sideMargin?: HomeSideMargin;
  issues: string[];
}

/** The layout of a cover that says nothing about it. */
export const DEFAULT_HOME_LAYOUT: HomeLayout = { motion: DEFAULT_HOME_MOTION, align: DEFAULT_ALIGNMENT, mediaPosition: DEFAULT_MEDIA_POSITION, fullHeight: true };

/** A cover configuration, and how it names each of its entries: `actions[2]`, `sections[0].images[1]`. */
export interface ReadHomeConfig {
  config: ParsedHomeConfig;
  nameOf: (entry: object) => string;
}

/** Reads a cover configuration and keeps the name of each entry, for the problems found when its files are resolved. */
export function readHomeConfig(raw: unknown): ReadHomeConfig {
  const reader = new HomeSectionReader();
  const nameOf = (entry: object) => reader.nameOf(entry);
  if (!isRecord(raw)) return { nameOf, config: { ...DEFAULT_HOME_LAYOUT, actions: [], features: [], sections: [], issues: ["the configuration must be an object"] } };
  const texts = reader.texts(raw, TEXT_KEYS);
  const motion = reader.motion(raw, DEFAULT_HOME_MOTION) ?? DEFAULT_HOME_MOTION;
  const config: ParsedHomeConfig = {
    ...texts,
    motion,
    align: reader.choice(raw, "align", HOME_ALIGNMENTS, DEFAULT_ALIGNMENT),
    mediaPosition: reader.choice(raw, "mediaPosition", HOME_MEDIA_POSITIONS, DEFAULT_MEDIA_POSITION),
    fullHeight: reader.flag(raw, "fullHeight", DEFAULT_HOME_LAYOUT.fullHeight),
    actions: reader.actions(raw),
    features: reader.features(raw),
    sections: reader.sections(raw, motion),
    issues: reader.issues,
  };
  const video = reader.video(raw);
  const image = raw.image === undefined ? undefined : reader.image(raw.image, "image");
  const audio = reader.audio(raw);
  if (video) config.video = video;
  if (audio) config.audio = audio;
  const navigation = reader.navigation(raw);
  if (image) config.image = image;
  if (navigation) config.navigation = navigation;
  const sideMargin = reader.sideMargin(raw, DEFAULT_HOME_SIDE_MARGIN);
  if (sideMargin) config.sideMargin = sideMargin;
  return { config, nameOf };
}

/** Reads a cover configuration. Every problem is reported and what is valid is kept. */
export function parseHomeConfig(raw: unknown): ParsedHomeConfig {
  return readHomeConfig(raw).config;
}
