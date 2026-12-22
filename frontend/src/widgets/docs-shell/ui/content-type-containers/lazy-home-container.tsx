"use client";

import { lazy, Suspense, type ComponentProps } from "react";
import { DEFAULT_HOME_LAYOUT } from "@/entities/docs";
import type { HomeContainer } from "./home-container";
import styles from "./home-container.module.css";

/**
 * The cover is the one container that animates, and it brings the animation
 * library with it. Both are asked for the first time a cover is shown, at
 * once: no other page carries them, and the cover waits for neither after the other.
 */
const Cover = lazy(async () => {
  const [cover] = await Promise.all([import("./home-container"), import("./home-motion-features")]);
  return { default: cover.HomeContainer };
});

/**
 * A cover route. While it arrives its place is kept: a cover that fills the
 * screen keeps the screen, so what follows it does not move when it is shown.
 */
export function LazyHomeContainer(props: Readonly<ComponentProps<typeof HomeContainer>>) {
  const fullHeight = props.document?.fullHeight ?? DEFAULT_HOME_LAYOUT.fullHeight;
  return (
    <Suspense fallback={<div className={styles.loading} data-full-height={fullHeight} data-testid="home-loading" aria-hidden />}>
      <Cover {...props} />
    </Suspense>
  );
}
