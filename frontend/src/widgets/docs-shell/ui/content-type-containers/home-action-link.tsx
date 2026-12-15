"use client";

import { m } from "motion/react";
import type { HomeAction, HomeMotion } from "@/entities/docs";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { homeActionFeedback } from "../../model/home-motion";
import type { HomeLinkProps } from "../../model/use-home-links";
import { parseCssToStyle } from "./parse-css-to-style";
import styles from "./home-container.module.css";

interface ActionLinkProps {
  action: HomeAction;
  /** Where the action goes and how it opens; absent for an action that goes nowhere. */
  link: HomeLinkProps | undefined;
  isDarkMode: boolean;
  motion: HomeMotion;
  testId: string;
}

/** A call to action of a cover: a link that opens a page of the documentation or a web address, the way it is configured to. */
export function ActionLink({ action, link, isDarkMode, motion, testId }: Readonly<ActionLinkProps>) {
  const modeCss = isDarkMode ? action.darkCss : action.lightCss;
  return (
    <m.a
      className={styles.action}
      data-style={action.style}
      style={parseCssToStyle(modeCss ?? action.css)}
      {...link}
      {...homeActionFeedback(motion)}
      data-testid={testId}
    >
      {action.icon && <ReactIconByTag tag={action.icon} />}
      <span>{action.label}</span>
    </m.a>
  );
}
