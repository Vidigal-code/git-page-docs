import type { ReactNode } from "react";
import type { ContainerBackToTopSlot } from "./container-wrapper-props";
import styles from "./container-end.module.css";

interface ContainerEndProps {
  /** The pagination that closes the container, when it has one there. */
  pagination: ReactNode;
  backToTop: ContainerBackToTopSlot | undefined;
}

/**
 * The end of a container. Without a way back to the top it is the pagination
 * alone, as it always was; with one, both share a row, the button beside the
 * pagination.
 */
export function ContainerEnd({ pagination, backToTop }: Readonly<ContainerEndProps>) {
  if (!backToTop) return <>{pagination}</>;
  return (
    <div className={styles.end} data-alignment={backToTop.alignment} data-testid="container-end">
      {pagination}
      {backToTop.content}
    </div>
  );
}
