import { EntryLink } from "@/shared/ui/entry-link";
import { FiCode } from "@/shared/ui/fallback-icons";

interface SourceViewerLinkProps {
  /** Route to open, already resolved by the caller (defaults or a typed repository). */
  href: string;
  /** Short line explaining what the viewer offers. */
  hint: string;
  /** Call to action on the link itself. */
  actionLabel: string;
}

/** Signpost from a search-style entry screen to the standalone source viewer. */
export function SourceViewerLink(props: Readonly<SourceViewerLinkProps>) {
  return <EntryLink {...props} icon={<FiCode aria-hidden />} />;
}
