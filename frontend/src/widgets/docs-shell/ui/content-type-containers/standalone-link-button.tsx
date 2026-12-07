import { FiExternalLink } from "@react-icons/all-files/fi/FiExternalLink";
import type { StandaloneLink } from "../../model/standalone-view";
import styles from "../../docs-shell.module.css";

interface StandaloneLinkButtonProps {
  link: StandaloneLink;
  /** True when no other action sits beside it, so it takes the corner of the container. */
  alone?: boolean;
  /** True when the container lays the link out in its own row of actions instead of over its corner. */
  inline?: boolean;
}

/** Link that opens the content on its own in a new tab; its address can be copied and shared. */
export function StandaloneLinkButton({ link, alone = false, inline = false }: Readonly<StandaloneLinkButtonProps>) {
  return (
    <a
      className={inline ? styles.standaloneLinkInline : styles.standaloneLinkInside}
      data-alone={alone || undefined}
      data-testid="standalone-link"
      href={link.href}
      target="_blank"
      rel="noopener"
      aria-label={link.label}
      title={link.label}
    >
      <FiExternalLink aria-hidden />
    </a>
  );
}
