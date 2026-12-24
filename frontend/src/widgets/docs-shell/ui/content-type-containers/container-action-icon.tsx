import type { ReactNode } from "react";
import { FiExternalLink } from "@react-icons/all-files/fi/FiExternalLink";
import type { ContainerActionIcon as ActionIconName, ContainerActionsSettings } from "@/entities/docs";
import { ControlIcon } from "@/shared/ui/control-icon";
import { FiCheck, FiCopy, FiDownload, MdFullscreen } from "@/shared/ui/fallback-icons";
import { containerControlIcon } from "./container-controls";

/** What is drawn until the icon the settings name is there. */
const FIRST_ICONS: Readonly<Record<ActionIconName, ReactNode>> = {
  copy: <FiCopy aria-hidden />,
  copied: <FiCheck aria-hidden />,
  download: <FiDownload aria-hidden />,
  openAlone: <FiExternalLink aria-hidden />,
  fullscreen: <MdFullscreen aria-hidden />,
};

interface ContainerActionIconProps {
  name: ActionIconName;
  actions: ContainerActionsSettings;
}

/** The icon of an action of a container, the one its settings name and in their size. */
export function ContainerActionIcon({ name, actions }: Readonly<ContainerActionIconProps>): ReactNode {
  return <ControlIcon icon={containerControlIcon(actions.icons[name], actions.iconSize)} fallback={FIRST_ICONS[name]} />;
}
