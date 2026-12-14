"use client";

import type { ReactNode } from "react";
import type { HomeCard, HomeImage, HomeMotion, HomeSection, LanguageCode } from "@/entities/docs";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import type { HomeLabels } from "../../model/home-labels";
import type { HomeHrefResolver } from "../../model/use-home-href";
import { ActionLink } from "./home-action-link";
import { HomeAudioPlayer, HomeVideoPlayer } from "./home-media";
import { Reveal } from "./home-reveal";
import { parseCssToStyle } from "./parse-css-to-style";
import styles from "./home-sections.module.css";

/** What the parts of a section need from the cover they are in. */
interface SectionContext {
  language: LanguageCode;
  isDarkMode: boolean;
  /** The motion of the section: its own, or else the one of the cover. */
  motion: HomeMotion;
  labels: HomeLabels;
  hrefOf: HomeHrefResolver;
}

/** An image of the cover with its caption; `testId` tells the image of the introduction from the ones of a section. */
export function CoverImage({ image, testId }: Readonly<{ image: HomeImage; testId: string }>) {
  return (
    <figure className={styles.figure}>
      {/* The address comes from the configuration of the reader's repository, so the image is not one the build can optimize. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.image} src={image.url} alt={image.alt} loading="lazy" decoding="async" data-testid={testId} />
      {image.caption && <figcaption className={styles.caption}>{image.caption}</figcaption>}
    </figure>
  );
}

/** The paragraphs of a text: one per line that is not empty. */
function Paragraphs({ text }: Readonly<{ text: string }>) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  return (
    <div className={styles.text}>
      {lines.map((line, index) => <p key={`${index}:${line}`}>{line}</p>)}
    </div>
  );
}

function Card({ card, hrefOf }: Readonly<{ card: HomeCard; hrefOf: HomeHrefResolver }>) {
  const href = hrefOf(card);
  const content = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {card.image && <img className={styles.cardImage} src={card.image} alt={card.alt ?? ""} loading="lazy" decoding="async" />}
      <span className={styles.cardBody}>
        {card.icon && <span className={styles.cardIcon} aria-hidden><ReactIconByTag tag={card.icon} /></span>}
        <h3 className={styles.cardTitle}>{card.title}</h3>
        {card.description && <span className={styles.cardDescription}>{card.description}</span>}
      </span>
    </>
  );
  return (
    <li className={styles.card} data-testid="home-card">
      {href ? (
        <a className={styles.cardLink} href={href} target={card.newTab ? "_blank" : undefined} rel={card.newTab ? "noopener noreferrer" : undefined}>
          {content}
        </a>
      ) : content}
    </li>
  );
}

/** What a section holds under its heading. */
function SectionContent({ section, context }: Readonly<{ section: HomeSection; context: SectionContext }>): ReactNode {
  switch (section.type) {
    case "text":
      return null;
    case "images":
      return (
        <div className={styles.images} data-count={section.images.length}>
          {section.images.map((image) => <CoverImage key={image.url} image={image} testId="home-section-image" />)}
        </div>
      );
    case "video": {
      const { video } = section;
      const title = video.title ?? section.title ?? context.labels.video;
      return <HomeVideoPlayer video={video} title={title} language={context.language} testId="home-section-video" />;
    }
    case "audio": {
      const { audio } = section;
      const title = audio.title ?? section.title ?? context.labels.audio;
      return <HomeAudioPlayer audio={audio} title={title} language={context.language} testId="home-section-audio" />;
    }
    case "links":
      return (
        <div className={styles.links}>
          {section.links.map((link) => (
            <ActionLink key={`${link.label}|${link.route ?? link.url}`} action={link} href={context.hrefOf(link)} isDarkMode={context.isDarkMode} motion={context.motion} testId="home-section-link" />
          ))}
        </div>
      );
    case "cards":
      return (
        <ul className={styles.cards}>
          {section.cards.map((card) => <Card key={`${card.title}|${card.route ?? card.url ?? ""}`} card={card} hrefOf={context.hrefOf} />)}
        </ul>
      );
  }
}

interface HomeSectionsProps extends SectionContext {
  sections: HomeSection[];
}

/** The sections of a cover, one under the other in the order they are written; each enters when it reaches the screen. */
export function HomeSections({ sections, ...context }: Readonly<HomeSectionsProps>) {
  return (
    <>
      {sections.map((section, index) => {
        const modeCss = context.isDarkMode ? section.darkCss : section.lightCss;
        const sectionContext = { ...context, motion: section.motion ?? context.motion };
        return (
          <Reveal key={`${index}:${section.type}`} motion={sectionContext.motion} whenInView>
            <section className={styles.section} style={parseCssToStyle(modeCss ?? section.css)} data-type={section.type} data-testid="home-section">
              {section.title && <h2 className={styles.title}>{section.title}</h2>}
              {section.text && <Paragraphs text={section.text} />}
              <SectionContent section={section} context={sectionContext} />
            </section>
          </Reveal>
        );
      })}
    </>
  );
}
