import { FiExternalLink } from "@react-icons/all-files/fi/FiExternalLink";
import { ActionLink } from "@/shared/ui/action-bar";
import type { StandaloneLink } from "../../model/standalone-view";

/** Link that opens the content on its own in a new tab; its address can be copied and shared. */
export function StandaloneLinkButton({ link }: Readonly<{ link: StandaloneLink }>) {
  return (
    <ActionLink label={link.label} href={link.href} target="_blank" rel="noopener" data-testid="standalone-link">
      <FiExternalLink aria-hidden />
    </ActionLink>
  );
}
