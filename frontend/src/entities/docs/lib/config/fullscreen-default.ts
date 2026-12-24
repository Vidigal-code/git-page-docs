import type { PageBlockType } from "../../model/types/config";

/** Whether a container of each type can be shown over the whole screen while its route does not say, in `fullscreenEnabled`. */
export const FULLSCREEN_BY_DEFAULT: Readonly<Record<PageBlockType, boolean>> = {
  md: true, html: true, video: true, audio: true, pdf: false, mmd: true, code: true, downloads: true, home: false, links: false,
};
