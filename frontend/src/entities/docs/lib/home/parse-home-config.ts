import { HOME_ACTION_STYLES, type HomeActionStyle, type HomeFeature } from "../../model/types/home";
import { ConfigValueReader, isRecord, type ConfigRecord } from "../config/config-value-reader";

export const MAX_HOME_ACTIONS = 6;
export const MAX_HOME_FEATURES = 12;
/** Largest id a page of the documentation can have in an action. */
const MAX_ROUTE_ID = 1_000_000;
const TEXT_KEYS = ["eyebrow", "title", "subtitle", "introduction", "command", "css", "darkCss", "lightCss"] as const;
const DEFAULT_ACTION_STYLE: HomeActionStyle = "primary";

/** A call to action as its configuration names it: `route` is a page of the documentation, `url` a web address. */
export interface ParsedHomeAction {
  label: string;
  route?: number;
  url?: string;
  style: HomeActionStyle;
  newTab: boolean;
  icon?: string;
  css?: string;
  darkCss?: string;
  lightCss?: string;
}

/** The video as its configuration names it: `file` is a path beside the configuration, `url` a web address. */
export interface ParsedHomeVideo {
  file?: string;
  url?: string;
  title?: string;
  /** A path beside the configuration or a web address. */
  poster?: string;
  /** A path beside the configuration or a web address. */
  captions?: string;
}

export interface ParsedHomeConfig {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  introduction?: string;
  command?: string;
  css?: string;
  darkCss?: string;
  lightCss?: string;
  motion: boolean;
  actions: ParsedHomeAction[];
  video?: ParsedHomeVideo;
  features: HomeFeature[];
  issues: string[];
}

/** Reads a cover configuration: the values every configuration has, and the actions, the video and the highlights of this one. */
class HomeConfigReader extends ConfigValueReader {
  private action(entry: unknown, name: string): ParsedHomeAction | undefined {
    const value = this.object(entry, name);
    if (!value) return undefined;
    const label = this.text(value, "label", `${name}.label`);
    const url = this.text(value, "url", `${name}.url`);
    const route = this.count(value, "route", MAX_ROUTE_ID, { name: `${name}.route`, min: 0 });
    if (!label) {
      this.issues.push(`"${name}.label" is required: the text of the action`);
      return undefined;
    }
    if ((route === undefined) === (url === undefined)) {
      this.issues.push(`"${name}" must say where it goes as "route" or as "url", one of the two`);
      return undefined;
    }
    const action: ParsedHomeAction = {
      label,
      style: this.choice(value, "style", HOME_ACTION_STYLES, DEFAULT_ACTION_STYLE, `${name}.style`),
      // A web address leaves the documentation, so it opens beside it unless the author says otherwise.
      newTab: this.flag(value, "newTab", url !== undefined, `${name}.newTab`),
      ...this.texts(value, ["icon", "css", "darkCss", "lightCss"], name),
    };
    if (route !== undefined) action.route = route;
    if (url) action.url = url;
    return action;
  }

  actions(record: ConfigRecord): ParsedHomeAction[] {
    return this.list(record, "actions", MAX_HOME_ACTIONS).flatMap((entry, index) => this.action(entry, `actions[${index}]`) ?? []);
  }

  private feature(entry: unknown, name: string): HomeFeature | undefined {
    const value = this.object(entry, name);
    if (!value) return undefined;
    const title = this.text(value, "title", `${name}.title`);
    if (!title) {
      this.issues.push(`"${name}.title" is required`);
      return undefined;
    }
    return { title, ...this.texts(value, ["description", "icon"], name) };
  }

  features(record: ConfigRecord): HomeFeature[] {
    return this.list(record, "features", MAX_HOME_FEATURES).flatMap((entry, index) => this.feature(entry, `features[${index}]`) ?? []);
  }

  video(record: ConfigRecord): ParsedHomeVideo | undefined {
    if (record.video === undefined) return undefined;
    const value = this.object(record.video, "video");
    if (!value) return undefined;
    const video = this.texts(value, ["file", "url", "title", "poster", "captions"], "video");
    if (Boolean(video.file) === Boolean(video.url)) {
      this.issues.push('"video" must name its file as "file" or as "url", one of the two');
      return undefined;
    }
    return video;
  }
}

/** Reads a cover configuration. Every problem is reported and what is valid is kept. */
export function parseHomeConfig(raw: unknown): ParsedHomeConfig {
  if (!isRecord(raw)) return { motion: true, actions: [], features: [], issues: ["the configuration must be an object"] };
  const reader = new HomeConfigReader();
  const config: ParsedHomeConfig = {
    ...reader.texts(raw, TEXT_KEYS),
    motion: reader.flag(raw, "motion", true),
    actions: reader.actions(raw),
    features: reader.features(raw),
    issues: reader.issues,
  };
  const video = reader.video(raw);
  if (video) config.video = video;
  return config;
}
