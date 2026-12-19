import type { ContainerControlDisplay } from "@/entities/docs";
import type { ControlIconConfig } from "@/shared/ui/control-icon";
import styles from "../../docs-shell.module.css";

/** The class of a control of a container: a square for an icon, the width of its text otherwise. */
export function containerControlClassName(display: ContainerControlDisplay | undefined): string {
  return display === "text" ? styles.button : `${styles.button} ${styles.modeIconButton}`;
}

/** The icon of a control of a container, in the size its options set and in the color of its button. */
export function containerControlIcon(tag: string, size: string | undefined): ControlIconConfig {
  return { tag, style: { fontSize: size, color: "currentColor" } };
}
