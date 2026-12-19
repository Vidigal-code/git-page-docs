import type { ReactNode } from "react";
import { PageLink } from "../page-link";
import styles from "./entry-link.module.css";

interface EntryLinkProps {
  /** Route to open, already resolved by the caller. */
  href: string;
  /** Short line explaining what the page offers, shown as the tooltip of the link. */
  hint: string;
  /** Call to action on the link itself. */
  actionLabel: string;
  /** Decorative icon shown before the call to action. */
  icon: ReactNode;
  testId?: string;
}

interface EntryLinkGroupProps {
  children: ReactNode;
  testId?: string;
}

/**
 * Signpost from an entry screen to another page of the site. Rendered as a link
 * (not a button) so it keeps native open-in-new-tab and copy-address behaviour,
 * and Next.js applies the configured basePath.
 */
export function EntryLink({ href, hint, actionLabel, icon, testId }: Readonly<EntryLinkProps>) {
  return (
    <PageLink className={styles.action} href={href} title={hint} data-testid={testId}>
      <span className={styles.icon} aria-hidden>{icon}</span>
      <span>{actionLabel}</span>
    </PageLink>
  );
}

/** Row of signposts of one size: side by side on a wide screen, one under the other on a narrow one. */
export function EntryLinkGroup({ children, testId }: Readonly<EntryLinkGroupProps>) {
  return (
    <aside className={styles.group} data-testid={testId}>
      {children}
    </aside>
  );
}
