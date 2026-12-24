"use client";

import type { ReactElement } from "react";
import { FiArrowUp } from "@react-icons/all-files/fi/FiArrowUp";
import type { ContainerBackToTopSettings } from "@/entities/docs";
import { BackToTop } from "@/shared/ui/back-to-top";
import { ControlIcon } from "@/shared/ui/control-icon";
import { containerControlClassName, containerControlIcon } from "./container-controls";
import styles from "./container-end.module.css";

interface ContainerBackToTopProps {
  settings: ContainerBackToTopSettings;
  label: string;
  /** The element at the top of the page, which takes the focus. */
  pageTopId: string;
}

/** The way back to the top of the page at the end of a container, drawn as the controls of its pagination are. */
export function ContainerBackToTop({ settings, label, pageTopId }: Readonly<ContainerBackToTopProps>): ReactElement {
  return (
    <BackToTop
      enabled
      label={label}
      targetId={pageTopId}
      minPageHeightViewports={settings.minPageHeightViewports}
      className={styles.backToTop}
      buttonClassName={containerControlClassName(settings.display)}
      testId="container-back-to-top"
      part="containerBackToTop"
    >
      {settings.display === "text" ? label : <ControlIcon icon={containerControlIcon(settings.icon, settings.iconSize)} fallback={<FiArrowUp aria-hidden />} />}
    </BackToTop>
  );
}
