import type { ComponentPropsWithoutRef, ReactElement } from "react";
import styles from "./icon-slot.module.css";

/** What holds the icon of a control, with the size and the color its settings give it. */
export function IconSlot(props: Readonly<Omit<ComponentPropsWithoutRef<"span">, "className">>): ReactElement {
  return <span {...props} className={styles.slot} />;
}
