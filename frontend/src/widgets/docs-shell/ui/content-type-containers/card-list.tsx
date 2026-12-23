"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import { FiChevronLeft } from "@react-icons/all-files/fi/FiChevronLeft";
import { FiChevronRight } from "@react-icons/all-files/fi/FiChevronRight";
import type { CardButton, CardListDocument, ContentType, LanguageCode } from "@/entities/docs";
import { ActionBar } from "@/shared/ui/action-bar";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { useShellHost } from "../../model/shell-host";
import { ALL_ON_ONE_PAGE, usePagedItems, type PagedItems } from "../../model/use-paged-items";
import { ConfigIssues } from "./config-issues";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { parseCssToStyle } from "./parse-css-to-style";
import { RouteContentFrame } from "./route-content-frame";
import { resolveRouteMetadataLayout, RouteMetadata, type MetadataSlot, type ResolvedMetadataLayout } from "./route-metadata";
import shellStyles from "../../docs-shell.module.css";
import styles from "./card-list.module.css";

/** The title and the description stand above the cards, inside the card, unless the route places them elsewhere. */
const CARD_LIST_METADATA_LAYOUT: ResolvedMetadataLayout = {
  title: { placement: "inside", position: "before" },
  description: { placement: "inside", position: "before" },
};

/** A screen this narrow shows the cards one page at a time. */
const NARROW_SCREEN_QUERY = "(max-width: 640px)";
const DEFAULT_PAGE_SIZE = 4;

/** The texts a list of cards shows around its cards. */
export interface CardListLabels {
  issues: string;
  empty: string;
  pages: string;
  page: string;
  previousPage: string;
  nextPage: string;
}

/** What every route container of a list of cards takes, besides its document. */
export interface CardListFrameProps extends RouteContainerFrameProps {
  language: LanguageCode;
  isDarkMode?: boolean;
}

interface CardListContainerProps<T> {
  frame: Readonly<CardListFrameProps>;
  document: CardListDocument<T> | undefined;
  labels: CardListLabels;
  /** The type of the route, which also begins the test id of the list and of its page controls: `downloads`, `links`. */
  type: ContentType;
  itemKey: (item: T) => string;
  /** What a card is called where something is said of it: its title, or else what it opens or gives. */
  itemName: (item: T) => string;
  /** Draws a card, with what the page that hosts the documentation puts inside it. */
  renderItem: (item: T, controls: ReactNode) => ReactNode;
}

/** The style and the classes of the button of a card, as its author set it for the mode in use. */
export function cardButtonProps(button: CardButton, isDarkMode: boolean): { className: string; style: CSSProperties | undefined; "data-width": CardButton["width"] } {
  const modeCss = isDarkMode ? button.darkCss : button.lightCss;
  return { className: styles.button, style: parseCssToStyle(modeCss ?? button.css), "data-width": button.width };
}

/** The icon and the text of the button of a card: the icon its author chose, or else `fallbackIcon`. */
export function CardButtonContent({ button, label, fallbackIcon }: Readonly<{ button: CardButton; label: string; fallbackIcon: ReactNode }>) {
  return (
    <>
      {button.iconVisible && <ReactIconByTag tag={button.icon} fallback={fallbackIcon} />}
      <span>{label}</span>
    </>
  );
}

interface CardProps {
  title?: string;
  description?: string;
  testId: string;
  /** The line above the button: the name of a file, an address. */
  detail: ReactNode;
  /** What the page that hosts the documentation puts inside the card, above what the card says. */
  controls?: ReactNode;
  /** The button, and what follows it. */
  children: ReactNode;
}

/** One card: what is said about its subject, a line of detail and its button. */
export function Card({ title, description, testId, detail, controls, children }: Readonly<CardProps>) {
  return (
    <li className={styles.item} data-testid={testId}>
      {controls}
      {title && <h3 className={styles.itemTitle}>{title}</h3>}
      {description && <p className={styles.itemDescription}>{description}</p>}
      <p className={styles.detail}>{detail}</p>
      {children}
    </li>
  );
}

