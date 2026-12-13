"use client";

import { m } from "motion/react";
import type { HomeAction } from "@/entities/docs";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { HOME_ACTION_FEEDBACK } from "../../model/home-motion";
import { parseCssToStyle } from "./parse-css-to-style";
import styles from "./home-container.module.css";

interface ActionLinkProps {
  action: HomeAction;
  /** Address of the action, already resolved for a page of the documentation. */
  href: string | undefined;
  isDarkMode: boolean;
  animated: boolean;
  testId: string;
}

/** A call to action of a cover: a link that opens a page of the documentation or a web address. */
export function ActionLink({ action, href, isDarkMode, animated, testId }: Readonly<ActionLinkProps>) {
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
      data-testid={testId}
    >
      {action.icon && <ReactIconByTag tag={action.icon} />}
      <span>{action.label}</span>
    </m.a>
  );
}
