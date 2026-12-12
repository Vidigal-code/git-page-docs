"use client";

import { useRef } from "react";
import { EMPTY_CAPTIONS_PATH } from "@/shared/config/constants";
import { getBasePath } from "@/shared/lib/base-path";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { useVideoPlayback } from "../model/use-video-playback";
import { NARROW_VIDEO_SCREEN_QUERY, enterVideoFullscreen } from "../model/video-fullscreen";
import styles from "./cover-video.module.css";

interface CoverVideoProps {
  src: string;
  /** Name of the video for assistive technology. */
  title: string;
  /** Language of the captions and of the narration. */
  language: string;
  poster?: string;
  /** WebVTT file of the captions; the empty track of the site when absent. */
  captions?: string;
  testId?: string;
}

/**
 * The video of a cover: the browser's own player, which pauses the radio and
 * the audio tracks while it plays. On a narrow screen it opens in fullscreen
 * as soon as it plays, so a phone shows it as large as it can.
 */
export function CoverVideo({ src, title, language, poster, captions, testId }: Readonly<CoverVideoProps>) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isNarrowScreen = useMediaQuery(NARROW_VIDEO_SCREEN_QUERY);
  useVideoPlayback(videoRef, { provider: "native", src, exclusive: true });
  return (
    <video
      ref={videoRef}
      className={styles.video}
      src={src}
      poster={poster}
      title={title}
      aria-label={title}
      controls
      preload="metadata"
      // Without `playsInline`, a phone browser opens the video in its own fullscreen player.
      playsInline={!isNarrowScreen}
      onPlay={(event) => {
        if (isNarrowScreen) enterVideoFullscreen(event.currentTarget);
      }}
      data-testid={testId}
    >
      <track kind="captions" src={captions || `${getBasePath()}${EMPTY_CAPTIONS_PATH}`} srcLang={language} label={language} default />
    </video>
  );
}
