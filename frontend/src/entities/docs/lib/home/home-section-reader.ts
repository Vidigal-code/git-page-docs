import { HOME_SECTION_TYPES, type HomeMotion, type HomeSectionHeading, type HomeSectionType } from "../../model/types/home";
import type { ConfigRecord } from "../config/config-value-reader";
import { HomeConfigReader, type ParsedHomeAction, type ParsedHomeAudio, type ParsedHomeImage, type ParsedHomeTarget, type ParsedHomeVideo } from "./home-config-reader";

export const MAX_HOME_SECTIONS = 12;
/** Most images, links or cards one section shows. */
export const MAX_HOME_SECTION_ENTRIES = 12;
const HEADING_KEYS = ["title", "text", "css", "darkCss", "lightCss"] as const;

/** A card as its configuration names it: `image` is a path beside the configuration or a web address. */
export interface ParsedHomeCard extends ParsedHomeTarget {
  title: string;
  description?: string;
  icon?: string;
  image?: string;
  alt?: string;
  newTab: boolean;
}

/** A section as its configuration names it. */
export type ParsedHomeSection = HomeSectionHeading &
  (
    | { type: "text" }
    | { type: "images"; images: ParsedHomeImage[] }
    | { type: "video"; video: ParsedHomeVideo }
    | { type: "audio"; audio: ParsedHomeAudio }
    | { type: "links"; links: ParsedHomeAction[] }
    | { type: "cards"; cards: ParsedHomeCard[] }
  );

function isSectionType(value: unknown): value is HomeSectionType {
  return HOME_SECTION_TYPES.includes(value as HomeSectionType);
}

/** Reads the sections of a cover: what each one holds depends on its `type`. */
export class HomeSectionReader extends HomeConfigReader {
  private card(entry: unknown, name: string): ParsedHomeCard | undefined {
    const value = this.object(entry, name);
    if (!value) return undefined;
    const title = this.text(value, "title", `${name}.title`);
    const target = this.target(value, name);
    if (!title) {
      this.issues.push(`"${name}.title" is required`);
      return undefined;
    }
    if (target.route !== undefined && target.url !== undefined) {
      this.issues.push(`"${name}" goes to a "route" or to a "url", not to both`);
      return undefined;
    }
    const card: ParsedHomeCard = {
      title,
      ...this.texts(value, ["description", "icon", "image", "alt"], name),
      ...target,
      newTab: this.flag(value, "newTab", target.url !== undefined, `${name}.newTab`),
    };
    return this.located(card, name);
  }

  /**
   * The entries a section lists under `key`, each read by `read`; nothing, with a
   * problem, when none of them is right.
   */
  private entries<T>(value: ConfigRecord, key: string, name: string, read: (entry: unknown, name: string) => T | undefined): T[] | undefined {
    const listName = `${name}.${key}`;
    const found = this.list(value, key, MAX_HOME_SECTION_ENTRIES, listName).flatMap((entry, index) => read(entry, `${listName}[${index}]`) ?? []);
    return this.atLeastOne(found, listName);
  }

  private atLeastOne<T>(found: T[], name: string): T[] | undefined {
    if (found.length > 0) return found;
    this.issues.push(`"${name}" needs at least one entry`);
    return undefined;
  }

  /** The media a section is made of, under `key`; a section without it is a problem. */
  private required<T>(value: ConfigRecord, key: "video" | "audio", name: string, read: (record: ConfigRecord, name: string) => T | undefined): T | undefined {
    const mediaName = `${name}.${key}`;
    if (value[key] === undefined) this.issues.push(`"${mediaName}" is required`);
    return read(value, mediaName);
  }

  private content(type: HomeSectionType, value: ConfigRecord, heading: HomeSectionHeading, name: string): ParsedHomeSection | undefined {
    switch (type) {
      case "text": {
        if (heading.title || heading.text) return { ...heading, type };
        this.issues.push(`"${name}" needs a "title" or a "text"`);
        return undefined;
      }
      case "images": {
        const images = this.entries(value, "images", name, (entry, entryName) => this.image(entry, entryName));
        return images && { ...heading, type, images };
      }
      case "video": {
        const video = this.required(value, "video", name, (record, mediaName) => this.video(record, mediaName));
        return video && { ...heading, type, video };
      }
      case "audio": {
        const audio = this.required(value, "audio", name, (record, mediaName) => this.audio(record, mediaName));
        return audio && { ...heading, type, audio };
      }
      case "links": {
        const links = this.atLeastOne(this.actions(value, "links", MAX_HOME_SECTION_ENTRIES, `${name}.links`), `${name}.links`);
        return links && { ...heading, type, links };
      }
      case "cards": {
        const cards = this.entries(value, "cards", name, (entry, entryName) => this.card(entry, entryName));
        return cards && { ...heading, type, cards };
      }
    }
  }

  private section(entry: unknown, name: string, coverMotion: HomeMotion): ParsedHomeSection | undefined {
    const value = this.object(entry, name);
    if (!value) return undefined;
    if (!isSectionType(value.type)) {
      this.issues.push(`"${name}.type" must be one of ${HOME_SECTION_TYPES.join(", ")}`);
      return undefined;
    }
    const heading: HomeSectionHeading = this.texts(value, HEADING_KEYS, name);
    const motion = this.motion(value, coverMotion, `${name}.motion`);
    if (motion) heading.motion = motion;
    return this.content(value.type, value, heading, name);
  }

  /** The sections of a cover; one that says nothing about its motion moves as the cover does. */
  sections(record: ConfigRecord, coverMotion: HomeMotion): ParsedHomeSection[] {
    return this.list(record, "sections", MAX_HOME_SECTIONS).flatMap((entry, index) => this.section(entry, `sections[${index}]`, coverMotion) ?? []);
  }
}
