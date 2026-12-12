import type { ReactNode } from "react";
import Link from "next/link";
import styles from "./entry-link.module.css";

interface EntryLinkProps {
  /** Route to open, already resolved by the caller. */
  href: string;
  /** Short line explaining what the page offers. */
  hint: string;
  /** Call to action on the link itself. */
  actionLabel: string;
  /** Decorative icon shown before the call to action. */
  icon: ReactNode;
  testId?: string;
}

/**
 * Signpost from an entry screen to another page of the site. Rendered as a link
 * (not a button) so it keeps native open-in-new-tab and copy-address behaviour,
 * and Next.js applies the configured basePath.
 */
export function EntryLink({ href, hint, actionLabel, icon, testId }: Readonly<EntryLinkProps>) {
  return (
    <aside className={styles.container}>
      <p className={styles.hint}>{hint}</p>
      <Link className={styles.action} href={href} data-testid={testId}>
        <span className={styles.icon} aria-hidden>{icon}</span>
        <span>{actionLabel}</span>
      </Link>
    </aside>
  );
}
