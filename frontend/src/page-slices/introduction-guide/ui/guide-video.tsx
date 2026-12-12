"use client";

import { CoverVideo } from "@/features/video-playback";
import { resolveGuideVideo } from "../model/guide-video";
import type { GuideVideoText } from "../model/types";
import styles from "./guide-video.module.css";

interface GuideVideoProps {
  text: GuideVideoText;
  language: string;
  basePath: string;
}

const HEADING_ID = "guide-video-title";

/** The narrated introduction of the project, in the language of the reader. */
export function GuideVideo({ text, language, basePath }: Readonly<GuideVideoProps>) {
  const video = resolveGuideVideo(basePath, language);
  return (
    <section className={styles.section} aria-labelledby={HEADING_ID} data-testid="guide-video-section">
      <div className={styles.text}>
        <h2 id={HEADING_ID} className={styles.title}>{text.title}</h2>
        <p className={styles.lead}>{text.lead}</p>
      </div>
      <div className={styles.frame}>
        <CoverVideo src={video.src} title={text.title} language={video.language} poster={video.poster} captions={video.captions} testId="guide-video" />
      </div>
    </section>
  );
}
