"use client";

import { ActionBar } from "@/shared/ui/action-bar";
import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";
import { FiCheck } from "@react-icons/all-files/fi/FiCheck";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import { DEFAULT_HOME_LAYOUT, DEFAULT_HOME_MOTION, type HomeDocument, type HomeFeature, type LanguageCode, type SiteConfig } from "@/entities/docs";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { resolveHomeLabels, type HomeLabels } from "../../model/home-labels";
import { useCopyFeedback } from "../../model/use-copy-feedback";
import { useHomeLinks, type OpenRoute } from "../../model/use-home-links";
import { ConfigIssues } from "./config-issues";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { ActionLink } from "./home-action-link";
import { HomeAudioPlayer, HomeVideoPlayer } from "./home-media";
import { HomeNavigationBar } from "./home-navigation";
import { Reveal } from "./home-reveal";
import { CoverImage, HomeSections } from "./home-sections";
import { parseCssToStyle } from "./parse-css-to-style";
import { RouteContentFrame } from "./route-content-frame";
import styles from "./home-container.module.css";

/** The animation features load apart from the cover, the first time one is shown. */
const loadMotionFeatures = () => import("./home-motion-features").then((features) => features.default);

interface HomeContainerProps extends RouteContainerFrameProps {
  document: HomeDocument | undefined;
  language: LanguageCode;
  isDarkMode?: boolean;
  langmenu?: SiteConfig["langmenu"];
  /** Shows a page of the documentation in place; absent where the cover stands on its own. */
  onOpenRoute?: OpenRoute;
}

/** A command ready to copy, such as the one that installs the project. */
function Command({ command, labels }: Readonly<{ command: string; labels: HomeLabels }>) {
  const { state, copy } = useCopyFeedback();
  const copied = state === "copied";
  const label = copied ? labels.commandCopied : labels.copyCommand;
  return (
    <div className={styles.command}>
      <span className={styles.prompt} aria-hidden>$</span>
      <code className={styles.commandText} data-testid="home-command">{command}</code>
      <button type="button" className={styles.copy} data-done={copied ? "" : undefined} onClick={() => void copy(command)} aria-label={label} title={label}
        data-testid="home-copy-command">
        {copied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      </button>
      <output className={styles.visuallyHidden} aria-live="polite">{copied ? labels.commandCopied : ""}</output>
    </div>
  );
}

/** The layout a cover asks for, as the attributes its styles read. */
function coverAttributes(document: HomeDocument | undefined) {
  return {
    "data-align": document?.align ?? "auto",
    "data-media-position": document?.mediaPosition ?? "end",
    "data-full-height": document?.fullHeight ?? DEFAULT_HOME_LAYOUT.fullHeight,
  };
}

function FeatureCard({ feature }: Readonly<{ feature: HomeFeature }>) {
  return (
    <li className={styles.feature} data-testid="home-feature">
      {feature.icon && <span className={styles.featureIcon} aria-hidden><ReactIconByTag tag={feature.icon} /></span>}
      <h3 className={styles.featureTitle}>{feature.title}</h3>
      {feature.description && <p className={styles.featureDescription}>{feature.description}</p>}
    </li>
  );
}

/** A cover route: the introduction of a documentation, its calls to action, a video or an image, its highlights and its sections. */
export function HomeContainer(props: Readonly<HomeContainerProps>) {
  const { document, language, config, isDarkMode = false } = props;
  const labels = resolveHomeLabels(props.langmenu, language);
  const linkOf = useHomeLinks(language, props.onOpenRoute);
  // The configuration file says what the cover shows; the title of the route fills in a cover without one.
  const title = document?.title ?? resolveContentHeaderText(config, language, isDarkMode).title;
  const motion = document?.motion ?? DEFAULT_HOME_MOTION;
  const coverCss = (isDarkMode ? document?.darkCss : document?.lightCss) ?? document?.css;
  const video = document?.video;
  const audio = document?.audio;
  // A cover shows one thing beside its introduction: the video when it has one, or else the image.
  const image = video ? undefined : document?.image;
  const features = document?.features ?? [];
  const actions = document?.actions ?? [];
  const navigation = document?.navigation;
  const navigationBar = navigation && <HomeNavigationBar navigation={navigation} label={labels.navigation} isDarkMode={isDarkMode} linkOf={linkOf} />;
  return (
    <RouteContentFrame frame={props}>
      {(frameActions: ReactNode) => (
        <MotionConfig reducedMotion="user">
          <LazyMotion features={loadMotionFeatures} strict>
            <section className={styles.cover} style={parseCssToStyle(coverCss)} {...coverAttributes(document)} data-has-video={Boolean(video)} data-has-media={Boolean(video ?? image)} data-motion={motion.enabled ? "on" : "off"} data-testid="home-container">
              {frameActions && <ActionBar>{frameActions}</ActionBar>}
              <ConfigIssues heading={labels.issues} issues={document?.issues ?? []} />
              {navigation && navigation.placement !== "bottom" && navigationBar}
              <div className={styles.hero}>
                <div className={styles.stage}>
                  <div className={styles.intro}>
                    {document?.eyebrow && <Reveal order={0} motion={motion}><p className={styles.eyebrow}>{document.eyebrow}</p></Reveal>}
                    {title && <Reveal order={1} motion={motion}><h1 className={styles.title} data-testid="home-title">{title}</h1></Reveal>}
                    {document?.subtitle && <Reveal order={2} motion={motion}><p className={styles.subtitle}>{document.subtitle}</p></Reveal>}
                    {document?.introduction && <Reveal order={3} motion={motion}><p className={styles.introduction} data-testid="home-introduction">{document.introduction}</p></Reveal>}
                    {document?.command && <Reveal order={4} motion={motion}><Command command={document.command} labels={labels} /></Reveal>}
                    {actions.length > 0 && (
                      <Reveal order={5} motion={motion} className={styles.actions}>
                        {actions.map((action) => <ActionLink key={`${action.label}|${action.route ?? action.url}`} action={action} link={linkOf(action)} isDarkMode={isDarkMode} motion={motion} testId="home-action" />)}
                      </Reveal>
                    )}
                    {audio && (
                      <Reveal order={6} motion={motion} className={styles.audio}>
                        <HomeAudioPlayer audio={audio} title={audio.title ?? labels.audio} language={language} testId="home-audio" />
                      </Reveal>
                    )}
                  </div>
                  {video && (
                    <Reveal order={3} motion={motion} className={styles.media}>
                      <HomeVideoPlayer video={video} title={video.title ?? labels.video} language={language} testId="home-video" />
                    </Reveal>
                  )}
                  {image && (
                    <Reveal order={3} motion={motion} className={styles.media}>
                      <CoverImage image={image} testId="home-image" />
                    </Reveal>
                  )}
                </div>
                {features.length > 0 && (
                  <Reveal order={7} motion={motion}>
                    <ul className={styles.features} aria-label={labels.features}>
                      {features.map((feature) => <FeatureCard key={feature.title} feature={feature} />)}
                    </ul>
                  </Reveal>
                )}
              </div>
              <HomeSections sections={document?.sections ?? []} language={language} isDarkMode={isDarkMode} motion={motion} labels={labels} linkOf={linkOf} />
              {navigation && navigation.placement !== "top" && navigationBar}
            </section>
          </LazyMotion>
        </MotionConfig>
      )}
    </RouteContentFrame>
  );
}
