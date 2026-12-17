import type { ComponentPropsWithRef } from "react";
import styles from "./action-bar.module.css";

/** The props of an element, which always keeps the look it has here. */
type OwnStyleProps<Tag extends "div" | "button" | "a"> = Omit<ComponentPropsWithRef<Tag>, "className">;

type ActionProps<Tag extends "button" | "a"> = OwnStyleProps<Tag> & {
  /** What the action does: its tooltip, and its name for screen readers. */
  label: string;
};

/** Row of icon actions with a place of its own above a content, so they never cover it. They wrap where they do not fit. */
export function ActionBar(props: Readonly<OwnStyleProps<"div">>) {
  return <div {...props} className={styles.bar} />;
}

/** Square icon button, the same size as every other action. */
export function ActionButton({ label, children, ...props }: Readonly<ActionProps<"button">>) {
  return (
    <button type="button" {...props} className={styles.action} aria-label={label} title={label}>
      {children}
    </button>
  );
}

/** A link with the size and the look of an `ActionButton`. */
export function ActionLink({ label, children, ...props }: Readonly<ActionProps<"a">>) {
  return (
    <a {...props} className={styles.action} aria-label={label} title={label}>
      {children}
    </a>
  );
}
