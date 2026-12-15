"use client";

import type { ReactNode } from "react";
import { FiChevronLeft } from "@react-icons/all-files/fi/FiChevronLeft";
import type { HomeAction, HomeNavigation } from "@/entities/docs";
import { FiChevronRight } from "@/shared/ui/fallback-icons";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import type { HomeLinkProps, HomeLinkResolver } from "../../model/use-home-links";
import shellStyles from "../../docs-shell.module.css";
import { parseCssToStyle } from "./parse-css-to-style";
import styles from "./home-navigation.module.css";

type Direction = "previous" | "next";

/**
 * The chevron of the side a link leads to: the icon of a link that names none,
 * and what a link shows while the icon it names is loading, so it is never empty.
 */
const DIRECTION_ICONS: Readonly<Record<Direction, ReactNode>> = { previous: <FiChevronLeft aria-hidden />, next: <FiChevronRight aria-hidden /> };

interface NavigationLinkProps {
  direction: Direction;
  action: HomeAction;
  navigation: HomeNavigation;
  /** Where the link goes and how it opens; absent for a link that goes nowhere. */
  link: HomeLinkProps | undefined;
  isDarkMode: boolean;
}

/** One link of the navigation, with the look of the previous and next buttons of the documentation. */
function NavigationLink({ direction, action, navigation, link, isDarkMode }: Readonly<NavigationLinkProps>) {
  const { display, iconSize } = navigation;
  const iconOnly = display === "icon";
  const modeCss = isDarkMode ? action.darkCss : action.lightCss;
  const className = [shellStyles.button, styles.link, iconOnly ? shellStyles.modeIconButton : ""].filter(Boolean).join(" ");
  return (
    <a
      className={className}
      style={parseCssToStyle(modeCss ?? action.css)}
      {...link}
      // An icon says where it goes through its name; a text already says it.
      aria-label={iconOnly ? action.label : undefined}
      title={action.label}
      data-direction={direction}
      data-testid={`home-navigation-${direction}`}
    >
      {display !== "text" && (
        <span className={styles.icon} style={{ fontSize: iconSize }} data-icon aria-hidden>
          {action.icon ? <ReactIconByTag tag={action.icon} fallback={DIRECTION_ICONS[direction]} /> : DIRECTION_ICONS[direction]}
        </span>
      )}
      {!iconOnly && <span>{action.label}</span>}
    </a>
  );
}

interface HomeNavigationBarProps {
  navigation: HomeNavigation;
  /** Name of the navigation for assistive technology. */
  label: string;
  isDarkMode: boolean;
  linkOf: HomeLinkResolver;
}

/** The navigation of a cover: a link back and a link forward, wherever the configuration sends each. */
export function HomeNavigationBar({ navigation, label, isDarkMode, linkOf }: Readonly<HomeNavigationBarProps>) {
  const modeCss = isDarkMode ? navigation.darkCss : navigation.lightCss;
  const links = (["previous", "next"] as const).flatMap((direction) => {
    const action = navigation[direction];
    return action ? [{ direction, action }] : [];
  });
  return (
    <nav className={styles.navigation} style={parseCssToStyle(modeCss ?? navigation.css)} data-alignment={navigation.alignment} aria-label={label} data-testid="home-navigation">
      {links.map(({ direction, action }) => (
        <NavigationLink key={direction} direction={direction} action={action} navigation={navigation} link={linkOf(action)} isDarkMode={isDarkMode} />
      ))}
    </nav>
  );
}
