import type { ComponentProps } from "react";
import Link from "next/link";

type PageLinkProps = Omit<ComponentProps<typeof Link>, "prefetch">;

/**
 * A link to another page of the site. Each of them carries the whole catalogue
 * of themes, so a page is asked for when the reader goes there, and not while
 * its link is only on the screen.
 */
export function PageLink(props: Readonly<PageLinkProps>) {
  return <Link {...props} prefetch={false} />;
}
