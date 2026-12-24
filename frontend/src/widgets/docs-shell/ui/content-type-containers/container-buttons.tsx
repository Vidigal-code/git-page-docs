"use client";

import { useEffect, useId, useState, type ReactElement } from "react";
import type { ContainerButtonsSettings, LanguageCode, ResolvedContainerButton } from "@/entities/docs";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { useButtonLinks } from "../../model/use-button-links";
import type { OpenRoute } from "../../model/use-home-links";
import { PageView, type PageSource } from "./page-view";
import styles from "./container-buttons.module.css";

interface ContainerButtonsProps {
  settings: ContainerButtonsSettings;
  language: LanguageCode;
  /** Whose pages the buttons show: of this site, or of a repository the reader visits. */
  source: PageSource;
  openRoute?: OpenRoute;
}

const showsPage = ({ open, url }: ResolvedContainerButton): boolean => open === "inPage" && url !== undefined;

/**
 * The buttons the author of a page put on a container: each leads to a page of
 * the documentation, to a heading or to an address, or shows the page of an
 * address right under them, one at a time.
 */
export function ContainerButtons({ settings, language, source, openRoute }: Readonly<ContainerButtonsProps>): ReactElement {
  const { items, issues, alignment } = settings;
  const linkOf = useButtonLinks(language, openRoute);
  const [shownPosition, setShownPosition] = useState<number | null>(null);
  const pageId = useId();
  const shown = items.find(item => item.position === shownPosition && showsPage(item));
  const said = issues.join("\n");

  useEffect(() => {
    // eslint-disable-next-line no-console -- Report invalid public configuration to site authors.
    if (said) console.warn(`[buttons] ${said}`);
  }, [said]);

  const drawn = (item: ResolvedContainerButton): ReactElement => {
    const { position, label, icon, iconPosition, style, url } = item;
    const link = showsPage(item) ? undefined : linkOf(item);
    const shared = {
      className: styles.button,
      "data-part": "buttons",
      "data-name": String(position),
      "data-style": style,
      "data-icon-position": iconPosition,
      // An icon alone says nothing to who cannot see it: the button is called by where it leads.
      ...(label === undefined && { "aria-label": url ?? link?.href, title: url ?? link?.href }),
    };
    const content = <>{icon && <ReactIconByTag tag={icon} />}{label !== undefined && <span>{label}</span>}</>;
    if (link) return <a key={position} {...shared} {...link}>{content}</a>;
    const isShown = shown === item;
    return (
      <button key={position} type="button" {...shared} aria-expanded={isShown} aria-controls={isShown ? pageId : undefined}
        onClick={() => setShownPosition(isShown ? null : position)}>
        {content}
      </button>
    );
  };

  return (
    <div className={styles.group} data-alignment={alignment} data-testid="container-buttons">
      <div className={styles.row}>{items.map(drawn)}</div>
      {shown && (
        <section id={pageId} className={styles.page} aria-label={shown.label ?? shown.url}>
          <PageView address={shown.url} source={source} language={language} title={shown.label ?? shown.url} />
        </section>
      )}
    </div>
  );
}
