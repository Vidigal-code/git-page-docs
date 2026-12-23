"use client";

import type { ReactNode } from "react";
import { FiBookOpen } from "@react-icons/all-files/fi/FiBookOpen";
import { FiCompass } from "@react-icons/all-files/fi/FiCompass";
import { FiCornerUpLeft } from "@react-icons/all-files/fi/FiCornerUpLeft";
import { FiCornerUpRight } from "@react-icons/all-files/fi/FiCornerUpRight";
import { FiDownload } from "@react-icons/all-files/fi/FiDownload";
import { FiDroplet } from "@react-icons/all-files/fi/FiDroplet";
import { FiFileText } from "@react-icons/all-files/fi/FiFileText";
import { FiList } from "@react-icons/all-files/fi/FiList";
import { FiMoreHorizontal } from "@react-icons/all-files/fi/FiMoreHorizontal";
import { FiMousePointer } from "@react-icons/all-files/fi/FiMousePointer";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiRefreshCw } from "@react-icons/all-files/fi/FiRefreshCw";
import { FiSearch } from "@react-icons/all-files/fi/FiSearch";
import { FiSettings } from "@react-icons/all-files/fi/FiSettings";
import { FiSliders } from "@react-icons/all-files/fi/FiSliders";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { FiUpload } from "@react-icons/all-files/fi/FiUpload";
import { TabList, type TabItem } from "@/shared/ui/tab-list";
import { fill, type StudioTexts } from "../content";
import { isOneOf } from "../model/project";
import { SHORTCUTS, type StudioCommand } from "../model/shortcuts";
import { SITE_SECTIONS, type SiteSection } from "../model/site-sections";
import styles from "./studio.module.css";

export type StudioView = "documentation" | "search";

/** What the buttons of the studio ask for. A part of the settings of the site is asked for by its name. */
export type DockAction = "undo" | "redo" | "add" | "content" | "clickEdit" | SiteSection | "menu" | "themes" | "settings" | "import" | "export" | "reset" | "clear";

/** The actions every screen shows. */
const MAIN_ACTIONS: readonly DockAction[] = ["undo", "redo", "add", "content"];
/** The actions a small screen shows in a dialog of its own, in the order they are listed. */
export const MORE_ACTIONS: readonly DockAction[] = ["clickEdit", "header", "footer", "navigation", "menu", "appearance", "themes", "settings", "import", "export", "reset", "clear"];
/** The actions that turn something on and off, and say which of the two it is. */
const TOGGLE_ACTIONS: ReadonlySet<DockAction> = new Set<DockAction>(["clickEdit"]);

/** A page with a line across it: near its top for the header, near its bottom for the footer. */
function PageBand({ at }: Readonly<{ at: "top" | "bottom" }>) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d={at === "top" ? "M3 9h18" : "M3 15h18"} />
    </svg>
  );
}

const ICONS: Readonly<Record<DockAction, ReactNode>> = {
  undo: <FiCornerUpLeft aria-hidden />,
  redo: <FiCornerUpRight aria-hidden />,
  add: <FiPlus aria-hidden />,
  content: <FiFileText aria-hidden />,
  clickEdit: <FiMousePointer aria-hidden />,
  header: <PageBand at="top" />,
  footer: <PageBand at="bottom" />,
  navigation: <FiCompass aria-hidden />,
  menu: <FiList aria-hidden />,
  appearance: <FiSliders aria-hidden />,
  themes: <FiDroplet aria-hidden />,
  settings: <FiSettings aria-hidden />,
  import: <FiUpload aria-hidden />,
  export: <FiDownload aria-hidden />,
  reset: <FiRefreshCw aria-hidden />,
  clear: <FiTrash2 aria-hidden />,
};

/** The actions that have keys of their own. */
const KEYS: Readonly<Partial<Record<DockAction, StudioCommand>>> = { undo: "undo", redo: "redo", import: "import", export: "export" };

const isSection = (action: DockAction): action is SiteSection => isOneOf(SITE_SECTIONS, action);

/** What an action of the studio is called. */
export function dockLabel(texts: StudioTexts, action: DockAction): string {
  return isSection(action) ? texts.sections[action] : texts[action];
}

interface DockProps {
  view: StudioView;
  texts: StudioTexts;
  /** The actions that cannot be done now. */
  disabled: ReadonlySet<DockAction>;
  /** The actions that are turned on, of the ones that turn something on and off. */
  pressed: ReadonlySet<DockAction>;
  /** Whether the bar leaves the screen, and keeps the focus it is given back: the editor of a part takes its place. */
  isHidden?: boolean;
  onView: (view: StudioView) => void;
  onAction: (action: DockAction) => void;
  /** Opens the dialog with the actions a small screen has no room for. */
  onMore: () => void;
}

/**
 * The bar of the studio, at the bottom of the page whatever is read: the two
 * views, and what is done to the documentation as a whole, each one click
 * away. A small screen keeps the views and the actions used most, and offers
 * the others in a dialog.
 */
export function Dock({ view, texts, disabled, pressed, isHidden = false, onView, onAction, onMore }: Readonly<DockProps>) {
  const views: readonly TabItem<StudioView>[] = [
    { id: "documentation", label: texts.documentation, icon: <FiBookOpen aria-hidden /> },
    { id: "search", label: texts.search, icon: <FiSearch aria-hidden />, keys: SHORTCUTS.search.aria },
  ];
  const action = (name: DockAction, isSecondary = false): ReactNode => {
    const command = KEYS[name];
    const keys = command ? SHORTCUTS[command] : undefined;
    const label = dockLabel(texts, name);
    return (
      <button key={name} type="button" className={styles.dockButton} data-secondary={isSecondary || undefined} disabled={disabled.has(name)}
        aria-label={label} aria-keyshortcuts={keys?.aria} title={keys ? fill(texts.shortcut, { label, keys: keys.label }) : label}
        aria-pressed={TOGGLE_ACTIONS.has(name) ? pressed.has(name) : undefined} onClick={() => onAction(name)}>
        {ICONS[name]}<span className={styles.dockLabel}>{label}</span>
      </button>
    );
  };

  return (
    <nav className={styles.dock} aria-label={texts.title} hidden={isHidden}>
      <TabList label={texts.views} tabs={views} selected={view} onSelect={onView} className={styles.dockGroup} tabClassName={styles.dockTab} />
      <fieldset className={styles.dockGroup} aria-label={texts.actions}>
        {MAIN_ACTIONS.map(name => action(name))}
        {MORE_ACTIONS.map(name => action(name, true))}
        <button type="button" className={`${styles.dockButton} ${styles.dockMore}`} aria-label={texts.more} title={texts.more} aria-haspopup="dialog" onClick={onMore}>
          <FiMoreHorizontal aria-hidden /><span className={styles.dockLabel}>{texts.more}</span>
        </button>
      </fieldset>
    </nav>
  );
}
