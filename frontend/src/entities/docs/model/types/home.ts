/** How a call to action of a cover looks. */
export const HOME_ACTION_STYLES = ["primary", "secondary"] as const;
export type HomeActionStyle = (typeof HOME_ACTION_STYLES)[number];

/**
 * How a link of a cover opens. `direct` shows a page of the documentation in place, as its
 * previous and next buttons do; `sameTab` loads the address in the tab; `newTab` opens another tab.
 */
export const HOME_LINK_OPENS = ["direct", "sameTab", "newTab"] as const;
export type HomeLinkOpen = (typeof HOME_LINK_OPENS)[number];

/** A call to action of a cover: it opens a page of the documentation or a web address. */
export interface HomeAction {
  label: string;
  /** Id of the page of the documentation the action opens. */
  route?: number;
  /** Web address the action opens, when it is not a page of the documentation. */
  url?: string;
  style: HomeActionStyle;
  open: HomeLinkOpen;
  /** Tag of a React icon (`FiBookOpen`); absent for an action without one. */
  icon?: string;
  /** CSS declarations applied to the action, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
}

/**
 * The platforms whose players a cover embeds. `iframe` is the player of any
 * other platform: its address is embedded as it is written.
 */
export const HOME_MEDIA_PROVIDERS = ["youtube", "vimeo", "spotify", "soundcloud", "bandcamp", "deezer", "tiktok", "x", "linkedin", "instagram", "iframe"] as const;
export type HomeMediaProvider = (typeof HOME_MEDIA_PROVIDERS)[number];

/** The video of a cover: a file of the browser's own player, or the player of a platform. */
export interface HomeVideo {
  /** Address of the file, or of the player of the platform when there is a `provider`. */
  url: string;
  /** The platform that plays the video; absent for a file. */
  provider?: HomeMediaProvider;
  /** Name of the video for assistive technology and for the play button. */
  title?: string;
  /** Image shown before the video plays. */
  poster?: string;
  /** WebVTT file with the captions of the video. */
  captions?: string;
}

/** The audio of a cover: a file of the browser's own player, or the player of a platform. */
export interface HomeAudio {
  /** Address of the file, or of the player of the platform when there is a `provider`. */
  url: string;
  /** The platform that plays the audio; absent for a file. */
  provider?: HomeMediaProvider;
  /** Name of the audio for assistive technology. */
  title?: string;
}

/** How a part of a cover enters. */
export const HOME_MOTION_EFFECTS = ["rise", "fade", "slide", "zoom"] as const;
export type HomeMotionEffect = (typeof HOME_MOTION_EFFECTS)[number];

/** The pace of an entrance; `soft` starts fast and settles slowly. */
export const HOME_MOTION_EASINGS = ["soft", "linear", "easeIn", "easeOut", "easeInOut"] as const;
export type HomeMotionEasing = (typeof HOME_MOTION_EASINGS)[number];

/** The motion of a cover or of one of its sections; the reader's reduced-motion preference always wins. */
export interface HomeMotion {
  enabled: boolean;
  effect: HomeMotionEffect;
  /** Seconds an entrance lasts. */
  duration: number;
  /** Seconds before the first entrance starts. */
  delay: number;
  /** Seconds between the entrance of one part and of the next. */
  stagger: number;
  /** How far a part travels: pixels for `rise` and `slide`, percent of its size for `zoom`. */
  distance: number;
  ease: HomeMotionEasing;
  /** Whether a section enters only the first time it reaches the screen. */
  once: boolean;
  /** How much of a section is on the screen when it enters, from 0 to 1. */
  amount: number;
  /** Pixels a call to action lifts under the pointer. */
  hoverLift: number;
  /** Size of a call to action while it is pressed, where 1 is its own size. */
  pressScale: number;
}

/**
 * Space kept at the left and at the right of a content opened on its own (`only=`):
 * a share of the width of the screen, never under `min` nor over `max`.
 */
export interface HomeSideMargin {
  /** Least space, in pixels: the one of a narrow screen. */
  min: number;
  /** Most space, in pixels: the one of a wide screen. */
  max: number;
  /** Share of the width of the screen taken between the two, in percent. */
  fluid: number;
}

/** The side margin of a content that says nothing about it. */
export const DEFAULT_HOME_SIDE_MARGIN: Readonly<HomeSideMargin> = Object.freeze({ min: 20, max: 64, fluid: 4 });

/** The motion of a cover that says nothing about it. */
export const DEFAULT_HOME_MOTION: HomeMotion = {
  enabled: true,
  effect: "rise",
  duration: 0.45,
  delay: 0,
  stagger: 0.08,
  distance: 12,
  ease: "soft",
  once: true,
  amount: 0.15,
  hoverLift: 2,
  pressScale: 0.97,
};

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
  open: HomeLinkOpen;
}

/** What a section of a cover holds. */
export const HOME_SECTION_TYPES = ["text", "images", "video", "audio", "links", "cards"] as const;
export type HomeSectionType = (typeof HOME_SECTION_TYPES)[number];

/** What every section of a cover may say, whatever it holds. */
export interface HomeSectionHeading {
  title?: string;
  /** Paragraphs under the title, one per line. */
  text?: string;
  /** The motion of the section, when it is not the one of the cover. */
  motion?: HomeMotion;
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
    | { type: "audio"; audio: HomeAudio }
    | { type: "links"; links: HomeAction[] }
    | { type: "cards"; cards: HomeCard[] }
  );

/** How the introduction of a cover is aligned; `auto` centers a cover without media and starts one with it. */
export const HOME_ALIGNMENTS = ["auto", "start", "center", "end"] as const;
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

/** How the navigation of a cover that says nothing about it is laid out. */
export const DEFAULT_HOME_NAVIGATION = { alignment: "right", placement: "bottom", display: "icon" } as const satisfies Pick<HomeNavigation, "alignment" | "placement" | "display">;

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
  /** Audio under the calls to action. */
  audio?: HomeAudio;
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
  /** Space at the sides of the cover when it is opened on its own; the default one when absent. */
  sideMargin?: HomeSideMargin;
  /** How the cover animates its entrance. */
  motion: HomeMotion;
  /** CSS declarations applied to the cover, in both modes. */
  css?: string;
  /** CSS declarations applied in dark mode, in place of `css`. */
  darkCss?: string;
  /** CSS declarations applied in light mode, in place of `css`. */
  lightCss?: string;
  /** Problems found while reading the configuration; shown to the reader instead of being dropped. */
  issues: string[];
}
