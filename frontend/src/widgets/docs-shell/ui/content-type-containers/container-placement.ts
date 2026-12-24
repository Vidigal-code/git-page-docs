import type { CSSProperties, ReactNode } from "react";
import { SHIPPED_CONTAINER_ACTIONS, type ContainerActionsSettings, type ContainerAlignment, type ContainerButtonPlacement } from "@/entities/docs";

/** What stands above and what stands under the content of a container, of something placed at one of the two or at both. */
export function placedContent(slot: { content: ReactNode; placement?: ContainerButtonPlacement } | undefined): { top: ReactNode; bottom: ReactNode } {
  const placement = slot?.placement ?? "bottom";
  return { top: placement === "bottom" ? null : slot?.content, bottom: placement === "top" ? null : slot?.content };
}

const ACTION_JUSTIFY: Readonly<Record<ContainerAlignment, string>> = { left: "flex-start", center: "center", right: "flex-end" };

/** What the element around a container says to the bar inside it, of what is not as every site starts with it: where its actions stand, and the size of their icons. */
export function actionBarStyle({ alignment, iconSize }: ContainerActionsSettings): CSSProperties {
  return {
    ...(alignment !== SHIPPED_CONTAINER_ACTIONS.alignment && { "--action-bar-align": ACTION_JUSTIFY[alignment], "--action-bar-start": "0" }),
    ...(iconSize !== SHIPPED_CONTAINER_ACTIONS.iconSize && { "--action-icon-size": iconSize }),
  } as CSSProperties;
}
