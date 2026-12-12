"use client";

import type { ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { LazyMotion, MotionConfig, m } from "motion/react";
import { FiCheck } from "@react-icons/all-files/fi/FiCheck";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import type { HomeAction, HomeDocument, HomeFeature, LanguageCode, SiteConfig } from "@/entities/docs";
import { CoverVideo } from "@/features/video-playback";
import { toFullPath } from "@/shared/lib/base-path";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { resolveHomeLabels, type HomeLabels } from "../../model/home-labels";
import { HOME_ACTION_FEEDBACK, HOME_ENTRANCE } from "../../model/home-motion";
import { buildPageHref } from "../../model/standalone-view";
import { useCopyFeedback } from "../../model/use-copy-feedback";
import { ConfigIssues } from "./config-issues";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { parseCssToStyle } from "./parse-css-to-style";
import { RouteContentFrame } from "./route-content-frame";
import styles from "./home-container.module.css";

/** The animation features load apart from the cover, the first time one is shown. */
const loadMotionFeatures = () => import("./home-motion-features").then((features) => features.default);

const HIDDEN = { opacity: 0, y: HOME_ENTRANCE.risePx };
const SHOWN = { opacity: 1, y: 0 };

interface HomeContainerProps extends RouteContainerFrameProps {
  document: HomeDocument | undefined;
  language: LanguageCode;
  isDarkMode?: boolean;
  langmenu?: SiteConfig["langmenu"];
}

interface RevealProps {
  /** Place in the entrance: each part starts a little after the one before. */
  order: number;
  animated: boolean;
  className?: string;
  children: ReactNode;
}

/** Fades and lifts one part of the cover into place when the cover is shown. */
function Reveal({ order, animated, className, children }: Readonly<RevealProps>) {
  return (
    <m.div
      className={className}
      initial={animated ? HIDDEN : false}
      animate={SHOWN}
      transition={{ duration: HOME_ENTRANCE.durationS, delay: order * HOME_ENTRANCE.staggerS, ease: HOME_ENTRANCE.ease }}
    >
      {children}
    </m.div>
  );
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
      <button type="button" className={styles.copy} onClick={() => void copy(command)} aria-label={label} title={label} data-testid="home-copy-command">
        {copied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      </button>
      <output className={styles.visuallyHidden} aria-live="polite">{copied ? labels.commandCopied : ""}</output>
    </div>
  );
}

interface ActionLinkProps {
  action: HomeAction;
  /** Address of the action, already resolved for a page of the documentation. */
  href: string;
  isDarkMode: boolean;
  animated: boolean;
}

function ActionLink({ action, href, isDarkMode, animated }: Readonly<ActionLinkProps>) {
  const modeCss = isDarkMode ? action.darkCss : action.lightCss;
  return (
    <m.a
      className={styles.action}
      data-style={action.style}
      style={parseCssToStyle(modeCss ?? action.css)}
      href={href}
      target={action.newTab ? "_blank" : undefined}
      rel={action.newTab ? "noopener noreferrer" : undefined}
      whileHover={animated ? { y: HOME_ACTION_FEEDBACK.hoverLiftPx } : undefined}
      whileTap={animated ? { scale: HOME_ACTION_FEEDBACK.pressScale } : undefined}
      data-testid="home-action"
    >
      {action.icon && <ReactIconByTag tag={action.icon} />}
      <span>{action.label}</span>
    </m.a>
  );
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

/** A cover route: the introduction of a documentation, its calls to action, a video and its highlights, as tall as the screen. */
export function HomeContainer(props: Readonly<HomeContainerProps>) {
  const { document, language, config, isDarkMode = false } = props;
  const labels = resolveHomeLabels(props.langmenu, language);
  const path = toFullPath(usePathname() ?? "/");
  const searchParams = useSearchParams();
  // The configuration file says what the cover shows; the title of the route fills in a cover without one.
  const title = document?.title ?? resolveContentHeaderText(config, language, isDarkMode).title;
  const animated = document?.motion ?? true;
  const hrefOf = (action: HomeAction) =>
    action.route === undefined ? action.url ?? "" : buildPageHref(path, new URLSearchParams(searchParams?.toString()), { pageId: action.route, language });
  const coverCss = (isDarkMode ? document?.darkCss : document?.lightCss) ?? document?.css;
  const video = document?.video;
  const features = document?.features ?? [];
  const actions = document?.actions ?? [];
  return (
    <RouteContentFrame frame={props}>
      {(frameActions: ReactNode) => (
        <MotionConfig reducedMotion="user">
          <LazyMotion features={loadMotionFeatures} strict>
            <section className={styles.cover} style={parseCssToStyle(coverCss)} data-has-video={Boolean(video)} data-motion={animated ? "on" : "off"} data-testid="home-container">
              {frameActions && <div className={styles.frameActions}>{frameActions}</div>}
              <ConfigIssues heading={labels.issues} issues={document?.issues ?? []} />
              <div className={styles.stage}>
                <div className={styles.intro}>
                  {document?.eyebrow && <Reveal order={0} animated={animated}><p className={styles.eyebrow}>{document.eyebrow}</p></Reveal>}
                  {title && <Reveal order={1} animated={animated}><h1 className={styles.title} data-testid="home-title">{title}</h1></Reveal>}
                  {document?.subtitle && <Reveal order={2} animated={animated}><p className={styles.subtitle}>{document.subtitle}</p></Reveal>}
                  {document?.introduction && <Reveal order={3} animated={animated}><p className={styles.introduction} data-testid="home-introduction">{document.introduction}</p></Reveal>}
                  {document?.command && <Reveal order={4} animated={animated}><Command command={document.command} labels={labels} /></Reveal>}
                  {actions.length > 0 && (
                    <Reveal order={5} animated={animated} className={styles.actions}>
                      {actions.map((action) => <ActionLink key={`${action.label}|${action.route ?? action.url}`} action={action} href={hrefOf(action)} isDarkMode={isDarkMode} animated={animated} />)}
                    </Reveal>
                  )}
                </div>
                {video && (
                  <Reveal order={3} animated={animated} className={styles.media}>
                    <CoverVideo src={video.url} title={video.title ?? labels.video} language={language} poster={video.poster} captions={video.captions} testId="home-video" />
                  </Reveal>
                )}
              </div>
              {features.length > 0 && (
                <Reveal order={6} animated={animated}>
                  <ul className={styles.features} aria-label={labels.features}>
                    {features.map((feature) => <FeatureCard key={feature.title} feature={feature} />)}
                  </ul>
                </Reveal>
              )}
            </section>
          </LazyMotion>
        </MotionConfig>
      )}
    </RouteContentFrame>
  );
}
