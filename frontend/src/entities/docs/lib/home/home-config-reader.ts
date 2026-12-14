import {
  HOME_ACTION_STYLES,
  HOME_NAVIGATION_ALIGNMENTS,
  HOME_NAVIGATION_DISPLAYS,
  HOME_NAVIGATION_PLACEMENTS,
  type HomeActionStyle,
  type HomeFeature,
  type HomeNavigation,
} from "../../model/types/home";
import { ConfigValueReader, type ConfigRecord } from "../config/config-value-reader";

export const MAX_HOME_ACTIONS = 6;
export const MAX_HOME_FEATURES = 12;
/** Largest id a page of the documentation can have in an action. */
const MAX_ROUTE_ID = 1_000_000;
const DEFAULT_ACTION_STYLE: HomeActionStyle = "primary";

/** Where an entry of a cover goes: `route` is a page of the documentation, `url` a web address. */
export interface ParsedHomeTarget {
  route?: number;
  url?: string;
}

/** A call to action as its configuration names it. */
export interface ParsedHomeAction extends ParsedHomeTarget {
  label: string;
  style: HomeActionStyle;
  newTab: boolean;
  icon?: string;
  css?: string;
  darkCss?: string;
  lightCss?: string;
}

/** A file as its configuration names it: `file` is a path beside the configuration, `url` a web address. */
export interface ParsedHomeSource {
  file?: string;
  url?: string;
}

/** The video as its configuration names it. */
export interface ParsedHomeVideo extends ParsedHomeSource {
  title?: string;
  /** A path beside the configuration or a web address. */
  poster?: string;
  /** A path beside the configuration or a web address. */
  captions?: string;
}

/** An image as its configuration names it. */
export interface ParsedHomeImage extends ParsedHomeSource {
  alt: string;
  caption?: string;
}

/** The navigation as its configuration names it: its links are calls to action. */
export interface ParsedHomeNavigation extends Omit<HomeNavigation, "previous" | "next"> {
  previous?: ParsedHomeAction;
  next?: ParsedHomeAction;
}

/** The two links of a navigation, in the order they are shown. */
export const HOME_NAVIGATION_LINKS = ["previous", "next"] as const;

/** Reads what a cover is made of: where an entry goes, a call to action, a highlight, a video and an image. */
export class HomeConfigReader extends ConfigValueReader {
  private readonly names = new WeakMap<object, string>();

  /** Remembers how the configuration names `entry`, so a problem found after it is read still points at it. */
  protected located<T extends object>(entry: T, name: string): T {
    this.names.set(entry, name);
    return entry;
  }

  /** How the configuration names an entry this reader read, such as `actions[2]`. */
  nameOf(entry: object): string {
    return this.names.get(entry) ?? "";
  }

  /** The page or the address `value` goes to; both may be absent. */
  protected target(value: ConfigRecord, name: string): ParsedHomeTarget {
    const target: ParsedHomeTarget = {};
    const url = this.text(value, "url", `${name}.url`);
    const route = this.count(value, "route", MAX_ROUTE_ID, { name: `${name}.route`, min: 0 });
    if (route !== undefined) target.route = route;
    if (url) target.url = url;
    return target;
  }

  private action(entry: unknown, name: string): ParsedHomeAction | undefined {
    const value = this.object(entry, name);
    if (!value) return undefined;
    const label = this.text(value, "label", `${name}.label`);
    const target = this.target(value, name);
    if (!label) {
      this.issues.push(`"${name}.label" is required: the text of the action`);
      return undefined;
    }
    if ((target.route === undefined) === (target.url === undefined)) {
      this.issues.push(`"${name}" must say where it goes as "route" or as "url", one of the two`);
      return undefined;
    }
    const action: ParsedHomeAction = {
      label,
      ...target,
      style: this.choice(value, "style", HOME_ACTION_STYLES, DEFAULT_ACTION_STYLE, `${name}.style`),
      // A web address leaves the documentation, so it opens beside it unless the author says otherwise.
      newTab: this.flag(value, "newTab", target.url !== undefined, `${name}.newTab`),
      ...this.texts(value, ["icon", "css", "darkCss", "lightCss"], name),
    };
    return this.located(action, name);
  }

  /** The calls to action listed under `key`; `name` is how a problem names the list. */
  actions(record: ConfigRecord, key = "actions", max = MAX_HOME_ACTIONS, name = key): ParsedHomeAction[] {
    return this.list(record, key, max, name).flatMap((entry, index) => this.action(entry, `${name}[${index}]`) ?? []);
  }

  /** The navigation under `navigation`: a link back, a link forward, or both. */
  navigation(record: ConfigRecord): ParsedHomeNavigation | undefined {
    const name = "navigation";
    if (record.navigation === undefined) return undefined;
    const value = this.object(record.navigation, name);
    if (!value) return undefined;
    const navigation: ParsedHomeNavigation = {
      alignment: this.choice(value, "alignment", HOME_NAVIGATION_ALIGNMENTS, "right", `${name}.alignment`),
      placement: this.choice(value, "placement", HOME_NAVIGATION_PLACEMENTS, "bottom", `${name}.placement`),
      display: this.choice(value, "display", HOME_NAVIGATION_DISPLAYS, "icon", `${name}.display`),
      ...this.texts(value, ["iconSize", "css", "darkCss", "lightCss"], name),
    };
    for (const link of HOME_NAVIGATION_LINKS) {
      const action = value[link] === undefined ? undefined : this.action(value[link], `${name}.${link}`);
      if (action) navigation[link] = action;
    }
    if (navigation.previous || navigation.next) return navigation;
    this.issues.push(`"${name}" needs a "previous" or a "next"`);
    return undefined;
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

  /** Whether `source` names its file once, as `file` or as `url`; a problem when it does not. */
  private namesOneFile(source: ParsedHomeSource, name: string): boolean {
    if (Boolean(source.file) !== Boolean(source.url)) return true;
    this.issues.push(`"${name}" must name its file as "file" or as "url", one of the two`);
    return false;
  }

  /** The video under `video`; `name` is how a problem names it. */
  video(record: ConfigRecord, name = "video"): ParsedHomeVideo | undefined {
    if (record.video === undefined) return undefined;
    const value = this.object(record.video, name);
    if (!value) return undefined;
    const video = this.texts(value, ["file", "url", "title", "poster", "captions"], name);
    return this.namesOneFile(video, name) ? this.located(video, name) : undefined;
  }

  image(entry: unknown, name: string): ParsedHomeImage | undefined {
    const value = this.object(entry, name);
    if (!value) return undefined;
    const { alt, ...image } = this.texts(value, ["file", "url", "alt", "caption"], name);
    if (!this.namesOneFile(image, name)) return undefined;
    if (!alt) {
      this.issues.push(`"${name}.alt" is required: what the image shows`);
      return undefined;
    }
    return this.located({ ...image, alt }, name);
  }
}
