/** A screen this narrow opens a video in fullscreen as soon as it plays. */
export const NARROW_VIDEO_SCREEN_QUERY = "(max-width: 767px)";

/** A `<video>` with the fullscreen entry point of iOS Safari, which has no element fullscreen. */
type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/**
 * Opens a video in fullscreen. A browser may refuse (no user gesture, a policy
 * of the page): the video then keeps playing where it is, which is what the
 * reader would get without this.
 */
export function enterVideoFullscreen(video: FullscreenVideo, page: Pick<Document, "fullscreenElement"> = document): void {
  if (page.fullscreenElement) return;
  if (typeof video.requestFullscreen === "function") {
    video.requestFullscreen().catch(() => undefined);
    return;
  }
  video.webkitEnterFullscreen?.();
}
