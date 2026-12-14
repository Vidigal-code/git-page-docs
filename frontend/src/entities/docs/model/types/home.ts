/** How a call to action of a cover looks. */
export const HOME_ACTION_STYLES = ["primary", "secondary"] as const;
export type HomeActionStyle = (typeof HOME_ACTION_STYLES)[number];

/** A call to action of a cover: it opens a page of the documentation or a web address. */
export interface HomeAction {
  label: string;
  /** Id of the page of the documentation the action opens. */
  route?: number;
  /** Web address the action opens, when it is not a page of the documentation. */
  url?: string;
  style: HomeActionStyle;
  newTab: boolean;
  /** Tag of a React icon (`FiBookOpen`); absent for an action without one. */
  icon?: string;
  /** CSS declarations applied to the action, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
}

/** The video of a cover: a file of the browser's own player. */
export interface HomeVideo {
  url: string;
  /** Name of the video for assistive technology and for the play button. */
  title?: string;
  /** Image shown before the video plays. */
  poster?: string;
  /** WebVTT file with the captions of the video. */
  captions?: string;
}

/** An image of a cover. */
export interface HomeImage {
  url: string;
  /** What the image shows, for a reader who cannot see it. */
  alt: string;
  caption?: string;
}

/** A card of a cover: a title with what goes around it, and somewhere to go when it is a link. */
export interface HomeCard {
  title: string;
  description?: string;
  /** Tag of a React icon (`FiZap`). */
  icon?: string;
  /** Address of the image at the top of the card. */
  image?: string;
  /** What the image shows; an image without it is decoration. */
  alt?: string;
  /** Id of the page of the documentation the card opens. */
  route?: number;
  /** Web address the card opens, when it is not a page of the documentation. */
  url?: string;
  newTab: boolean;
}

/** What a section of a cover holds. */
export const HOME_SECTION_TYPES = ["text", "images", "video", "links", "cards"] as const;
export type HomeSectionType = (typeof HOME_SECTION_TYPES)[number];

/** What every section of a cover may say, whatever it holds. */
export interface HomeSectionHeading {
  title?: string;
  /** Paragraphs under the title, one per line. */
  text?: string;
  /** CSS declarations applied to the section, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
}

/** One part of a cover under its introduction; a cover shows its sections in the order they are written. */
export type HomeSection = HomeSectionHeading &
  (
    | { type: "text" }
    | { type: "images"; images: HomeImage[] }
    | { type: "video"; video: HomeVideo }
    | { type: "links"; links: HomeAction[] }
    | { type: "cards"; cards: HomeCard[] }
  );

/** How the introduction of a cover is aligned; `auto` centers a cover without media and starts one with it. */
export const HOME_ALIGNMENTS = ["auto", "start", "center"] as const;
export type HomeAlignment = (typeof HOME_ALIGNMENTS)[number];

/** The side of the introduction the video or the image of a cover is on. */
export const HOME_MEDIA_POSITIONS = ["end", "start"] as const;
export type HomeMediaPosition = (typeof HOME_MEDIA_POSITIONS)[number];

/** Where the links of the navigation of a cover stand in its row; `between` sends one to each end. */
export const HOME_NAVIGATION_ALIGNMENTS = ["left", "center", "right", "between"] as const;
export type HomeNavigationAlignment = (typeof HOME_NAVIGATION_ALIGNMENTS)[number];

/** Where the navigation of a cover stands: above its introduction, under its sections, or in both places. */
export const HOME_NAVIGATION_PLACEMENTS = ["top", "bottom", "both"] as const;
export type HomeNavigationPlacement = (typeof HOME_NAVIGATION_PLACEMENTS)[number];

/** What a link of the navigation shows: its icon, its text, or both. */
export const HOME_NAVIGATION_DISPLAYS = ["icon", "text", "both"] as const;
export type HomeNavigationDisplay = (typeof HOME_NAVIGATION_DISPLAYS)[number];

/** The navigation of a cover: a link back and a link forward, each to a page of the documentation or to a web address. */
export interface HomeNavigation {
  alignment: HomeNavigationAlignment;
  placement: HomeNavigationPlacement;
  display: HomeNavigationDisplay;
  /** CSS size of the icons, such as `1.4rem`. */
  iconSize?: string;
  /** CSS declarations applied to the navigation, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
  previous?: HomeAction;
  next?: HomeAction;
}

/** One highlight under the introduction of a cover. */
export interface HomeFeature {
  title: string;
  description?: string;
  /** Tag of a React icon (`FiZap`). */
  icon?: string;
}

/** The cover of one route, ready for the container. */
export interface HomeDocument {
  /** Short line above the title. */
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  /** Paragraph that introduces the documentation. */
  introduction?: string;
  /** Command shown ready to copy, such as the one that installs the project. */
  command?: string;
  actions: HomeAction[];
  video?: HomeVideo;
  /** Image beside the introduction, for a cover without a video. */
  image?: HomeImage;
  features: HomeFeature[];
  /** Parts of the cover under its highlights, in the order they are shown. */
  sections: HomeSection[];
  navigation?: HomeNavigation;
  align: HomeAlignment;
  mediaPosition: HomeMediaPosition;
  /** Whether the cover is at least as tall as the screen. */
  fullHeight: boolean;
  /** Whether the cover animates its entrance; the reader's reduced-motion preference always wins. */
  motion: boolean;
  /** CSS declarations applied to the cover, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
  /** Problems found while reading the configuration; shown to the reader instead of being dropped. */
  issues: string[];
}
