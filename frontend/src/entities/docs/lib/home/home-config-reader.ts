import {
  DEFAULT_HOME_NAVIGATION,
  HOME_ACTION_STYLES,
  HOME_LINK_OPENS,
  HOME_MEDIA_PROVIDERS,
  HOME_MOTION_EASINGS,
  HOME_MOTION_EFFECTS,
  HOME_NAVIGATION_ALIGNMENTS,
  HOME_NAVIGATION_DISPLAYS,
  HOME_NAVIGATION_PLACEMENTS,
  type HomeActionStyle,
  type HomeLinkOpen,
  type HomeFeature,
  type HomeMediaProvider,
  type HomeMotion,
  type HomeNavigation,
  type HomeSideMargin,
} from "../../model/types/home";
import { ConfigValueReader, isRecord, type ConfigRecord } from "../config/config-value-reader";
import { isHomeMediaProvider } from "./home-media-provider";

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
  open: HomeLinkOpen;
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
export interface ParsedHomeVideo extends ParsedHomeMedia {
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

/** A media as its configuration names it: a file, or an address a platform plays. */
export interface ParsedHomeMedia extends ParsedHomeSource {
  provider?: HomeMediaProvider;
  title?: string;
}

/** The audio as its configuration names it. */
export type ParsedHomeAudio = ParsedHomeMedia;

/** The values a motion may take, each from its least to its most. */
const MOTION_RANGES = {
  duration: { min: 0, max: 5 },
  delay: { min: 0, max: 5 },
  stagger: { min: 0, max: 1 },
  distance: { min: 0, max: 200 },
  amount: { min: 0, max: 1 },
  hoverLift: { min: 0, max: 20 },
  pressScale: { min: 0.5, max: 1 },
} as const;

/** The values a side margin may take: pixels for its least and its most, a percentage of the width between them. */
const SIDE_MARGIN_RANGES = {
  min: { min: 0, max: 200 },
  max: { min: 0, max: 400 },
  fluid: { min: 0, max: 25 },
} as const;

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

  /**
   * How `value` opens what it goes to. Without `open`, a web address leaves the documentation,
   * so it opens beside it unless `newTab` says otherwise, and a page is shown in place.
   */
  protected open(value: ConfigRecord, target: ParsedHomeTarget, name: string): HomeLinkOpen {
    const leaves = target.url !== undefined;
    const inTab: HomeLinkOpen = leaves ? "sameTab" : "direct";
    const fallback: HomeLinkOpen = this.flag(value, "newTab", leaves, `${name}.newTab`) ? "newTab" : inTab;
    const open = this.choice(value, "open", HOME_LINK_OPENS, fallback, `${name}.open`);
    if (open !== "direct" || !leaves) return open;
    this.issues.push(`"${name}.open" is "direct" only for a "route": a "url" opens in "sameTab" or in "newTab"`);
    return fallback;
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
      open: this.open(value, target, name),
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
      alignment: this.choice(value, "alignment", HOME_NAVIGATION_ALIGNMENTS, DEFAULT_HOME_NAVIGATION.alignment, `${name}.alignment`),
      placement: this.choice(value, "placement", HOME_NAVIGATION_PLACEMENTS, DEFAULT_HOME_NAVIGATION.placement, `${name}.placement`),
      display: this.choice(value, "display", HOME_NAVIGATION_DISPLAYS, DEFAULT_HOME_NAVIGATION.display, `${name}.display`),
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

  /**
   * The platform a media names under `provider`. A platform plays an address, so
   * naming one for a `file`, or naming one this viewer does not know, is a problem.
   */
  private provider(value: ConfigRecord, media: ParsedHomeSource, name: string): { provider?: HomeMediaProvider } | undefined {
    const provider = this.text(value, "provider", `${name}.provider`);
    if (!provider) return {};
    if (!isHomeMediaProvider(provider)) {
      this.issues.push(`"${name}.provider" must be one of ${HOME_MEDIA_PROVIDERS.join(", ")}`);
      return undefined;
    }
    if (media.url) return { provider };
    this.issues.push(`"${name}.provider" needs a "url": a platform plays an address, not a file`);
    return undefined;
  }

  /** The media under `key`, with the texts named in `keys`; `name` is how a problem names it. */
  private media<K extends string>(record: ConfigRecord, key: string, keys: readonly K[], name: string): (ParsedHomeMedia & Partial<Record<K, string>>) | undefined {
    if (record[key] === undefined) return undefined;
    const value = this.object(record[key], name);
    if (!value) return undefined;
    const media: ParsedHomeMedia & Partial<Record<K, string>> = this.texts(value, ["file", "url", "title", ...keys], name);
    if (!this.namesOneFile(media, name)) return undefined;
    const provider = this.provider(value, media, name);
    return provider && this.located({ ...media, ...provider }, name);
  }

  /** The video under `video`; `name` is how a problem names it. */
  video(record: ConfigRecord, name = "video"): ParsedHomeVideo | undefined {
    return this.media(record, "video", ["poster", "captions"], name);
  }

  /** The audio under `audio`; `name` is how a problem names it. */
  audio(record: ConfigRecord, name = "audio"): ParsedHomeAudio | undefined {
    return this.media(record, "audio", [], name);
  }

  /**
   * The side margin under `sideMargin`: what it leaves out, or gets wrong, comes
   * from `base`. Nothing when it is absent or cannot be used.
   */
  sideMargin(record: ConfigRecord, base: HomeSideMargin, name = "sideMargin"): HomeSideMargin | undefined {
    if (record.sideMargin === undefined) return undefined;
    const value = this.object(record.sideMargin, name);
    if (!value) return undefined;
    const number = (key: keyof HomeSideMargin) => this.number(value, key, SIDE_MARGIN_RANGES[key], base[key], `${name}.${key}`);
    const margin: HomeSideMargin = { min: number("min"), max: number("max"), fluid: number("fluid") };
    if (margin.min <= margin.max) return margin;
    this.issues.push(`"${name}.min" must not be over "${name}.max"`);
    return undefined;
  }

  /**
   * The motion under `motion`, starting from `base`: `true` and `false` turn it on
   * and off, an object changes the values it names. Nothing when it is absent.
   */
  motion(record: ConfigRecord, base: HomeMotion, name = "motion"): HomeMotion | undefined {
    const value = record.motion;
    if (value === undefined) return undefined;
    if (typeof value === "boolean") return { ...base, enabled: value };
    if (!isRecord(value)) {
      this.issues.push(`"${name}" must be true, false or an object`);
      return undefined;
    }
    const number = (key: keyof typeof MOTION_RANGES) => this.number(value, key, MOTION_RANGES[key], base[key], `${name}.${key}`);
    return {
      enabled: this.flag(value, "enabled", true, `${name}.enabled`),
      effect: this.choice(value, "effect", HOME_MOTION_EFFECTS, base.effect, `${name}.effect`),
      duration: number("duration"),
      delay: number("delay"),
      stagger: number("stagger"),
      distance: number("distance"),
      ease: this.choice(value, "ease", HOME_MOTION_EASINGS, base.ease, `${name}.ease`),
      once: this.flag(value, "once", base.once, `${name}.once`),
      amount: number("amount"),
      hoverLift: number("hoverLift"),
      pressScale: number("pressScale"),
    };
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