/** Moves between the pages of cards; absent when they fit in one page. */
function PageControls<T>({ paged, labels, testId }: Readonly<{ paged: PagedItems<T>; labels: CardListLabels; testId: string }>) {
  if (paged.pageCount === 1) return null;
  return (
    <nav className={styles.pages} aria-label={labels.pages} data-testid={`${testId}-pages`}>
      <button type="button" className={styles.pageButton} onClick={paged.previous} disabled={paged.page === 1} aria-label={labels.previousPage} title={labels.previousPage} data-testid={`${testId}-previous-page`}>
        <FiChevronLeft aria-hidden />
      </button>
      <output className={styles.pageStatus} aria-live="polite" data-testid={`${testId}-page-status`}>{`${labels.page} ${paged.page} / ${paged.pageCount}`}</output>
      <button type="button" className={styles.pageButton} onClick={paged.next} disabled={paged.page === paged.pageCount} aria-label={labels.nextPage} title={labels.nextPage} data-testid={`${testId}-next-page`}>
        <FiChevronRight aria-hidden />
      </button>
    </nav>
  );
}

/**
 * What each card of a list is told by between two drawings: what it is, and
 * which time the list says it, for a list that says the same card twice. A
 * card that goes to another place is still the same one, so what has the focus
 * inside it keeps it.
 */
function cardKeys<T>(listed: readonly T[], itemKey: (item: T) => string): string[] {
  const times = new Map<string, number>();
  return listed.map((item) => {
    const key = itemKey(item);
    const time = times.get(key) ?? 0;
    times.set(key, time + 1);
    return `${key}|${time}`;
  });
}

/**
 * A route that is a list of cards: a title, a description and one card for each
 * entry of its configuration. A wide screen shows the cards in columns; a narrow
 * one shows one under the other, a page at a time.
 */
export function CardListContainer<T>({ frame, document, labels, type, itemKey, itemName, renderItem }: Readonly<CardListContainerProps<T>>) {
  const { config, language, isDarkMode = false } = frame;
  const testId = type;
  const host = useShellHost();
  const listed = document?.items ?? [];
  const keys = cardKeys(listed, itemKey);
  /** The list as the page that hosts the documentation is told about it; a list with no route of its own is told of to none. */
  const hosted = host && config ? { type, routeId: config.id } : undefined;
  /** What the host puts inside a card, which it is told the place of in the list as its file writes it. */
  const controlsOf = (item: T, index: number): ReactNode =>
    (hosted ? host?.cardControls?.({ ...hosted, position: document?.places?.[index] ?? index, name: itemName(item) }) : undefined);
  const routeHeader = resolveContentHeaderText(config, language, isDarkMode);
  // The route text wins; the configuration file fills in what the route leaves out.
  const title = routeHeader.title ?? document?.title;
  const description = routeHeader.description ?? document?.description;
  const header = {
    ...routeHeader,
    title,
    description,
    showTitle: Boolean(config?.titleIsVisible && title),
    showDescription: Boolean(config?.descriptionIsVisible && description),
  };
  const isNarrowScreen = useMediaQuery(NARROW_SCREEN_QUERY);
  const paged = usePagedItems(document?.items ?? [], isNarrowScreen ? document?.pageSize ?? DEFAULT_PAGE_SIZE : ALL_ON_ONE_PAGE);
  const { items } = paged;
  const gridStyle = { "--card-list-columns": Math.min(document?.columns ?? 1, Math.max(items.length, 1)) } as CSSProperties;
  const layout = resolveRouteMetadataLayout(config?.layout, CARD_LIST_METADATA_LAYOUT);
  const metadata = (slot: MetadataSlot) => <RouteMetadata header={header} config={config} layout={layout} slot={slot} />;
  return (
    <RouteContentFrame frame={frame} header={metadata({ placement: "outside", position: "before" })} footer={metadata({ placement: "outside", position: "after" })}>
      {(frameActions: ReactNode) => (
        <article className={shellStyles.card}>
          {/* The buttons of the frame get a row of their own, so they never cover the title. */}
          {frameActions && <ActionBar>{frameActions}</ActionBar>}
          {metadata({ placement: "inside", position: "before" })}
          <div className={styles.cardList} data-testid={`${testId}-container`}>
            <ConfigIssues heading={labels.issues} issues={document?.issues ?? []} />
            {items.length === 0
              ? <output className={styles.empty}>{labels.empty}</output>
              : (
                <ul className={styles.list} style={gridStyle}>
                  {items.map((item) => {
                    const index = listed.indexOf(item);
                    return <Fragment key={keys[index]}>{renderItem(item, controlsOf(item, index))}</Fragment>;
                  })}
                </ul>
              )}
            <PageControls paged={paged} labels={labels} testId={testId} />
            {hosted && host?.cardListControls?.(hosted)}
          </div>
          {metadata({ placement: "inside", position: "after" })}
        </article>
      )}
    </RouteContentFrame>
  );
}
