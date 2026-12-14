"use client";

import type { HomeAudio, HomeVideo, LanguageCode } from "@/entities/docs";
import { CoverVideo } from "@/features/video-playback";
import { EMPTY_CAPTIONS_PATH } from "@/shared/config/constants";
import { getBasePath } from "@/shared/lib/base-path";
import styles from "./home-media.module.css";

/** What the player of a platform may use of the browser. */
const EMBED_ALLOW = "accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share";
/**
 * What the player of a platform may do in the page: run, keep its own session,
 * go fullscreen and open its site beside the documentation. It may not navigate
 * the documentation away nor open dialogs over it.
 */
const EMBED_SANDBOX = "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox";

interface EmbedFrameProps {
  media: HomeAudio;
  kind: "video" | "audio";
  /** Name of the player for assistive technology. */
  title: string;
  testId: string;
}

/** The player of a platform, kept apart from the page it is shown in. */
function EmbedFrame({ media, kind, title, testId }: Readonly<EmbedFrameProps>) {
  return (
    <iframe
      className={styles.frame}
      src={media.url}
      title={title}
      allow={EMBED_ALLOW}
      sandbox={EMBED_SANDBOX}
      allowFullScreen
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      data-kind={kind}
      data-provider={media.provider}
      data-testid={testId}
    />
  );
}

interface HomeVideoPlayerProps {
  video: HomeVideo;
  title: string;
  language: LanguageCode;
  testId: string;
}

/** The video of a cover: its file in the browser's own player, or the player of its platform. */
export function HomeVideoPlayer({ video, title, language, testId }: Readonly<HomeVideoPlayerProps>) {
  if (video.provider) return <EmbedFrame media={video} kind="video" title={title} testId={testId} />;
  return <CoverVideo src={video.url} title={title} language={language} poster={video.poster} captions={video.captions} testId={testId} />;
}

interface HomeAudioPlayerProps {
  audio: HomeAudio;
  title: string;
  language: LanguageCode;
  testId: string;
}

/** The audio of a cover: its file in the browser's own player, or the player of its platform. */
export function HomeAudioPlayer({ audio, title, language, testId }: Readonly<HomeAudioPlayerProps>) {
  if (audio.provider) return <EmbedFrame media={audio} kind="audio" title={title} testId={testId} />;
  return (
    <audio className={styles.audio} src={audio.url} title={title} aria-label={title} controls preload="metadata" data-testid={testId}>
      <track kind="captions" src={`${getBasePath()}${EMPTY_CAPTIONS_PATH}`} srcLang={language} label={language} />
    </audio>
  );
}
