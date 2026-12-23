"use client";

import type { ReactNode } from "react";
import { FiArrowRight } from "@react-icons/all-files/fi/FiArrowRight";
import { FiExternalLink } from "@react-icons/all-files/fi/FiExternalLink";
import type { LinkItem, LinksDocument, SiteConfig } from "@/entities/docs";
import { resolveLinksLabels, type LinksLabels } from "../../model/links-labels";
import { linkAddressLabel } from "../../model/link-address-label";
import { Card, CardButtonContent, CardListContainer, cardButtonProps, type CardListFrameProps } from "./card-list";
import styles from "./card-list.module.css";

interface LinksContainerProps extends CardListFrameProps {
  document: LinksDocument | undefined;
  langmenu?: SiteConfig["langmenu"];
}

/** A link that opens beside the documentation never gives the page it opens a way back to this one. */
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/** One link: what is said about it, its address and the button that follows it. */
function LinkCard({ item, labels, isDarkMode, controls }: Readonly<{ item: LinkItem; labels: LinksLabels; isDarkMode: boolean; controls: ReactNode }>) {
  const opensNewTab = item.target === "newTab";
  const { button } = item;
  const detail = <span className={styles.detailName} data-testid="link-address">{linkAddressLabel(item.url)}</span>;
  return (
    <Card title={item.title} description={item.description} detail={detail} controls={controls} testId="link-item">
      <a href={item.url} {...(opensNewTab ? NEW_TAB : {})} {...cardButtonProps(button, isDarkMode)} data-target={item.target} data-testid="link-button">
        <CardButtonContent
          button={button}
          label={button.label ?? (opensNewTab ? labels.openNewTab : labels.open)}
          fallbackIcon={opensNewTab ? <FiExternalLink aria-hidden /> : <FiArrowRight aria-hidden />}
        />
      </a>
    </Card>
  );
}

/** A links route: a title, a description and one card for each link, which opens in a new tab or in place of the documentation. */
export function LinksContainer({ document, langmenu, ...frame }: Readonly<LinksContainerProps>) {
  const labels = resolveLinksLabels(langmenu, frame.language);
  const isDarkMode = frame.isDarkMode ?? false;
  return (
    <CardListContainer
      frame={frame}
      document={document}
      labels={labels}
      type="links"
      itemKey={(item) => `${item.url}|${item.target}|${item.title ?? ""}`}
      itemName={(item) => item.title ?? linkAddressLabel(item.url)}
      renderItem={(item, controls) => <LinkCard item={item} labels={labels} isDarkMode={isDarkMode} controls={controls} />}
    />
  );
}
