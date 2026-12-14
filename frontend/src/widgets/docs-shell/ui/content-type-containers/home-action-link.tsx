"use client";

import { m } from "motion/react";
import type { HomeAction, HomeMotion } from "@/entities/docs";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { homeActionFeedback } from "../../model/home-motion";
import { parseCssToStyle } from "./parse-css-to-style";
import styles from "./home-container.module.css";

interface ActionLinkProps {
  action: HomeAction;
  /** Address of the action, already resolved for a page of the documentation. */
  href: string | undefined;
  isDarkMode: boolean;
  motion: HomeMotion;
  testId: string;
}

/** A call to action of a cover: a link that opens a page of the documentation or a web address. */
export function ActionLink({ action, href, isDarkMode, motion, testId }: Readonly<ActionLinkProps>) {
  const modeCss = isDarkMode ? action.darkCss : action.lightCss;
  return (
    <m.a
      className={styles.action}
      data-style={action.style}
      style={parseCssToStyle(modeCss ?? action.css)}
      href={href}
      target={action.newTab ? "_blank" : undefined}
      rel={action.newTab ? "noopener noreferrer" : undefined}
      {...homeActionFeedback(motion)}
      data-testid={testId}
    >
      {action.icon && <ReactIconByTag tag={action.icon} />}
      <span>{action.label}</span>
    </m.a>
  );
}
