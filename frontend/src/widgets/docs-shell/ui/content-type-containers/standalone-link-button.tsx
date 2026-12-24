import type { ContainerActionsSettings } from "@/entities/docs";
import { ActionLink } from "@/shared/ui/action-bar";
import type { StandaloneLink } from "../../model/standalone-view";
import { ContainerActionIcon } from "./container-action-icon";

/** Link that opens the content on its own in a new tab; its address can be copied and shared. */
export function StandaloneLinkButton({ link, actions }: Readonly<{ link: StandaloneLink; actions: ContainerActionsSettings }>) {
  return (
    <ActionLink label={link.label} href={link.href} target="_blank" rel="noopener" data-testid="standalone-link" data-part="actions" data-name="openAlone">
      <ContainerActionIcon name="openAlone" actions={actions} />
    </ActionLink>
  );
}
