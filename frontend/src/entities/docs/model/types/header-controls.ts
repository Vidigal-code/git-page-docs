/** The controls the header of a documentation draws that a site can leave out, in the order the header draws them. */
export const HEADER_CONTROLS = [
  "projectLink",
  "versionLinks",
  "info",
  "preview",
  "jsonContext",
  "audioPlayer",
  "quickNavigation",
  "versionSelector",
  "languageSelector",
  "containerModeSelector",
  "themeSelector",
  "themeModeToggle",
] as const;

export type HeaderControl = (typeof HEADER_CONTROLS)[number];

/**
 * Which controls the header draws: `site.headerControls` leaves out the ones
 * it names with `false`. A control that is left out keeps what it does, by its
 * keys or by the address of the page, and only leaves the header; the
 * background music, which nothing else plays, is turned off with its button.
 */
export type HeaderControlsOptions = Partial<Record<HeaderControl, boolean>>;
