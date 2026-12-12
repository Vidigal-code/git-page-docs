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
  features: HomeFeature[];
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
